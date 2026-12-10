import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { NewsCategory, NewsPost, SiteContent } from '../types/promilia';
import { matchIllustFilename } from '../utils/partyEngine';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'wlstjd471@gmail.com';
export const SUPABASE_MEDIA_BUCKET = 'promilia-media';

const rawUrl = (import.meta.env?.VITE_SUPABASE_URL || '').trim();
const rawAnonKey = (import.meta.env?.VITE_SUPABASE_ANON_KEY || '').trim();

export function isValidSupabaseConfig(url: string, anonKey: string): boolean {
  if (!url || !anonKey) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = isValidSupabaseConfig(rawUrl, rawAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface AdminUser {
  id: string;
  email: string;
}

export function toAdminUser(user: User | null): AdminUser | null {
  if (!user || !user.email) return null;
  return {
    id: user.id,
    email: user.email,
  };
}

export type CloudReadResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'empty' }
  | { status: 'unconfigured' }
  | { status: 'error'; message?: string };

const VALID_NOTICE_TABS = new Set(['home', 'news', 'eval', 'chars', 'dex', 'solver']);
const VALID_CATEGORIES = new Set<NewsCategory>([
  '공식 공지',
  '패치노트',
  '픽업·이벤트',
  '개발자 노트',
  '유튜브 이슈',
  '커뮤니티 이슈',
]);

function clampStr(v: string, max: number): string {
  return String(v ?? '').trim().slice(0, max);
}

export function sanitizeHttpUrl(raw: string): string {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function toSafeRecordId(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export function toStoragePath(assetKey: string, kind: 'banner' | 'char' | 'kibo'): string {
  const safeName = assetKey
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 80);
  return `${kind}s/${safeName || `asset_${Date.now()}`}.webp`;
}

// ============================================================================
// Authentication (Supabase Auth: Email/Password + Optional Google OAuth)
// ============================================================================

export async function getInitialAdminUser(): Promise<AdminUser | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return toAdminUser(data.user);
  } catch {
    return null;
  }
}

export function subscribeToAdminAuth(callback: (user: AdminUser | null) => void): () => void {
  if (!supabase) {
    callback(null);
    return () => {};
  }
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(toAdminUser(session?.user ?? null));
  });
  return () => {
    data.subscription.unsubscribe();
  };
}

export async function signInAdminWithEmail(email: string, password: string): Promise<AdminUser> {
  if (!supabase) {
    throw new Error('Supabase 환경변수(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)가 아직 연결되지 않았습니다.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error || !data.user) {
    throw new Error(
      error?.message?.includes('Invalid login credentials')
        ? '이메일 또는 비밀번호가 올바르지 않습니다.'
        : error?.message?.includes('Email not confirmed')
          ? '이메일 인증이 완료되지 않았습니다. Supabase Users에서 이메일 확인 상태를 체크해 주세요.'
          : error?.message || '관리자 로그인에 실패했습니다.'
    );
  }
  const mapped = toAdminUser(data.user);
  if (!mapped) throw new Error('계정 이메일 정보를 확인할 수 없습니다.');
  return mapped;
}

export async function signInAdminWithGoogle(): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase가 아직 연결되지 않았습니다.');
  }
  const redirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: { prompt: 'select_account' },
    },
  });
  if (error) {
    throw new Error(
      'Google 로그인이 Supabase에서 활성화되지 않았습니다. 이메일/비밀번호 로그인을 사용하거나 Supabase Auth에서 Google을 켜 주세요.'
    );
  }
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function checkIsVerifiedAdmin(user: AdminUser | null): Promise<boolean> {
  if (!supabase || !user) return false;
  try {
    // Primary check: Server-side PostgreSQL RLS function `is_promilia_admin()`
    const { data, error } = await supabase.rpc('is_promilia_admin');
    if (!error && typeof data === 'boolean') {
      return data;
    }
    // Fallback check against admins table (still enforced by RLS)
    const { data: row, error: tableErr } = await supabase
      .from('admins')
      .select('role')
      .ilike('email', user.email)
      .maybeSingle();
    if (!tableErr && row?.role === 'admin') return true;
    return false;
  } catch {
    return false;
  }
}

// ============================================================================
// Site Content Read & Save
// ============================================================================

