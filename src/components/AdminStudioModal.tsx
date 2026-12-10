import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Copy,
  Database,
  Download,
  ExternalLink,
  Globe,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Newspaper,
  PenSquare,
  Pin,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { KIBOS } from '../data/kibos';
import {
  CURATED_NEWS_POSTS,
  DEFAULT_SITE_CONTENT,
  NEWS_CATEGORIES,
  sortNewsPosts,
  validateNewsDraft,
  validateSiteContentDraft,
} from '../data/newsSeed';
import {
  type AdminUser,
  BOOTSTRAPPED_ADMIN_EMAIL,
  type MediaAssetBatchItem,
  compressImageToWebpBlob,
  deleteNewsPostFromCloud,
  isSupabaseConfigured,
  saveMediaAssetUrlToCloud,
  saveMediaAssetUrlsBatchToCloud,
  saveNewsPostToCloud,
  saveSiteContentToCloud,
  signInAdminWithEmail,
  signInAdminWithGoogle,
  signOutAdmin,
  uploadMediaFileToSupabase,
} from '../lib/supabase';
import { clearSyncMeta } from '../lib/cacheStore';
import type { MediaStore, NewsCategory, NewsPost, SiteContent } from '../types/promilia';
import {
  DEFAULT_BANNERS,
  matchIllustFilename,
  normalizeGoogleSheetCsvUrl,
  normalizeImageUrl,
  parseGoogleSheetCsv,
} from '../utils/partyEngine';
import { ArchivalPortrait, PortalArtwork } from './PromiliaArtwork';

export type AdminStudioTab = 'site' | 'news' | 'media' | 'sync';

interface AdminStudioModalProps {
  initialTab?: AdminStudioTab;
  initialEditNewsId?: string | null;
  authUser: AdminUser | null;
  isAdmin: boolean;
  siteContent: SiteContent;
  newsPosts: NewsPost[];
  cloudNewsIds: Set<string>;
  media: MediaStore;
  onUpdateMediaLocal: React.Dispatch<React.SetStateAction<MediaStore>>;
  onSiteContentSaved: (next: SiteContent) => void;
  onNewsPostSaved: (post: NewsPost) => void;
  onNewsPostDeleted: (postId: string) => void;
  onForceCloudRefresh: () => void;
  onClose: () => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'error' | 'warn') => void;
}

interface NewsFormState {
  id: string;
  isExistingCloud: boolean;
  title: string;
  category: NewsCategory;
  publishedDate: string;
  sourceName: string;
  sourceUrl: string;
  summary: string;
  body: string;
  tagsText: string;
  pinned: boolean;
  published: boolean;
}

function createEmptyNewsForm(): NewsFormState {
  return {
    id: `news_${Date.now()}`,
    isExistingCloud: false,
    title: '',
    category: '공식 공지',
    publishedDate: new Date().toISOString().slice(0, 10),
    sourceName: '넥슨 공식 공지',
    sourceUrl: '',
    summary: '',
    body: '',
    tagsText: '',
    pinned: false,
    published: true,
  };
}

function postToForm(post: NewsPost, isExistingCloud: boolean): NewsFormState {
  return {
    id: post.id,
    isExistingCloud,
    title: post.title,
    category: post.category,
    publishedDate: post.publishedDate,
    sourceName: post.sourceName,
    sourceUrl: post.sourceUrl || '',
    summary: post.summary,
    body: post.body,
    tagsText: (post.tags || []).join(', '),
    pinned: post.pinned,
    published: post.published,
  };
}

