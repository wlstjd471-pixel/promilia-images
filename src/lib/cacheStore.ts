import type { NewsPost, SiteContent } from '../types/promilia';

export const SITE_CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes
export const NEWS_CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes
export const MEDIA_CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes (keeps newly uploaded/synced portraits fresh)

export const LS_SYNC_META = 'promilia_supabase_sync_meta_v1';
export const LS_SITE_CACHE = 'promilia_supabase_site_cache_v1';
export const LS_NEWS_CACHE = 'promilia_supabase_news_cache_v1';

export interface SyncMeta {
  siteFetchedAt?: number;
  newsFetchedAt?: number;
  mediaFetchedAt?: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getSafeStorage(override?: StorageLike | null): StorageLike | null {
  if (override !== undefined) return override;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function isCacheFresh(
  fetchedAt: number | undefined,
  ttlMs: number,
  now = Date.now()
): boolean {
  if (!fetchedAt || !Number.isFinite(fetchedAt)) return false;
  return now - fetchedAt >= 0 && now - fetchedAt < ttlMs;
}

export function getSyncMeta(storageOverride?: StorageLike | null): SyncMeta {
  const st = getSafeStorage(storageOverride);
  if (!st) return {};
  try {
    const raw = st.getItem(LS_SYNC_META);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SyncMeta;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function updateSyncMeta(
  patch: Partial<SyncMeta>,
  storageOverride?: StorageLike | null
): SyncMeta {
  const next = { ...getSyncMeta(storageOverride), ...patch };
  const st = getSafeStorage(storageOverride);
  try {
    st?.setItem(LS_SYNC_META, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function clearSyncMeta(storageOverride?: StorageLike | null): void {
  const st = getSafeStorage(storageOverride);
  try {
    st?.removeItem(LS_SYNC_META);
  } catch {
    // Ignore
  }
}

export function loadCachedSiteContent(
  fallback: SiteContent,
  storageOverride?: StorageLike | null
): SiteContent {
  const st = getSafeStorage(storageOverride);
  if (!st) return fallback;
  try {
    const raw = st.getItem(LS_SITE_CACHE);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function saveCachedSiteContent(
  content: SiteContent,
  storageOverride?: StorageLike | null
): void {
  const st = getSafeStorage(storageOverride);
  try {
    st?.setItem(LS_SITE_CACHE, JSON.stringify(content));
  } catch {
    // Ignore
  }
}

export function loadCachedNewsPosts(storageOverride?: StorageLike | null): NewsPost[] {
  const st = getSafeStorage(storageOverride);
  if (!st) return [];
  try {
    const raw = st.getItem(LS_NEWS_CACHE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as NewsPost[]) : [];
  } catch {
    return [];
  }
}

export function saveCachedNewsPosts(
  posts: NewsPost[],
  storageOverride?: StorageLike | null
): void {
  const st = getSafeStorage(storageOverride);
  try {
    st?.setItem(LS_NEWS_CACHE, JSON.stringify(posts));
  } catch {
    // Ignore
  }
}