interface SiteContentRow {
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  notice_enabled: boolean;
  notice_tag: string;
  notice_text: string;
  notice_link_tab: string;
  meta_card1_title: string;
  meta_card1_body: string;
  meta_card2_title: string;
  meta_card2_body: string;
  meta_card3_title: string;
  meta_card3_body: string;
  sheet_csv_url: string;
  footer_contact_email: string;
}

export async function fetchSiteContentOnce(): Promise<CloudReadResult<Partial<SiteContent>>> {
  if (!supabase) return { status: 'unconfigured' };
  try {
    const { data, error } = await supabase
      .from('site_content')
      .select(
        'hero_eyebrow, hero_title, hero_subtitle, notice_enabled, notice_tag, notice_text, notice_link_tab, meta_card1_title, meta_card1_body, meta_card2_title, meta_card2_body, meta_card3_title, meta_card3_body, sheet_csv_url, footer_contact_email'
      )
      .eq('id', 'main')
      .maybeSingle<SiteContentRow>();
    if (error) return { status: 'error', message: error.message };
    if (!data) return { status: 'empty' };
    return {
      status: 'ok',
      data: {
        heroEyebrow: data.hero_eyebrow,
        heroTitle: data.hero_title,
        heroSubtitle: data.hero_subtitle,
        noticeEnabled: data.notice_enabled,
        noticeTag: data.notice_tag,
        noticeText: data.notice_text,
        noticeLinkTab: VALID_NOTICE_TABS.has(data.notice_link_tab)
          ? (data.notice_link_tab as SiteContent['noticeLinkTab'])
          : 'news',
        metaCard1Title: data.meta_card1_title,
        metaCard1Body: data.meta_card1_body,
        metaCard2Title: data.meta_card2_title,
        metaCard2Body: data.meta_card2_body,
        metaCard3Title: data.meta_card3_title,
        metaCard3Body: data.meta_card3_body,
        sheetCsvUrl: data.sheet_csv_url,
        footerContactEmail: data.footer_contact_email,
      },
    };
  } catch (err) {
    return { status: 'error', message: err instanceof Error ? err.message : String(err) };
  }
}