export function AdminStudioModal({
  initialTab = 'site',
  initialEditNewsId = null,
  authUser,
  isAdmin,
  siteContent,
  newsPosts,
  cloudNewsIds,
  media,
  onUpdateMediaLocal,
  onSiteContentSaved,
  onNewsPostSaved,
  onNewsPostDeleted,
  onForceCloudRefresh,
  onClose,
  onNotify,
}: AdminStudioModalProps) {
  const [tab, setTab] = useState<AdminStudioTab>(initialTab);
  const [localPreview, setLocalPreview] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [loginEmail, setLoginEmail] = useState(BOOTSTRAPPED_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');

  const copyText = (text: string, label: string) => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => onNotify(`${label}을(를) 복사했습니다.`, 'success'))
      .catch(() => onNotify(`직접 복사해 주세요: ${text}`, 'info'));
  };

  const blobToDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('미리보기 이미지 변환에 실패했습니다.'));
      reader.readAsDataURL(blob);
    });

  // Tab 1: Homepage Live CMS draft
  const [siteDraft, setSiteDraft] = useState<SiteContent>(siteContent);
  const [savingSite, setSavingSite] = useState(false);

  // Tab 2: News Manager state
  const [newsForm, setNewsForm] = useState<NewsFormState>(() => {
    if (initialEditNewsId) {
      const target = newsPosts.find((p) => p.id === initialEditNewsId);
      if (target) return postToForm(target, cloudNewsIds.has(target.id));
    }
    return createEmptyNewsForm();
  });
  const [savingNews, setSavingNews] = useState(false);
  const [seedingNews, setSeedingNews] = useState(false);

  // Tab 3: Media Studio state
  const [mediaSubTab, setMediaSubTab] = useState<'banners' | 'illusts'>('banners');
  const [scope, setScope] = useState<'CHARS' | 'CORE_KIBOS' | 'ALL_KIBOS'>('CHARS');
  const [search, setSearch] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Tab 4: Sheet sync state
  const [sheetUrl, setSheetUrl] = useState(siteContent.sheetCsvUrl || media.googleSheetCsvUrl || '');
  const [syncingSheet, setSyncingSheet] = useState(false);
  const [sheetSyncReport, setSheetSyncReport] = useState<{
    ok: boolean;
    message: string;
    detail?: string;
  } | null>(null);

  useEffect(() => {
    setSiteDraft(siteContent);
    if (siteContent.sheetCsvUrl) setSheetUrl(siteContent.sheetCsvUrl);
  }, [siteContent]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const sortedNews = useMemo(() => sortNewsPosts(newsPosts), [newsPosts]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      onNotify('이메일과 비밀번호를 입력해 주세요.', 'warn');
      return;
    }
    setAuthBusy(true);
    try {
      const user = await signInAdminWithEmail(loginEmail, loginPassword);
      setLoginPassword('');
      onNotify(`${user.email} 계정으로 로그인되었습니다.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '로그인에 실패했습니다.', 'error');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Google 로그인에 실패했거나 비활성화되어 있습니다.',
        'warn'
      );
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    onNotify('관리자 로그아웃되었습니다.', 'info');
  };

  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateSiteContentDraft(siteDraft);
    if (err) {
      onNotify(err, 'warn');
      return;
    }
    setSavingSite(true);
    try {
      await saveSiteContentToCloud(siteDraft);
      onSiteContentSaved(siteDraft);
      onNotify('홈페이지 변경 사항을 Supabase에 저장해 즉시 반영했습니다.', 'success');
    } catch (saveErr) {
      onNotify(
        saveErr instanceof Error ? saveErr.message : '저장 권한이 없거나 네트워크 오류가 발생했습니다.',
        'error'
      );
    } finally {
      setSavingSite(false);
    }
  };

  const handleSaveNewsPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const tags = newsForm.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const err = validateNewsDraft({
      title: newsForm.title,
      summary: newsForm.summary,
      body: newsForm.body,
      publishedDate: newsForm.publishedDate,
      sourceName: newsForm.sourceName,
      sourceUrl: newsForm.sourceUrl,
      tags,
    });
    if (err) {
      onNotify(err, 'warn');
      return;
    }
    setSavingNews(true);
    try {
      const payload = {
        id: newsForm.id,
        title: newsForm.title.trim(),
        category: newsForm.category,
        summary: newsForm.summary.trim(),
        body: newsForm.body.trim(),
        publishedDate: newsForm.publishedDate.trim(),
        sourceName: newsForm.sourceName.trim(),
        sourceUrl: newsForm.sourceUrl.trim(),
        pinned: newsForm.pinned,
        published: newsForm.published,
        tags,
      };
      const savedId = await saveNewsPostToCloud(payload);
      setNewsForm((prev) => ({ ...prev, id: savedId, isExistingCloud: true }));
      onNewsPostSaved({ ...payload, id: savedId, authorUid: authUser?.id });
      onNotify('소식을 Supabase에 저장해 최근 소식 페이지에 즉시 반영했습니다.', 'success');
    } catch (saveErr) {
      onNotify(
        saveErr instanceof Error ? saveErr.message : '소식 저장 중 오류가 발생했습니다.',
        'error'
      );
    } finally {
      setSavingNews(false);
    }
  };

  const handleDeleteNewsPost = async (postId: string) => {
    if (!cloudNewsIds.has(postId)) {
      onNotify('기본 내장 소식은 DB에 동기화한 뒤 수정·삭제할 수 있습니다.', 'info');
      return;
    }
    try {
      await deleteNewsPostFromCloud(postId);
      onNewsPostDeleted(postId);
      if (newsForm.id === postId) setNewsForm(createEmptyNewsForm());
      onNotify('해당 소식을 삭제했습니다.', 'warn');
    } catch (delErr) {
      onNotify(
        delErr instanceof Error ? delErr.message : '소식 삭제 중 오류가 발생했습니다.',
        'error'
      );
    }
  };

  const handleSeedCuratedNews = async () => {
    setSeedingNews(true);
    try {
      let count = 0;
      for (const item of CURATED_NEWS_POSTS) {
        if (!cloudNewsIds.has(item.id)) {
          const savedId = await saveNewsPostToCloud(item);
          onNewsPostSaved({ ...item, id: savedId, isSeed: false, authorUid: authUser?.id });
          count++;
        }
      }
      onNotify(
        count > 0
          ? `최신 소식 ${count}건을 Supabase DB에 동기화했습니다.`
          : '이미 모든 기본 최신 소식이 DB에 동기화되어 있습니다.',
        'success'
      );
    } catch (seedErr) {
      onNotify(
        seedErr instanceof Error ? seedErr.message : '소식 동기화 중 오류가 발생했습니다.',
        'error'
      );
    } finally {
      setSeedingNews(false);
    }
  };

  const persistBannerAssetUrl = async (
    idx: number,
    rawUrl: string,
    silentSuccess = false
  ): Promise<boolean> => {
    const url = normalizeImageUrl(rawUrl);
    const key = media.banners[idx]?.key || `banner:${idx + 1}`;
    onUpdateMediaLocal((prev) => ({
      ...prev,
      banners: prev.banners.map((b, i) => (i === idx ? { ...b, url } : b)),
    }));
    if (isAdmin) {
      try {
        await saveMediaAssetUrlToCloud(key, 'banner', url);
        if (!silentSuccess) {
          onNotify(`배너 ${idx + 1} 주소가 저장되었습니다.`, 'success');
        }
        return true;
      } catch (err) {
        onNotify(
          err instanceof Error ? err.message : '배너 주소 저장에 실패했습니다.',
          'error'
        );
        return false;
      }
    }
    return true;
  };

  const uploadBannerFile = async (
    idx: number,
    file: File,
    silentSuccess = false
  ): Promise<boolean> => {
    const key = media.banners[idx]?.key || `banner:${idx + 1}`;
    try {
      let publicUrl: string;
      if (!isSupabaseConfigured && localPreview) {
        const encoded = await compressImageToWebpBlob(file, 1080, 0.78);
        publicUrl = await blobToDataUrl(encoded.blob);
      } else {
        publicUrl = await uploadMediaFileToSupabase(key, 'banner', file);
      }
      onUpdateMediaLocal((prev) => ({
        ...prev,
        banners: prev.banners.map((b, i) => (i === idx ? { ...b, url: publicUrl } : b)),
      }));
      if (!silentSuccess) {
        onNotify(
          !isSupabaseConfigured && localPreview
            ? `배너 ${idx + 1}이(가) 내 PC 미리보기에 적용되었습니다.`
            : `배너 ${idx + 1}이(가) Supabase 스토리지에 업로드되었습니다.`,
          'success'
        );
      }
      return true;
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '배너 업로드에 실패했습니다.', 'error');
      return false;
    }
  };

  const persistIllustAssetUrl = async (
    key: string,
    kind: 'char' | 'kibo',
    rawUrl: string,
    silentSuccess = false
  ): Promise<boolean> => {
    const url = normalizeImageUrl(rawUrl);
    onUpdateMediaLocal((prev) => {
      const nextImages = { ...prev.images };
      if (url) nextImages[key] = url;
      else delete nextImages[key];
      return { ...prev, images: nextImages };
    });
    if (isAdmin) {
      try {
        await saveMediaAssetUrlToCloud(key, kind, url);
        if (!silentSuccess) {
          onNotify('일러스트 주소가 저장되었습니다.', 'success');
        }
        return true;
      } catch (err) {
        onNotify(
          err instanceof Error ? err.message : '일러스트 주소 저장에 실패했습니다.',
          'error'
        );
        return false;
      }
    }
    return true;
  };

  const uploadIllustFile = async (
    key: string,
    kind: 'char' | 'kibo',
    file: File,
    silentSuccess = false
  ): Promise<boolean> => {
    try {
      let publicUrl: string;
      if (!isSupabaseConfigured && localPreview) {
        const encoded = await compressImageToWebpBlob(file, 480, 0.8);
        publicUrl = await blobToDataUrl(encoded.blob);
      } else {
        publicUrl = await uploadMediaFileToSupabase(key, kind, file);
      }
      onUpdateMediaLocal((prev) => ({
        ...prev,
        images: { ...prev.images, [key]: publicUrl },
      }));
      if (!silentSuccess) {
        onNotify(
          !isSupabaseConfigured && localPreview
            ? '일러스트가 내 PC 미리보기에 적용되었습니다.'
            : '일러스트가 Supabase 스토리지에 업로드되었습니다.',
          'success'
        );
      }
      return true;
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '일러스트 업로드에 실패했습니다.', 'error');
      return false;
    }
  };

  const handleBannerFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setUploadingMedia(true);
    try {
      let cnt = 0;
      let failed = 0;
      const fileArr = Array.from(files);
      for (const f of fileArr) {
        const nfcName = f.name.normalize('NFC');
        const m = nfcName.match(/(?:배경|배너|banner)[_\-\s]*0?([1-5])/i);
        const idx = m ? Number(m[1]) - 1 : cnt;
        if (idx >= 0 && idx < 5) {
          const ok = await uploadBannerFile(idx, f, true);
          if (ok) cnt++;
          else failed++;
        }
      }
      if (cnt > 0) {
        clearSyncMeta();
        onNotify(
          failed > 0
            ? `홈 배너 ${cnt}장 업로드 완료 (${failed}장 실패)`
            : `홈 배너 ${cnt}장이 Supabase 스토리지에 업로드되었습니다.`,
          failed > 0 ? 'warn' : 'success'
        );
      } else if (failed === 0) {
        onNotify('업로드할 배너 이미지를 찾지 못했습니다. (최대 5장)', 'warn');
      }
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleIllustFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setUploadingMedia(true);
    try {
      let cnt = 0;
      let failed = 0;
      const unmatched: string[] = [];

      for (const f of Array.from(files)) {
        const matched = matchIllustFilename(f.name);
        if (!matched) {
          unmatched.push(f.name.normalize('NFC'));
          continue;
        }
        const ok = await uploadIllustFile(matched.assetKey, matched.kind, f, true);
        if (ok) cnt++;
        else failed++;
      }

      if (cnt > 0) {
        clearSyncMeta();
        const extra =
          failed > 0 || unmatched.length > 0
            ? ` (실패 ${failed}건, 미매칭 ${unmatched.length}건)`
            : '';
        onNotify(
          `일러스트 ${cnt}건이 Supabase 스토리지에 업로드되었습니다.${extra}`,
          failed > 0 || unmatched.length > 0 ? 'warn' : 'success'
        );
      } else if (unmatched.length > 0) {
        const preview = unmatched.slice(0, 3).join(', ');
        onNotify(
          `파일명 매칭 실패 (${unmatched.length}건: ${preview}${unmatched.length > 3 ? ' 등' : ''}). 파일명에 캐릭터 이름(예: 도산소옥.png, 루비.png) 또는 키보 번호(예: 171.webp)를 포함해 주세요.`,
          'error'
        );
      } else if (failed > 0) {
        onNotify(
          `일러스트 ${failed}건 업로드에 실패했습니다. 관리자 로그인 상태와 Supabase Storage 권한을 확인해 주세요.`,
          'error'
        );
      }
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSheetSync = async () => {
    const rawInput = sheetUrl.trim();
    if (!rawInput) {
      onNotify('구글 시트 주소를 먼저 입력해 주세요.', 'warn');
      return;
    }
    setSyncingSheet(true);
    setSheetSyncReport(null);
    try {
      const { primaryUrl, fallbackUrl } = normalizeGoogleSheetCsvUrl(rawInput);
      const candidateUrls = fallbackUrl ? [primaryUrl, fallbackUrl] : [primaryUrl];

      let parsed: ReturnType<typeof parseGoogleSheetCsv> | null = null;
      let workingUrl = primaryUrl;
      let lastFetchErr = '';
      let sawHtml = false;

      for (const candidateUrl of candidateUrls) {
        try {
          const res = await fetch(candidateUrl, { cache: 'no-store' });
          if (!res.ok) {
            lastFetchErr = `HTTP ${res.status}`;
            continue;
          }
          const text = await res.text();
          const attempt = parseGoogleSheetCsv(text);
          if (attempt.isHtml) {
            sawHtml = true;
            continue;
          }
          parsed = attempt;
          workingUrl = candidateUrl;
          break;
        } catch (fetchErr) {
          lastFetchErr = fetchErr instanceof Error ? fetchErr.message : '네트워크/CORS 오류';
        }
      }

      if (!parsed) {
        const msg = sawHtml
          ? '구글 시트가 비공개 상태이거나 CSV 형식이 아닙니다. 시트 [공유 → 링크가 있는 모든 사용자(뷰어)] 또는 [파일 → 공유 → 웹에 게시 → CSV]를 설정해 주세요.'
          : `구글 시트 CSV를 불러오지 못했습니다 (${lastFetchErr || '접근 거부'}). [파일 → 공유 → 웹에 게시 → CSV] 링크인지 확인해 주세요.`;
        setSheetSyncReport({ ok: false, message: msg });
        onNotify(msg, 'error');
        return;
      }

      if (parsed.count === 0) {
        const detail =
          parsed.folderLinkCount > 0
            ? '구글 드라이브 폴더 링크는 이미지로 표시할 수 없습니다. 각 이미지 파일의 개별 공유 링크를 입력해 주세요.'
            : parsed.skippedSamples.length > 0
              ? `인식되지 않은 키 예시: ${parsed.skippedSamples.join(', ')} (예: 도산소옥 / char:dosansook / 171 / banner:1)`
              : 'A열에 캐릭터명(또는 char:아이디), B열에 https:// 이미지 링크가 입력되어 있는지 확인해 주세요.';
        const msg = 'CSV에서 연동 가능한 캐릭터·키보·배너 링크를 0건 찾았습니다.';
        setSheetSyncReport({ ok: false, message: msg, detail });
        onNotify(`${msg} ${detail}`, 'error');
        return;
      }

      // Build canonical batch list for Supabase `media_assets`
      const batchItems: MediaAssetBatchItem[] = [];
      let charCount = 0;
      let kiboCount = 0;
      let bannerCount = 0;

      for (const [idxStr, bannerUrl] of Object.entries(parsed.banners)) {
        const idx = Number(idxStr);
        if (bannerUrl && idx >= 0 && idx < 5) {
          batchItems.push({ assetKey: `banner:${idx + 1}`, kind: 'banner', url: bannerUrl });
          bannerCount++;
        }
      }
      for (const [assetKey, imgUrl] of Object.entries(parsed.images)) {
        if (!imgUrl) continue;
        if (assetKey.startsWith('char:')) {
          batchItems.push({ assetKey, kind: 'char', url: imgUrl });
          charCount++;
        } else if (assetKey.startsWith('kibo:')) {
          batchItems.push({ assetKey, kind: 'kibo', url: imgUrl });
          kiboCount++;
        }
      }

      // Update local UI immediately
      setSheetUrl(workingUrl);
      onUpdateMediaLocal((prev) => ({
        banners: prev.banners.map((b, i) =>
          parsed!.banners[i] ? { ...b, url: parsed!.banners[i] } : b
        ),
        images: { ...prev.images, ...parsed!.images },
        googleSheetCsvUrl: workingUrl,
      }));

      // Persist BOTH the parsed image URLs (media_assets) AND the sheet URL (site_content) to Supabase
      let savedDbCount = 0;
      if (isAdmin) {
        savedDbCount = await saveMediaAssetUrlsBatchToCloud(batchItems);
        const nextSite: SiteContent = { ...siteDraft, sheetCsvUrl: workingUrl };
        await saveSiteContentToCloud(nextSite);
        onSiteContentSaved(nextSite);
        clearSyncMeta();
      }

      const summary = `총 ${parsed.count}건 동기화 완료 (캐릭터 ${charCount} · 키보 ${kiboCount} · 배너 ${bannerCount}${isAdmin ? ` · Supabase DB ${savedDbCount}건 저장` : ''})`;
      const detail =
        parsed.skippedCount > 0
          ? `건너뛴 행 ${parsed.skippedCount}건${parsed.skippedSamples.length ? ` (${parsed.skippedSamples.join(', ')})` : ''}. 구글 드라이브 이미지가 안 보이면 드라이브 파일 공유를 [링크가 있는 모든 사용자 - 뷰어]로 설정해 주세요.`
          : '구글 드라이브 링크를 사용 중이라면 파일 공유 권한이 [링크가 있는 모든 사용자 - 뷰어]인지 확인해 주세요.';
      setSheetSyncReport({ ok: true, message: summary, detail });
      onNotify(summary, 'success');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : '구글 시트 CSV 동기화 중 오류가 발생했습니다.';
      setSheetSyncReport({ ok: false, message: msg });
      onNotify(msg, 'error');
    } finally {
      setSyncingSheet(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ siteContent, media }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'promilia_archive_backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify('아카이브 설정·미디어 백업 JSON을 다운로드했습니다.', 'success');
  };

  const handleImportJson = async (file: File | null) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as {
        media?: Partial<MediaStore>;
        banners?: MediaStore['banners'];
        images?: Record<string, string>;
        googleSheetCsvUrl?: string;
        siteContent?: Partial<SiteContent>;
      };
      const mediaData = parsed.media || parsed;
      onUpdateMediaLocal({
        banners:
          Array.isArray(mediaData.banners) && mediaData.banners.length === 5
            ? mediaData.banners
            : media.banners,
        images:
          mediaData.images && typeof mediaData.images === 'object'
            ? mediaData.images
            : media.images,
        googleSheetCsvUrl:
          typeof mediaData.googleSheetCsvUrl === 'string'
            ? mediaData.googleSheetCsvUrl
            : media.googleSheetCsvUrl,
      });
      if (parsed.siteContent) {
        setSiteDraft((prev) => ({ ...prev, ...parsed.siteContent }));
      }
      onNotify('백업 JSON을 불러왔습니다. 실시간 반영하려면 각 탭에서 저장을 눌러 주세요.', 'success');
    } catch {
      onNotify('올바른 JSON 파일이 아닙니다.', 'error');
    }
  };

  const illustItems =
    scope === 'CHARS'
      ? CHARACTERS.map((c) => ({ type: 'char' as const, key: `char:${c.id}`, item: c }))
      : KIBOS.filter((k) => (scope === 'CORE_KIBOS' ? k.isCore : true)).map((k) => ({
          type: 'kibo' as const,
          key: `kibo:${k.code}`,
          item: k,
        }));
  const q = search.trim().toLowerCase();
  const filteredIllusts = illustItems
    .filter((x) => !q || x.item.name.toLowerCase().includes(q) || x.key.toLowerCase().includes(q))
    .slice(0, 80);

  // Gate: Require verified Supabase Admin Login (or local preview when Supabase env vars are not yet connected)
  if (!isAdmin && !(localPreview && !isSupabaseConfigured)) {
    return (
      <div
        className="fixed inset-0 z-50 bg-[#0B0907]/82 backdrop-blur-md flex items-center justify-center p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-gate-title"
          className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#181411] border border-[#DEBD8A]/25 shadow-2xl"
        >
          <div className="px-5 py-3.5 bg-[#13100D] border-b border-[#DEBD8A]/14 text-[#F7F1E8] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#E5B969]" />
              <h2 id="admin-gate-title" className="text-sm font-extrabold text-[#F7F1E8]">
                {!isSupabaseConfigured ? '관리자 연결 안내 (딱 3단계)' : 'Supabase 관리자 스튜디오 로그인'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="p-1 text-[#A89886] hover:text-[#F7F1E8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            {!isSupabaseConfigured ? (
              <div className="space-y-3.5 text-xs text-[#D6C9BA] leading-relaxed">
                <div className="rounded-xl bg-[#221A11] border border-[#E5B969]/32 p-3.5 text-[#EFE3CE] space-y-1">
                  <div className="font-extrabold inline-flex items-center gap-1.5 text-[#F4C474]">
                    <Database className="w-4 h-4 shrink-0" />
                    현재 사이트와 Supabase가 아직 연결되지 않았습니다
                  </div>
                  <p className="text-[#D6C9BA]">
                    아래 3단계만 한 번 완료하면 이 창에 <strong className="text-[#FAF4EE]">이메일·비밀번호 로그인 화면</strong>이 뜨고,
                    배너·캐릭터 이미지를 올리면 모든 방문자에게 바로 보입니다.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="rounded-xl bg-[#141112] border border-[#F4D6B2]/14 p-3 space-y-1">
                    <div className="font-extrabold text-[#F4C474]">1단계 · Supabase에서 주소와 키 2개 복사하기</div>
                    <p>
                      Supabase 프로젝트 화면 왼쪽 맨 아래 톱니바퀴(<strong>Project Settings</strong>) 클릭 →
                      <strong> Data API</strong>의 <strong>Project URL</strong> 복사 + <strong>API Keys</strong>의 <strong>anon public</strong>(또는 Publishable) 키 복사
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#141112] border border-[#F4D6B2]/14 p-3 space-y-2">
                    <div className="font-extrabold text-[#F4C474]">2단계 · Netlify 환경변수에 그대로 붙여넣기</div>
                    <p>
                      Netlify 사이트 → 왼쪽 <strong>Site configuration</strong> → <strong>Environment variables</strong> → <strong>Add a variable</strong>에서 아래 이름 2개에 각각 붙여넣기:
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => copyText('VITE_SUPABASE_URL', 'VITE_SUPABASE_URL')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#241E21] hover:bg-[#31282C] border border-[#F4C474]/30 font-mono text-[11px] font-bold text-[#FFE4AD] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        VITE_SUPABASE_URL
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText('VITE_SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#241E21] hover:bg-[#31282C] border border-[#F4C474]/30 font-mono text-[11px] font-bold text-[#FFE4AD] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        VITE_SUPABASE_ANON_KEY
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#141112] border border-[#F4D6B2]/14 p-3 space-y-1">
                    <div className="font-extrabold text-[#F4C474]">3단계 · Netlify 재배포 (필수!)</div>
                    <p>
                      Netlify 왼쪽 <strong>Deploys</strong> → 오른쪽 <strong>Trigger deploy</strong> → <strong>Deploy site</strong> 클릭 (약 1분 후 완료).
                      그 다음 새로고침 후 하단 <strong>관리자</strong>를 누르면 로그인 창이 열립니다!
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <a
                    href="https://supabase.com/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 rounded-lg bg-[#E5B969] hover:bg-[#F1CA7E] text-[#14100C] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                  >
                    1. Supabase 열기
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://app.netlify.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 rounded-lg bg-[#241E21] hover:bg-[#31282C] border border-[#F4C474]/30 text-[#FAF4EE] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                  >
                    2. Netlify 열기
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="pt-2 border-t border-[#DEBD8A]/14">
                  <button
                    type="button"
                    onClick={() => {
                      setLocalPreview(true);
                      setTab('media');
                      onNotify('내 PC 임시 미리보기 모드로 열었습니다. (다른 방문자 반영은 Netlify 연결 후 가능합니다)', 'info');
                    }}
                    className="w-full h-9 rounded-lg border border-[#F4D6B2]/20 bg-[#1B1618] hover:bg-[#262023] text-[#E8DDD0] text-xs font-bold cursor-pointer"
                  >
                    먼저 내 PC에서만 배너·캐릭터 이미지 테스트해보기 →
                  </button>
                </div>
              </div>
            ) : authUser ? (
              <div className="rounded-xl bg-[#2B1F14] border border-[#D98E45]/40 p-3.5 text-xs text-[#F5D6B2] space-y-2">
                <div>
                  현재 로그인 계정: <strong className="text-[#F7F1E8]">{authUser.email}</strong>
                </div>
                <p>
                  이 계정에는 사이트 관리자 권한이 없습니다. Supabase{' '}
                  <span className="font-mono">public.admins</span> 테이블에 등록된 계정(
                  <span className="font-mono">{BOOTSTRAPPED_ADMIN_EMAIL}</span>)으로 다시 로그인해
                  주세요.
                </p>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1D1814] border border-[#D98E45]/45 text-[#F5D6B2] font-bold cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  다른 계정으로 전환
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs text-[#C7B8A6] leading-relaxed">
                  Supabase 관리자 계정으로 로그인하면 홈페이지 문구, 공지, 최근 소식, 배너·일러스트를
                  수정하고 <strong className="text-[#F7F1E8]">모든 방문자에게 즉시 반영</strong>할 수
                  있습니다.
                </p>

                <form onSubmit={handleEmailSignIn} className="space-y-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-[#E6DBD0] inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-[#E5B969]" />
                      관리자 이메일
                    </span>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#DEBD8A]/22 bg-[#120F0C] text-sm text-[#F5EFE6]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-[#E6DBD0] inline-flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5 text-[#E5B969]" />
                      비밀번호
                    </span>
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Supabase Users에 등록한 비밀번호"
                      className="w-full h-10 px-3 rounded-lg border border-[#DEBD8A]/22 bg-[#120F0C] text-sm text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full h-10 rounded-lg bg-[#E5B969] hover:bg-[#F1CA7E] text-[#14100C] text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <LogIn className="w-4 h-4" />
                    {authBusy ? '로그인 확인 중...' : '이메일로 관리자 로그인'}
                  </button>
                </form>

                <div className="pt-2 border-t border-[#DEBD8A]/14">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleGoogleSignIn}
                    className="w-full h-9 rounded-lg border border-[#DEBD8A]/22 bg-[#211B16] hover:bg-[#2C241D] text-[#E6DBD0] text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    Google 계정으로 로그인 (Supabase Google Auth 활성 시)
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0907]/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-studio-title"
        className="w-full max-w-5xl max-h-[90vh] rounded-2xl bg-[#181411] border border-[#DEBD8A]/25 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Studio Bar */}
        <div className="px-5 py-3.5 bg-[#13100D] border-b border-[#DEBD8A]/14 text-[#F7F1E8] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#E5B969]">
              <span>ADMIN CMS STUDIO</span>
              {!isSupabaseConfigured ? (
                <span className="inline-flex items-center gap-1 text-[#F4C474]">
                  내 PC 미리보기 전용 (Netlify 연결 전)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[#8CC49E]">
                  <Cloud className="w-3 h-3" /> Supabase DB + Storage CDN 연동됨
                </span>
              )}
            </div>
            <h2 id="admin-studio-title" className="text-base font-extrabold text-[#F7F1E8] mt-0.5 truncate">
              홈페이지 편집 · 최근 소식 · 미디어 스튜디오
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isSupabaseConfigured ? (
              <>
                <button
                  type="button"
                  onClick={onForceCloudRefresh}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#221C17] hover:bg-[#2E261E] border border-[#DEBD8A]/18 text-xs font-semibold text-[#E6DBD0] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  클라우드 새로고침
                </button>
                <span className="hidden md:inline text-xs text-[#9E8D7B]">{authUser?.email}</span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#221C17] hover:bg-[#2E261E] border border-[#DEBD8A]/18 text-xs font-semibold text-[#F5EFE6] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  로그아웃
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setLocalPreview(false)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#2A2014] hover:bg-[#3A2B1A] border border-[#E5B969]/35 text-xs font-bold text-[#F5DC9C] cursor-pointer"
              >
                연결 안내 다시 보기
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="관리자 스튜디오 닫기"
              className="p-1.5 rounded-lg text-[#A89886] hover:text-[#F7F1E8] hover:bg-[#27201A] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 Studio Tabs */}
        <div className="px-5 py-2.5 bg-[#15110E] border-b border-[#DEBD8A]/14 flex flex-wrap gap-1.5">
          {(
            [
              ['site', '1. 홈페이지 편집'],
              ['news', '2. 최근 소식 관리'],
              ['media', '3. 배너 · 일러스트'],
              ['sync', '4. Supabase · 시트 · 배포'],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                tab === k
                  ? 'bg-[#E5B969] text-[#14100C]'
                  : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE] hover:border-[#E5B969]/55 hover:text-[#F7F1E8]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-[#120F0C] space-y-4">
          {/* TAB 1: Live Homepage CMS */}
          {tab === 'site' && (
            <form onSubmit={handleSaveSiteContent} className="space-y-4">
              <div className="rounded-xl bg-[#181411] border border-[#DEBD8A]/16 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DEBD8A]/14">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#F5EFE6]">
                      상단 실시간 공지 바 &amp; 히어로 영역
                    </h3>
                    <p className="text-xs text-[#A89886] mt-0.5">
                      저장 버튼을 누르면 새로고침 없이도 접속 중인 모든 유저 화면에 즉시 반영됩니다.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSiteDraft(DEFAULT_SITE_CONTENT)}
                    className="px-3 py-1.5 rounded-md border border-[#DEBD8A]/22 bg-[#211B16] text-xs font-bold text-[#E6DBD0] hover:border-[#E5B969] cursor-pointer"
                  >
                    기본 문구 불러오기
                  </button>
                </div>

                {/* Live Notice Bar Settings */}
                <div className="rounded-xl bg-[#15110E] border border-[#DEBD8A]/14 p-4 space-y-3">
                  <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#F5EFE6] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={siteDraft.noticeEnabled}
                      onChange={(e) =>
                        setSiteDraft((p) => ({ ...p, noticeEnabled: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#E5B969]"
                    />
                    사이트 상단 실시간 공지 바 표시
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#A89886] mb-1">
                        말머리 태그
                      </label>
                      <input
                        type="text"
                        maxLength={30}
                        value={siteDraft.noticeTag}
                        onChange={(e) =>
                          setSiteDraft((p) => ({ ...p, noticeTag: e.target.value }))
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-xs text-[#F5EFE6]"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold text-[#A89886] mb-1">
                        공지 내용 (최대 260자)
                      </label>
                      <input
                        type="text"
                        maxLength={260}
                        value={siteDraft.noticeText}
                        onChange={(e) =>
                          setSiteDraft((p) => ({ ...p, noticeText: e.target.value }))
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-xs text-[#F5EFE6]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#A89886] mb-1">
                        클릭 시 이동 메뉴
                      </label>
                      <select
                        value={siteDraft.noticeLinkTab}
                        onChange={(e) =>
                          setSiteDraft((p) => ({
                            ...p,
                            noticeLinkTab: e.target.value as SiteContent['noticeLinkTab'],
                          }))
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-xs text-[#F5EFE6]"
                      >
                        <option value="news">최근 소식</option>
                        <option value="eval">파티 측정기</option>
                        <option value="chars">캐릭터 도감</option>
                        <option value="dex">키보 도감</option>
                        <option value="solver">자동 편성</option>
                        <option value="home">홈</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Hero Text */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#CFC0AE] mb-1">
                      영문 상단 슬로건
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={siteDraft.heroEyebrow}
                      onChange={(e) =>
                        setSiteDraft((p) => ({ ...p, heroEyebrow: e.target.value }))
                      }
                      className="w-full h-9 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-sm text-[#F5EFE6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#CFC0AE] mb-1">
                      하단 문의 이메일
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={siteDraft.footerContactEmail}
                      onChange={(e) =>
                        setSiteDraft((p) => ({ ...p, footerContactEmail: e.target.value }))
                      }
                      className="w-full h-9 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-sm text-[#F5EFE6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#CFC0AE] mb-1">
                    홈 메인 타이틀 (최대 140자)
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={siteDraft.heroTitle}
                    onChange={(e) => setSiteDraft((p) => ({ ...p, heroTitle: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-sm font-bold text-[#F5EFE6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#CFC0AE] mb-1">
                    홈 소개 문구 (최대 400자)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={400}
                    value={siteDraft.heroSubtitle}
                    onChange={(e) =>
                      setSiteDraft((p) => ({ ...p, heroSubtitle: e.target.value }))
                    }
                    className="w-full p-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-sm text-[#F5EFE6]"
                  />
                </div>

                {/* 3 Editorial Meta Cards */}
                <div className="pt-3 border-t border-[#DEBD8A]/14 grid grid-cols-1 lg:grid-cols-3 gap-3">
                  {(
                    [
                      ['01. 메타 기준 카드', 'metaCard1Title', 'metaCard1Body'],
                      ['02. 데이터 검증 카드', 'metaCard2Title', 'metaCard2Body'],
                      ['03. 인자 원칙 카드', 'metaCard3Title', 'metaCard3Body'],
                    ] as const
                  ).map(([lbl, titleKey, bodyKey]) => (
                    <div
                      key={titleKey}
                      className="rounded-xl bg-[#15110E] border border-[#DEBD8A]/14 p-3 space-y-2"
                    >
                      <div className="text-[11px] font-bold text-[#E5B969]">{lbl}</div>
                      <input
                        type="text"
                        maxLength={80}
                        value={siteDraft[titleKey]}
                        onChange={(e) =>
                          setSiteDraft((p) => ({ ...p, [titleKey]: e.target.value }))
                        }
                        className="w-full h-8 px-2.5 rounded border border-[#DEBD8A]/20 bg-[#120F0C] text-xs font-bold text-[#F5EFE6]"
                      />
                      <textarea
                        rows={3}
                        maxLength={360}
                        value={siteDraft[bodyKey]}
                        onChange={(e) =>
                          setSiteDraft((p) => ({ ...p, [bodyKey]: e.target.value }))
                        }
                        className="w-full p-2.5 rounded border border-[#DEBD8A]/20 bg-[#120F0C] text-xs text-[#CFC0AE]"
                      />
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingSite}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E5B969] hover:bg-[#F1CA7E] text-[#14100C] text-sm font-extrabold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    {savingSite ? '저장 중...' : '저장하고 모든 유저에게 즉시 반영'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB 2: Recent News Live CRUD */}
          {tab === 'news' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Post List */}
              <div className="lg:col-span-5 rounded-xl bg-[#181411] border border-[#DEBD8A]/16 overflow-hidden flex flex-col max-h-[66vh]">
                <div className="p-3.5 bg-[#15110E] border-b border-[#DEBD8A]/14 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#F5EFE6]">
                    <Newspaper className="w-4 h-4 text-[#E5B969]" />
                    등록 소식 ({sortedNews.length})
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={seedingNews}
                      onClick={handleSeedCuratedNews}
                      className="px-2.5 py-1 rounded bg-[#2A2014] hover:bg-[#382B1B] border border-[#E5B969]/30 text-[#F5DC9C] text-[11px] font-bold cursor-pointer disabled:opacity-60"
                    >
                      {seedingNews ? '동기화 중...' : '기본 소식 DB 동기화'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewsForm(createEmptyNewsForm())}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#E5B969] text-[#14100C] text-[11px] font-extrabold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />새 글
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-[#DEBD8A]/10">
                  {sortedNews.map((post) => {
                    const isSelected = newsForm.id === post.id;
                    const inCloud = cloudNewsIds.has(post.id);
                    return (
                      <div
                        key={post.id}
                        className={`p-3 flex items-start justify-between gap-2 ${
                          isSelected ? 'bg-[#261E16]' : 'hover:bg-[#1E1915]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setNewsForm(postToForm(post, inCloud))}
                          className="text-left flex-1 min-w-0 space-y-1 cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 text-[11px] font-bold">
                            {post.pinned && <Pin className="w-3 h-3 text-[#E5B969]" />}
                            <span className="text-[#D98E45]">{post.category}</span>
                            <span className="font-mono text-[#9E8D7B]">{post.publishedDate}</span>
                            {!post.published && (
                              <span className="text-[#F5DC9C] bg-[#382914] px-1 rounded">초안</span>
                            )}
                            {inCloud && <CheckCircle2 className="w-3 h-3 text-[#8CC49E]" />}
                          </div>
                          <div className="text-xs font-extrabold text-[#F5EFE6] line-clamp-2">
                            {post.title}
                          </div>
                        </button>
                        {inCloud && (
                          <button
                            type="button"
                            onClick={() => handleDeleteNewsPost(post.id)}
                            aria-label={`${post.title} 삭제`}
                            className="p-1.5 rounded text-[#F4A090] hover:bg-[#43231D] cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Post Editor Form */}
              <form
                onSubmit={handleSaveNewsPost}
                className="lg:col-span-7 rounded-xl bg-[#181411] border border-[#DEBD8A]/16 p-5 space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#DEBD8A]/14">
                  <h3 className="text-sm font-extrabold text-[#F5EFE6] inline-flex items-center gap-1.5">
                    <PenSquare className="w-4 h-4 text-[#E5B969]" />
                    {newsForm.isExistingCloud ? '등록 소식 수정' : '새 소식 작성 / 게시'}
                  </h3>
                  <span className="font-mono text-[11px] text-[#9E8D7B]">{newsForm.id}</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#CFC0AE] mb-1">제목</label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={newsForm.title}
                    onChange={(e) => setNewsForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="예: 12월 17일 5★ 미나모토 치요 업데이트 및 패치노트 정리"
                    className="w-full h-9 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-sm font-bold text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-[#CFC0AE] mb-1">분류</label>
                    <select
                      value={newsForm.category}
                      onChange={(e) =>
                        setNewsForm((p) => ({ ...p, category: e.target.value as NewsCategory }))
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-xs font-bold text-[#F5EFE6]"
                    >
                      {NEWS_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#CFC0AE] mb-1">
                      날짜 (YYYY-MM-DD)
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={10}
                      value={newsForm.publishedDate}
                      onChange={(e) =>
                        setNewsForm((p) => ({ ...p, publishedDate: e.target.value }))
                      }
                      placeholder="2026-12-08"
                      className="w-full h-9 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] font-mono text-xs text-[#F5EFE6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#CFC0AE] mb-1">출처 이름</label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={newsForm.sourceName}
                      onChange={(e) => setNewsForm((p) => ({ ...p, sourceName: e.target.value }))}
                      placeholder="넥슨 공식 공지"
                      className="w-full h-9 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-xs text-[#F5EFE6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-[#CFC0AE] mb-1">
                      출처 링크 (선택, https://...)
                    </label>
                    <input
                      type="text"
                      maxLength={500}
                      value={newsForm.sourceUrl}
                      onChange={(e) => setNewsForm((p) => ({ ...p, sourceUrl: e.target.value }))}
                      placeholder="https://www.nexon.com"
                      className="w-full h-9 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-xs text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#CFC0AE] mb-1">
                      태그 (쉼표 구분, 최대 6개)
                    </label>
                    <input
                      type="text"
                      value={newsForm.tagsText}
                      onChange={(e) => setNewsForm((p) => ({ ...p, tagsText: e.target.value }))}
                      placeholder="패치노트, 도산소옥, 편의성"
                      className="w-full h-9 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-xs text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#CFC0AE] mb-1">
                    한눈에 보는 요약 (목록 카드 표시)
                  </label>
                  <textarea
                    rows={2}
                    required
                    maxLength={320}
                    value={newsForm.summary}
                    onChange={(e) => setNewsForm((p) => ({ ...p, summary: e.target.value }))}
                    placeholder="핵심 내용을 1~2문장으로 요약해 주세요."
                    className="w-full p-2.5 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-xs text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#CFC0AE] mb-1">
                    상세 본문 (줄바꿈 유지)
                  </label>
                  <textarea
                    rows={7}
                    required
                    maxLength={4000}
                    value={newsForm.body}
                    onChange={(e) => setNewsForm((p) => ({ ...p, body: e.target.value }))}
                    placeholder="패치 상세 내역, 이벤트 일정, 추천 조합 참고 포인트를 작성해 주세요."
                    className="w-full p-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-xs leading-relaxed text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DEBD8A]/14">
                  <div className="flex items-center gap-4 text-xs font-bold text-[#CFC0AE]">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newsForm.pinned}
                        onChange={(e) => setNewsForm((p) => ({ ...p, pinned: e.target.checked }))}
                        className="w-4 h-4 accent-[#E5B969]"
                      />
                      상단 주요 고정
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newsForm.published}
                        onChange={(e) =>
                          setNewsForm((p) => ({ ...p, published: e.target.checked }))
                        }
                        className="w-4 h-4 accent-[#D98E45]"
                      />
                      전체 공개 게시
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={savingNews}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E5B969] hover:bg-[#F1CA7E] text-[#14100C] text-xs font-extrabold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingNews ? '저장 중...' : '소식 저장 및 즉시 게시'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: Shared Banners & Illustrations */}
          {tab === 'media' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMediaSubTab('banners')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                      mediaSubTab === 'banners'
                        ? 'bg-[#D98E45] text-[#14100C]'
                        : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE]'
                    }`}
                  >
                    홈 배너 5종
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaSubTab('illusts')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                      mediaSubTab === 'illusts'
                        ? 'bg-[#D98E45] text-[#14100C]'
                        : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE]'
                    }`}
                  >
                    캐릭터·키보 일러스트
                  </button>
                </div>
                <span className="text-xs text-[#A89886]">
                  {uploadingMedia
                    ? '클라우드 공유 저장 중...'
                    : `등록 현황 · 캐릭터 ${CHARACTERS.filter((c) => Boolean(media.images[`char:${c.id}`])).length}/${CHARACTERS.length} · 키보 ${KIBOS.filter((k) => Boolean(media.images[`kibo:${k.code}`])).length}/${KIBOS.length} · 배너 ${media.banners.filter((b) => Boolean(b.url)).length}/5`}
                </span>
              </div>

              {mediaSubTab === 'banners' ? (
                <>
                  <div className="rounded-xl border-2 border-dashed border-[#F4C474]/40 bg-[#1F1A1D] p-4 text-center space-y-2.5">
                    <p className="text-xs font-bold text-[#FFE4AD]">
                      배너 1~5번은 기본적으로 깔끔하게 비워져 있습니다. 아주르 프로밀리아 공식 일러스트(배경01~05)를 올리면 메인 히어로와 핵심 도구 카드에 즉시 적용됩니다.
                    </p>
                    <div className="flex justify-center gap-2 flex-wrap">
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E5B969] hover:bg-[#F1CA7E] text-[#14100C] text-xs font-extrabold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        배너 일괄 업로드
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const files = e.target.files;
                            void handleBannerFiles(files).finally(() => {
                              e.target.value = '';
                            });
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={async () => {
                          for (let i = 0; i < 5; i++) {
                            await persistBannerAssetUrl(i, '', true);
                          }
                          onUpdateMediaLocal((prev) => ({
                            ...prev,
                            banners: DEFAULT_BANNERS.map((b) => ({ ...b })),
                          }));
                          onNotify('배너를 기본 상태로 초기화했습니다.', 'info');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#DF866C]/35 bg-[#311A16] text-xs font-bold text-[#F4A090] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        배너 초기화
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    {media.banners.map((b, i) => (
                      <div
                        key={b.id}
                        className="rounded-xl bg-[#181411] border border-[#DEBD8A]/16 p-3 flex flex-col gap-2"
                      >
                        <div className="h-20 rounded overflow-hidden bg-[#120F0C]">
                          <PortalArtwork
                            variant={(i > 0 ? i - 1 : 0) as 0 | 1 | 2 | 3}
                            customUrl={b.url}
                            alt={b.title}
                          />
                        </div>
                        <div className="text-xs font-extrabold text-[#F5EFE6] truncate">
                          {i + 1}. {b.title}
                        </div>
                        <input
                          key={`${b.key}-${b.url}`}
                          type="text"
                          aria-label={`${b.title} 이미지 주소`}
                          placeholder="URL / 구글 드라이브 링크"
                          defaultValue={b.url.startsWith('data:') ? '' : b.url}
                          onBlur={(e) => {
                            if (e.target.value !== (b.url.startsWith('data:') ? '' : b.url)) {
                              void persistBannerAssetUrl(i, e.target.value);
                            }
                          }}
                          className="h-8 px-2 rounded border border-[#DEBD8A]/20 bg-[#120F0C] text-[11px] text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                        />
                        <label className="text-center py-1.5 rounded bg-[#2A2014] hover:bg-[#E5B969] text-[#F5DC9C] hover:text-[#14100C] border border-[#E5B969]/30 text-xs font-bold cursor-pointer transition-colors">
                          파일 업로드
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              setUploadingMedia(true);
                              try {
                                await uploadBannerFile(i, f);
                              } finally {
                                setUploadingMedia(false);
                                e.target.value = '';
                              }
                            }}
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-xl border-2 border-dashed border-[#D98E45]/40 bg-[#1F1812] p-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-bold text-[#EFE3CE]">
                      파일명에 캐릭터 이름 또는 키보 번호(예: 도산소옥.png, 171.webp)가 포함되면 자동 매칭되어 실시간 저장됩니다.
                    </p>
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E5B969] hover:bg-[#F1CA7E] text-[#14100C] text-xs font-extrabold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      여러 이미지 일괄 매칭
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const files = e.target.files;
                          void handleIllustFiles(files).finally(() => {
                            e.target.value = '';
                          });
                        }}
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                      {(
                        [
                          ['CHARS', '캐릭터 24인'],
                          ['CORE_KIBOS', '핵심 키보'],
                          ['ALL_KIBOS', '전체 216종'],
                        ] as const
                      ).map(([s, lbl]) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setScope(s)}
                          className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                            scope === s
                              ? 'bg-[#E5B969] text-[#14100C]'
                              : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE]'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      aria-label="일러스트 대상 검색"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="이름 / 키 검색..."
                      className="h-9 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-xs text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredIllusts.map((x) => {
                      const cur = media.images[x.key] || '';
                      return (
                        <div
                          key={x.key}
                          className="rounded-xl bg-[#181411] border border-[#DEBD8A]/16 p-2.5 flex items-center gap-2.5"
                        >
                          <div
                            className={`rounded-md overflow-hidden border border-[#DEBD8A]/20 bg-[#120F0C] shrink-0 ${
                              x.type === 'kibo' ? 'w-12 aspect-[11/12]' : 'w-12 h-12'
                            }`}
                          >
                            <ArchivalPortrait
                              type={x.type}
                              item={x.item}
                              imageUrl={cur}
                              variant="thumb"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              <strong className="text-xs font-extrabold text-[#F5EFE6] truncate">
                                {x.item.name}
                              </strong>
                              <span className="font-mono text-[10px] text-[#9E8D7B]">{x.key}</span>
                            </div>
                            <input
                              key={`${x.key}-${cur}`}
                              type="text"
                              placeholder="URL / 구글 드라이브 링크"
                              defaultValue={cur.startsWith('data:') ? '' : cur}
                              onBlur={(e) => {
                                if (e.target.value !== (cur.startsWith('data:') ? '' : cur)) {
                                  void persistIllustAssetUrl(x.key, x.type, e.target.value);
                                }
                              }}
                              className="w-full h-7 px-2 rounded border border-[#DEBD8A]/20 bg-[#120F0C] text-[11px] text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                            />
                          </div>
                          <label className="px-2 py-1.5 rounded bg-[#2A2014] hover:bg-[#E5B969] text-[#F5DC9C] hover:text-[#14100C] border border-[#E5B969]/30 text-[11px] font-bold cursor-pointer shrink-0 transition-colors">
                            올리기
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                setUploadingMedia(true);
                                try {
                                  await uploadIllustFile(x.key, x.type, f);
                                } finally {
                                  setUploadingMedia(false);
                                  e.target.value = '';
                                }
                              }}
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 4: Supabase Free Stack, Google Sheet Sync & Netlify Deployment Guide */}
          {tab === 'sync' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#181411] border border-[#DEBD8A]/16 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#F5EFE6]">
                    <Database className="w-4 h-4 text-[#E5B969]" />
                    Supabase 무료 DB · Storage CDN 운영 구조
                  </div>
                  <a
                    href="https://supabase.com/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E5B969] text-[#14100C] text-xs font-extrabold"
                  >
                    Supabase 대시보드
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <ul className="list-disc list-inside space-y-1 text-xs text-[#C7B8A6] leading-relaxed">
                  <li>
                    <strong className="text-[#F5EFE6]">이미지 스토리지 분리:</strong> 배너·캐릭터·키보 이미지를 업로드하면
                    DB에 무거운 Base64를 넣지 않고{' '}
                    <span className="font-mono font-bold text-[#E5B969]">promilia-media</span> Storage 버킷에 WebP
                    파일로 저장한 뒤 경량 CDN 주소만 DB에 기록합니다.
                  </li>
                  <li>
                    <strong className="text-[#F5EFE6]">서버 측 보안(RLS):</strong> 모든 쓰기·삭제·업로드는 PostgreSQL Row
                    Level Security(<span className="font-mono text-[#F5DC9C]">is_promilia_admin()</span>)로 보호되어
                    인증된 관리자 외에는 변경할 수 없습니다.
                  </li>
                  <li>
                    <strong className="text-[#F5EFE6]">무료 한도:</strong> PostgreSQL DB 500MB + Storage 1GB + 월 5GB 대역폭이
                    무료 제공되며, 일일 읽기 횟수 제한으로 막히지 않습니다.
                  </li>
                </ul>
              </div>

              <div className="rounded-xl bg-[#181411] border border-[#DEBD8A]/16 p-5 space-y-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-extrabold text-[#F5EFE6]">
                    구글 시트 공유 연동 (A열: 캐릭터명·키보번호·key / B열: 이미지·구글 드라이브 링크)
                  </h3>
                  <p className="text-xs text-[#A89886] leading-relaxed">
                    <span className="text-[#F4C474] font-semibold">char:dosansook</span> 형식뿐 아니라 한글 이름(
                    <span className="text-[#F5EFE6]">도산소옥, 루비, 치요</span>)과 키보 번호(<span className="text-[#F5EFE6]">171</span>), 일반 구글 시트 링크도 자동 변환하여 Supabase DB에 즉시 일괄 저장합니다.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      aria-label="구글 시트 CSV 주소"
                      value={sheetUrl}
                      onChange={(e) => setSheetUrl(e.target.value)}
                      placeholder="구글 시트 [웹에 게시 → CSV] 또는 공유 주소 붙여넣기"
                      className="flex-1 min-w-[240px] h-10 px-3 rounded-lg border border-[#DEBD8A]/20 bg-[#120F0C] text-sm text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                    />
                    <button
                      type="button"
                      disabled={syncingSheet}
                      onClick={handleSheetSync}
                      className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg bg-[#D98E45] hover:bg-[#E5B969] text-[#14100C] text-xs font-extrabold cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingSheet ? 'animate-spin' : ''}`} />
                      시트 동기화 및 DB 일괄 저장
                    </button>
                  </div>
                  {sheetSyncReport && (
                    <div
                      className={`rounded-lg px-3.5 py-2.5 text-xs space-y-1 border ${
                        sheetSyncReport.ok
                          ? 'bg-[#192820] border-[#8AD1A8]/35 text-[#D8F3E2]'
                          : 'bg-[#2C1818] border-[#F07A70]/40 text-[#FCD4D0]'
                      }`}
                    >
                      <div className="font-extrabold">{sheetSyncReport.message}</div>
                      {sheetSyncReport.detail && (
                        <div className="opacity-90 leading-relaxed">{sheetSyncReport.detail}</div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[#DEBD8A]/14 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E5B969] text-[#14100C] text-xs font-extrabold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      설정·미디어 JSON 백업
                    </button>
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2A2014] hover:bg-[#E5B969] text-[#F5DC9C] hover:text-[#14100C] border border-[#E5B969]/30 text-xs font-bold cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      백업 JSON 복원
                      <input
                        type="file"
                        accept="application/json"
                        className="hidden"
                        onChange={(e) => handleImportJson(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#181411] border border-[#DEBD8A]/16 p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#F5EFE6]">
                  <Globe className="w-4 h-4 text-[#E5B969]" />
                  GitHub + Netlify + Supabase 배포 체크리스트
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#C7B8A6] leading-relaxed">
                  <li>
                    Supabase SQL Editor에서 프로젝트 내{' '}
                    <span className="font-mono font-bold text-[#E5B969]">supabase/schema.sql</span>{' '}
                    전체 실행(테이블·RLS·스토리지 버킷 자동 생성).
                  </li>
                  <li>
                    Supabase <strong className="text-[#F7F1E8]">Authentication → Users → Add user</strong>에서 관리자 이메일(
                    <span className="font-mono text-[#F5DC9C]">{BOOTSTRAPPED_ADMIN_EMAIL}</span>)과 비밀번호 등록
                    (Auto Confirm User 체크).
                  </li>
                  <li>
                    GitHub 저장소를 Netlify에 연결하고{' '}
                    <strong className="text-[#F7F1E8]">Site configuration → Environment variables</strong>에{' '}
                    <span className="font-mono font-bold text-[#E5B969]">VITE_SUPABASE_URL</span>과{' '}
                    <span className="font-mono font-bold text-[#E5B969]">
                      VITE_SUPABASE_ANON_KEY
                    </span>
                    만 입력한 뒤 배포하면 완료됩니다.
                  </li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