export async function saveSiteContentToCloud(content: SiteContent): Promise<void> {
  if (!supabase) throw new Error('Supabase가 연결되지 않았습니다.');
  const { data: userRes } = await supabase.auth.getUser();
  const uid = userRes.user?.id;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  const safeSheetUrl = content.sheetCsvUrl ? sanitizeHttpUrl(content.sheetCsvUrl) : '';
  const { error } = await supabase.from('site_content').upsert(
    {
      id: 'main',
      hero_eyebrow: clampStr(content.heroEyebrow, 100) || 'STARLIGHT THROUGH TIME INTO YOU',
      hero_title: clampStr(content.heroTitle, 140),
      hero_subtitle: clampStr(content.heroSubtitle, 400),
      notice_enabled: Boolean(content.noticeEnabled),
      notice_tag: clampStr(content.noticeTag, 30) || '공지',
      notice_text: clampStr(content.noticeText, 260) || '최신 소식을 확인해 보세요.',
      notice_link_tab: VALID_NOTICE_TABS.has(content.noticeLinkTab)
        ? content.noticeLinkTab
        : 'news',
      meta_card1_title: clampStr(content.metaCard1Title, 80) || '메타 요약',
      meta_card1_body: clampStr(content.metaCard1Body, 360) || '-',
      meta_card2_title: clampStr(content.metaCard2Title, 80) || '데이터 검증',
      meta_card2_body: clampStr(content.metaCard2Body, 360) || '-',
      meta_card3_title: clampStr(content.metaCard3Title, 80) || '인자 가이드',
      meta_card3_body: clampStr(content.metaCard3Body, 360) || '-',
      sheet_csv_url: clampStr(safeSheetUrl, 500),
      footer_contact_email: clampStr(content.footerContactEmail, 120) || 'peron96@naver.com',
      updated_by: uid,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    throw new Error(`홈페이지 저장 실패: ${error.message}`);
  }
}

// ============================================================================
// News Posts Read, Save & Delete
// ============================================================================

interface NewsPostRow {
  id: string;
  title: string;
  category: string;
  summary: string;
  body: string;
  published_date: string;
  source_name: string;
  source_url: string;
  pinned: boolean;
  published: boolean;
  tags: string[];
  author_uid: string | null;
}

export async function fetchNewsPostsOnce(
  includeUnpublished: boolean
): Promise<CloudReadResult<NewsPost[]>> {
  if (!supabase) return { status: 'unconfigured' };
  try {
    let req = supabase
      .from('news_posts')
      .select(
        'id, title, category, summary, body, published_date, source_name, source_url, pinned, published, tags, author_uid'
      )
      .order('pinned', { ascending: false })
      .order('published_date', { ascending: false })
      .limit(includeUnpublished ? 100 : 60);

    if (!includeUnpublished) {
      req = req.eq('published', true);
    }

    const { data, error } = await req.returns<NewsPostRow[]>();
    if (error) return { status: 'error', message: error.message };
    const mapped: NewsPost[] = (data || []).map((row) => ({
      id: row.id,
      title: row.title,
      category: VALID_CATEGORIES.has(row.category as NewsCategory)
        ? (row.category as NewsCategory)
        : '공식 공지',
      summary: row.summary,
      body: row.body,
      publishedDate: row.published_date,
      sourceName: row.source_name || '공식 안내',
      sourceUrl: sanitizeHttpUrl(row.source_url || ''),
      pinned: Boolean(row.pinned),
      published: Boolean(row.published),
      tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
      authorUid: row.author_uid || undefined,
    }));
    return { status: 'ok', data: mapped };
  } catch (err) {
    return { status: 'error', message: err instanceof Error ? err.message : String(err) };
  }
}

export async function saveNewsPostToCloud(
  post: Omit<NewsPost, 'authorUid' | 'isSeed'>
): Promise<string> {
  if (!supabase) throw new Error('Supabase가 연결되지 않았습니다.');
  const { data: userRes } = await supabase.auth.getUser();
  const uid = userRes.user?.id;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  const docId = toSafeRecordId(post.id || `news_${Date.now()}`);
  const cleanTags = (post.tags || [])
    .map((t) => clampStr(t, 30))
    .filter(Boolean)
    .slice(0, 6);
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(post.publishedDate)
    ? post.publishedDate
    : new Date().toISOString().slice(0, 10);
  const safeCategory: NewsCategory = VALID_CATEGORIES.has(post.category)
    ? post.category
    : '공식 공지';
  const safeSourceUrl = post.sourceUrl ? sanitizeHttpUrl(post.sourceUrl) : '';

  const { error } = await supabase.from('news_posts').upsert(
    {
      id: docId,
      title: clampStr(post.title, 140),
      category: safeCategory,
      summary: clampStr(post.summary, 320),
      body: clampStr(post.body, 4000),
      published_date: safeDate,
      source_name: clampStr(post.sourceName, 80) || '운영자 안내',
      source_url: clampStr(safeSourceUrl, 500),
      pinned: Boolean(post.pinned),
      published: Boolean(post.published),
      tags: cleanTags,
      author_uid: uid,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    throw new Error(`소식 저장 실패: ${error.message}`);
  }
  return docId;
}

export async function deleteNewsPostFromCloud(postId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase가 연결되지 않았습니다.');
  const docId = toSafeRecordId(postId);
  const { error } = await supabase.from('news_posts').delete().eq('id', docId);
  if (error) {
    throw new Error(`소식 삭제 실패: ${error.message}`);
  }
}

// ============================================================================
// Media Assets: Supabase Storage CDN Upload + Lightweight URL Table
// ============================================================================

interface MediaAssetRow {
  asset_key: string;
  kind: 'banner' | 'char' | 'kibo';
  url: string;
}

export async function fetchMediaAssetsOnce(): Promise<
  CloudReadResult<{ bannerMap: Record<string, string>; imageMap: Record<string, string> }>
> {
  if (!supabase) return { status: 'unconfigured' };
  try {
    const { data, error } = await supabase
      .from('media_assets')
      .select('asset_key, kind, url')
      .eq('is_public', true)
      .limit(400)
      .returns<MediaAssetRow[]>();

    if (error) return { status: 'error', message: error.message };

    const bannerMap: Record<string, string> = {};
    const imageMap: Record<string, string> = {};
    (data || []).forEach((row) => {
      const safeUrl = sanitizeHttpUrl(row.url);
      if (!row.asset_key || !safeUrl) return;
      if (row.kind === 'banner') {
        bannerMap[row.asset_key] = safeUrl;
      } else {
        imageMap[row.asset_key] = safeUrl;
      }
    });

    // Fallback discovery: if admin uploaded image files directly in Supabase Storage bucket
    // (root, chars/, kibos/, banners/) without creating media_assets rows, map them automatically.
    const folders = ['', 'chars', 'kibos', 'banners'];
    await Promise.all(
      folders.map(async (folder) => {
        try {
          const { data: files, error: listErr } = await supabase.storage
            .from(SUPABASE_MEDIA_BUCKET)
            .list(folder, { limit: 300 });
          if (listErr || !files) return;
          for (const f of files) {
            if (!f.name || f.name.endsWith('/') || !/\.(png|jpe?g|webp|gif|avif)$/i.test(f.name)) {
              continue;
            }
            const fullPath = folder ? `${folder}/${f.name}` : f.name;
            const { data: pub } = supabase.storage
              .from(SUPABASE_MEDIA_BUCKET)
              .getPublicUrl(fullPath);
            const safeUrl = sanitizeHttpUrl(pub?.publicUrl || '');
            if (!safeUrl) continue;

            const nfcName = f.name.normalize('NFC');
            const bannerMatch = nfcName.match(/(?:배경|배너|banner)[_\-\s:]*0?([1-5])/i);
            if (folder === 'banners' || bannerMatch) {
              if (bannerMatch) {
                const bKey = `banner:${Number(bannerMatch[1])}`;
                if (!bannerMap[bKey]) bannerMap[bKey] = safeUrl;
              }
              continue;
            }

            const matched = matchIllustFilename(nfcName);
            if (matched && !imageMap[matched.assetKey]) {
              imageMap[matched.assetKey] = safeUrl;
            }
          }
        } catch {
          // Ignore optional storage folder listing errors
        }
      })
    );

    if (Object.keys(bannerMap).length === 0 && Object.keys(imageMap).length === 0) {
      return { status: 'empty' };
    }

    return { status: 'ok', data: { bannerMap, imageMap } };
  } catch (err) {
    return { status: 'error', message: err instanceof Error ? err.message : String(err) };
  }
}

export function compressImageToWebpBlob(
  file: File,
  maxWidth: number,
  quality = 0.82
): Promise<{ blob: Blob; contentType: string; ext: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            blob: file,
            contentType: file.type || 'image/png',
            ext: file.type === 'image/jpeg' ? 'jpg' : 'png',
          });
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (webpBlob) => {
            if (webpBlob && webpBlob.size > 0) {
              resolve({ blob: webpBlob, contentType: 'image/webp', ext: 'webp' });
              return;
            }
            // Fallback to JPEG if browser lacks WebP encoder
            canvas.toBlob(
              (jpegBlob) => {
                if (jpegBlob && jpegBlob.size > 0) {
                  resolve({ blob: jpegBlob, contentType: 'image/jpeg', ext: 'jpg' });
                } else {
                  resolve({
                    blob: file,
                    contentType: file.type || 'image/png',
                    ext: file.type === 'image/jpeg' ? 'jpg' : 'png',
                  });
                }
              },
              'image/jpeg',
              quality
            );
          },
          'image/webp',
          quality
        );
      };
      img.onerror = () => reject(new Error('이미지 파일을 읽을 수 없습니다.'));
      img.src = String(e.target?.result || '');
    };
    reader.onerror = () => reject(new Error('파일을 불러오지 못했습니다.'));
    reader.readAsDataURL(file);
  });
}

function isSupportedImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(png|jpe?g|webp|gif|avif|bmp)$/i.test(file.name || '');
}

export async function uploadMediaFileToSupabase(
  assetKey: string,
  kind: 'banner' | 'char' | 'kibo',
  file: File
): Promise<string> {
  if (!supabase) throw new Error('Supabase가 연결되지 않았습니다.');
  const { data: userRes } = await supabase.auth.getUser();
  const uid = userRes.user?.id;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  if (!isSupportedImageFile(file)) {
    throw new Error('이미지 파일(PNG, JPG, WebP, GIF)만 업로드할 수 있습니다.');
  }

  const maxWidth = kind === 'banner' ? 1280 : 640;
  const quality = kind === 'banner' ? 0.8 : 0.84;
  const encoded = await compressImageToWebpBlob(file, maxWidth, quality);
  const storagePath = toStoragePath(assetKey, kind).replace(/\.webp$/i, `.${encoded.ext}`);

  const { error: uploadErr } = await supabase.storage
    .from(SUPABASE_MEDIA_BUCKET)
    .upload(storagePath, encoded.blob, {
      contentType: encoded.contentType,
      cacheControl: '31536000',
      upsert: true,
    });

  if (uploadErr) {
    throw new Error(`이미지 스토리지 업로드 실패: ${uploadErr.message}`);
  }

  const { data: publicData } = supabase.storage
    .from(SUPABASE_MEDIA_BUCKET)
    .getPublicUrl(storagePath);

  const publicUrl = `${publicData.publicUrl}?v=${Date.now()}`;

  const { error: dbErr } = await supabase.from('media_assets').upsert(
    {
      asset_key: clampStr(assetKey, 80),
      kind,
      url: publicUrl,
      storage_path: storagePath,
      is_public: true,
      updated_by: uid,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'asset_key' }
  );

  if (dbErr) {
    throw new Error(`이미지 주소 등록 실패: ${dbErr.message}`);
  }

  return publicUrl;
}

export async function saveMediaAssetUrlToCloud(
  assetKey: string,
  kind: 'banner' | 'char' | 'kibo',
  rawUrl: string
): Promise<void> {
  if (!supabase) throw new Error('Supabase가 연결되지 않았습니다.');
  const { data: userRes } = await supabase.auth.getUser();
  const uid = userRes.user?.id;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  const key = clampStr(assetKey, 80);
  const trimmed = rawUrl.trim();

  if (!trimmed) {
    const storagePath = toStoragePath(key, kind);
    await supabase.storage.from(SUPABASE_MEDIA_BUCKET).remove([storagePath]).catch(() => {});
    const { error } = await supabase.from('media_assets').delete().eq('asset_key', key);
    if (error) throw new Error(`이미지 삭제 실패: ${error.message}`);
    return;
  }

  const safeUrl = sanitizeHttpUrl(trimmed);
  if (!safeUrl) {
    throw new Error('유효한 http:// 또는 https:// 이미지 주소만 클라우드에 저장할 수 있습니다.');
  }

  const { error } = await supabase.from('media_assets').upsert(
    {
      asset_key: key,
      kind,
      url: safeUrl,
      is_public: true,
      updated_by: uid,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'asset_key' }
  );

  if (error) {
    throw new Error(`이미지 주소 저장 실패: ${error.message}`);
  }
}

export interface MediaAssetBatchItem {
  assetKey: string;
  kind: 'banner' | 'char' | 'kibo';
  url: string;
}

/**
 * Batch-upserts synced image URLs (e.g. from Google Sheet CSV) into Supabase `media_assets`
 * so all visitors load every character/kibo/banner immediately from DB without relying on client-side Google Sheets fetches.
 */
export async function saveMediaAssetUrlsBatchToCloud(
  items: MediaAssetBatchItem[]
): Promise<number> {
  if (!supabase) throw new Error('Supabase가 연결되지 않았습니다.');
  const { data: userRes } = await supabase.auth.getUser();
  const uid = userRes.user?.id;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  const nowIso = new Date().toISOString();
  const deduped = new Map<string, {
    asset_key: string;
    kind: 'banner' | 'char' | 'kibo';
    url: string;
    is_public: boolean;
    updated_by: string;
    updated_at: string;
  }>();

  for (const item of items) {
    const key = clampStr(item.assetKey, 80);
    const safeUrl = sanitizeHttpUrl(item.url);
    if (!key || !safeUrl) continue;
    deduped.set(key, {
      asset_key: key,
      kind: item.kind,
      url: safeUrl,
      is_public: true,
      updated_by: uid,
      updated_at: nowIso,
    });
  }

  const rows = Array.from(deduped.values());
  if (rows.length === 0) return 0;

  // Upsert in chunks of 100 to stay well within payload limits
  for (let i = 0; i < rows.length; i += 100) {
    const chunk = rows.slice(i, i + 100);
    const { error } = await supabase
      .from('media_assets')
      .upsert(chunk, { onConflict: 'asset_key' });
    if (error) {
      throw new Error(`클라우드 이미지 일괄 저장 실패: ${error.message}`);
    }
  }

  return rows.length;
}
