import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, Copy, Lock, Mail, Menu, X } from 'lucide-react';
import { AdminStudioModal, type AdminStudioTab } from './components/AdminStudioModal';
import { CharactersView } from './components/CharactersView';
import { CommandSearchModal } from './components/CommandSearchModal';
import { EvaluatorView } from './components/EvaluatorView';
import { HomeView } from './components/HomeView';
import { KiboDexView } from './components/KiboDexView';
import { NewsView } from './components/NewsView';
import { CharPickerModal, KiboPickerModal } from './components/PickerModals';
import { FireflyField, StarCompassMark } from './components/PromiliaArtwork';
import { SolverView } from './components/SolverView';
import { DEFAULT_OWNED, getChar, isMainRole } from './data/characters';
import { getKibo } from './data/kibos';
import {
  CURATED_NEWS_POSTS,
  DEFAULT_SITE_CONTENT,
  noticeTabToView,
  pathToView,
  sortNewsPosts,
  viewToPath,
} from './data/newsSeed';
import {
  MEDIA_CACHE_TTL_MS,
  NEWS_CACHE_TTL_MS,
  SITE_CACHE_TTL_MS,
  clearSyncMeta,
  getSyncMeta,
  isCacheFresh,
  loadCachedNewsPosts,
  loadCachedSiteContent,
  saveCachedNewsPosts,
  saveCachedSiteContent,
  updateSyncMeta,
} from './lib/cacheStore';
import {
  type AdminUser,
  checkIsVerifiedAdmin,
  fetchMediaAssetsOnce,
  fetchNewsPostsOnce,
  fetchSiteContentOnce,
  getInitialAdminUser,
  isSupabaseConfigured,
  subscribeToAdminAuth,
} from './lib/supabase';
import type {
  AppView,
  EvalSlot,
  KiboGeneBuild,
  MediaStore,
  NewsPost,
  SiteContent,
  ToastItem,
} from './types/promilia';
import { STATIC_MEDIA_FILES } from 'virtual:promilia-static-media';
import {
  DEFAULT_BANNERS,
  buildBestSlotsForCharacter,
  buildStaticMediaFromPaths,
  getDynamicDuos,
  normalizeGoogleSheetCsvUrl,
  parseGoogleSheetCsv,
} from './utils/partyEngine';

const STATIC_MEDIA = buildStaticMediaFromPaths(STATIC_MEDIA_FILES);

const LS_STATE = 'promilia_archive_react_state_v1';
const LS_MEDIA = 'promilia_archive_react_media_v1';

interface PersistedState {
  view: AppView;
  autoBestOnSlot1: boolean;
  evalSlots: [EvalSlot, EvalSlot, EvalSlot];
  kiboBuilds: Record<string, KiboGeneBuild>;
  ownedChars: string[];
  solverCount: number;
  solverPins: (string | null)[];
}

const INITIAL_STATE: PersistedState = {
  view: 'home',
  autoBestOnSlot1: true,
  evalSlots: [
    { charId: 'dosansook', kiboNo: '171', shiny: '비범' },
    { charId: 'maple', kiboNo: '062', shiny: '영리한 두뇌' },
    { charId: 'metsa', kiboNo: '073', shiny: '조바심' },
  ],
  kiboBuilds: {},
  ownedChars: [...DEFAULT_OWNED],
  solverCount: 3,
  solverPins: [null, null, null, null, null],
};

function loadInitialState(): PersistedState {
  const urlView =
    typeof window !== 'undefined' ? pathToView(window.location.pathname) : null;
  try {
    const raw = window.localStorage.getItem(LS_STATE);
    if (!raw) return { ...INITIAL_STATE, view: urlView || INITIAL_STATE.view };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validOwned = Array.isArray(parsed.ownedChars)
      ? parsed.ownedChars.filter((id) => Boolean(getChar(id)))
      : [...DEFAULT_OWNED];
    const validSlots =
      Array.isArray(parsed.evalSlots) && parsed.evalSlots.length === 3
        ? (parsed.evalSlots.map((s) => ({
            charId: s?.charId && getChar(s.charId) ? s.charId : null,
            kiboNo: s?.kiboNo && getKibo(s.kiboNo) ? getKibo(s.kiboNo)!.code : null,
            shiny: s?.shiny || '없음',
          })) as [EvalSlot, EvalSlot, EvalSlot])
        : INITIAL_STATE.evalSlots;
    return {
      view: urlView || parsed.view || 'home',
      autoBestOnSlot1:
        typeof parsed.autoBestOnSlot1 === 'boolean' ? parsed.autoBestOnSlot1 : true,
      evalSlots: validSlots,
      kiboBuilds: parsed.kiboBuilds || {},
      ownedChars: validOwned,
      solverCount:
        typeof parsed.solverCount === 'number' && parsed.solverCount >= 1 && parsed.solverCount <= 5
          ? parsed.solverCount
          : 3,
      solverPins:
        Array.isArray(parsed.solverPins) && parsed.solverPins.length >= 5
          ? parsed.solverPins.slice(0, 5)
          : [null, null, null, null, null],
    };
  } catch {
    return { ...INITIAL_STATE, view: urlView || INITIAL_STATE.view };
  }
}

function loadInitialMedia(): MediaStore {
  const base: MediaStore = {
    banners: DEFAULT_BANNERS.map((b, i) => ({
      ...b,
      url: STATIC_MEDIA.banners[i] || b.url,
    })),
    images: { ...STATIC_MEDIA.images },
    googleSheetCsvUrl: '',
  };
  try {
    const raw = window.localStorage.getItem(LS_MEDIA);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<MediaStore>;
    if (Array.isArray(parsed.banners) && parsed.banners.length === 5) {
      base.banners = base.banners.map((b, i) => ({
        ...b,
        url: parsed.banners?.[i]?.url || b.url,
      }));
    }
    if (parsed.images && typeof parsed.images === 'object') {
      const mergedImages: Record<string, string> = { ...STATIC_MEDIA.images };
      for (const [k, v] of Object.entries(parsed.images)) {
        if (typeof v === 'string' && v.trim()) {
          mergedImages[k] = v;
        }
      }
      base.images = mergedImages;
    }
    if (typeof parsed.googleSheetCsvUrl === 'string') {
      base.googleSheetCsvUrl = parsed.googleSheetCsvUrl;
    }
    return base;
  } catch {
    return base;
  }
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: '아카이브 홈' },
  { id: 'news', label: '최근 소식' },
  { id: 'evaluator', label: '파티 측정기' },
  { id: 'chars', label: '티어표 · 캐릭터' },
  { id: 'dex', label: '키보 도감' },
  { id: 'solver', label: '자동 편성' },
];

export default function App() {
  const [appState, setAppState] = useState<PersistedState>(loadInitialState);
  const [media, setMedia] = useState<MediaStore>(loadInitialMedia);
  const [siteContent, setSiteContent] = useState<SiteContent>(() =>
    loadCachedSiteContent(DEFAULT_SITE_CONTENT)
  );
  const [cloudNewsPosts, setCloudNewsPosts] = useState<NewsPost[]>(() => loadCachedNewsPosts());
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [selectedKiboCode, setSelectedKiboCode] = useState<string | null>(null);
  const [charPickerSlot, setCharPickerSlot] = useState<number | null>(null);
  const [kiboPickerSlot, setKiboPickerSlot] = useState<number | null>(null);

  // Supabase Auth, Admin & Cached Cloud Sync State
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [adminChecked, setAdminChecked] = useState(!isSupabaseConfigured);
  const [authUser, setAuthUser] = useState<AdminUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cloudSyncTick, setCloudSyncTick] = useState(0);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminStudioTab>('site');
  const [adminEditNewsId, setAdminEditNewsId] = useState<string | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // 2026 Global Archive Command Palette Shortcut (Cmd/Ctrl+K or '/')
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen((v) => !v);
        return;
      }
      if (e.key === '/' && !globalSearchOpen && !adminOpen) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          e.preventDefault();
          setGlobalSearchOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [globalSearchOpen, adminOpen]);

  const notify = useCallback(
    (message: string, type: 'info' | 'success' | 'error' | 'warn' = 'info') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  // Subscribe to Supabase Auth session & server-verified RLS Admin check
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    const verifyUser = (user: AdminUser | null) => {
      if (!active) return;
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        setIsAdmin(false);
        setAdminChecked(true);
        return;
      }
      setAdminChecked(false);
      void checkIsVerifiedAdmin(user).then((ok) => {
        if (!active) return;
        setIsAdmin(ok);
        setAdminChecked(true);
      });
    };

    void getInitialAdminUser().then(verifyUser);
    const unsub = subscribeToAdminAuth(verifyUser);
    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Cached Supabase PostgreSQL + Storage CDN Sync
  useEffect(() => {
    if (!isSupabaseConfigured || !authReady || !adminChecked) return;
    let cancelled = false;

    const runCloudSync = async () => {
      const now = Date.now();
      const meta = getSyncMeta();
      const forceRefresh = cloudSyncTick > 0;

      // 1. Site Content (5-min TTL)
      if (forceRefresh || !isCacheFresh(meta.siteFetchedAt, SITE_CACHE_TTL_MS, now)) {
        const res = await fetchSiteContentOnce();
        if (cancelled) return;
        if (res.status === 'ok') {
          setSiteContent((prev) => {
            const merged = { ...prev, ...res.data };
            saveCachedSiteContent(merged);
            return merged;
          });
          updateSyncMeta({ siteFetchedAt: Date.now() });
        } else if (res.status === 'empty') {
          updateSyncMeta({ siteFetchedAt: Date.now() });
        }
      }

      // 2. News Posts (5-min TTL, or always fresh for admin drafts)
      if (forceRefresh || isAdmin || !isCacheFresh(meta.newsFetchedAt, NEWS_CACHE_TTL_MS, now)) {
        const res = await fetchNewsPostsOnce(isAdmin);
        if (cancelled) return;
        if (res.status === 'ok') {
          setCloudNewsPosts(res.data);
          saveCachedNewsPosts(res.data);
          updateSyncMeta({ newsFetchedAt: Date.now() });
        }
      }

      // 3. Shared Media Asset CDN URLs (2-min TTL; always fresh for admin)
      const hasCachedImages =
        Object.keys(media.images).length > 0 || media.banners.some((b) => Boolean(b.url));
      const mediaFresh = hasCachedImages && isCacheFresh(meta.mediaFetchedAt, MEDIA_CACHE_TTL_MS, now);
      if (forceRefresh || isAdmin || !mediaFresh) {
        const res = await fetchMediaAssetsOnce();
        if (cancelled) return;
        if (res.status === 'ok') {
          const { bannerMap, imageMap } = res.data;
          setMedia((prev) => ({
            ...prev,
            banners: prev.banners.map((b) =>
              bannerMap[b.key] !== undefined ? { ...b, url: bannerMap[b.key] } : b
            ),
            images: { ...prev.images, ...imageMap },
          }));
          updateSyncMeta({ mediaFetchedAt: Date.now() });
        } else if (res.status === 'empty') {
          updateSyncMeta({ mediaFetchedAt: Date.now() });
        }
      }
    };

    void runCloudSync();
    return () => {
      cancelled = true;
    };
    // Intentionally omit `media` so local media edits never trigger a full cloud re-read
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, adminChecked, isAdmin, cloudSyncTick]);

  const handleForceCloudRefresh = useCallback(() => {
    clearSyncMeta();
    setCloudSyncTick((n) => n + 1);
    notify('Supabase 최신 데이터 동기화를 요청했습니다.', 'info');
  }, [notify]);

  const handleSiteContentSaved = useCallback((next: SiteContent) => {
    setSiteContent(next);
    saveCachedSiteContent(next);
    updateSyncMeta({ siteFetchedAt: Date.now() });
  }, []);

  const handleNewsPostSaved = useCallback((saved: NewsPost) => {
    setCloudNewsPosts((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      const next = idx >= 0 ? prev.map((p, i) => (i === idx ? saved : p)) : [saved, ...prev];
      saveCachedNewsPosts(next);
      return next;
    });
    updateSyncMeta({ newsFetchedAt: Date.now() });
  }, []);

  const handleNewsPostDeleted = useCallback((postId: string) => {
    setCloudNewsPosts((prev) => {
      const next = prev.filter((p) => p.id !== postId);
      saveCachedNewsPosts(next);
      return next;
    });
    updateSyncMeta({ newsFetchedAt: Date.now() });
  }, []);

  // Merge cloud news posts with curated baseline so visitors always see verified updates immediately
  const cloudNewsIds = useMemo(() => new Set(cloudNewsPosts.map((p) => p.id)), [cloudNewsPosts]);
  const allNewsPosts = useMemo(() => {
    const map = new Map<string, NewsPost>();
    for (const seed of CURATED_NEWS_POSTS) {
      map.set(seed.id, seed);
    }
    for (const cloud of cloudNewsPosts) {
      map.set(cloud.id, cloud);
    }
    return sortNewsPosts(Array.from(map.values()));
  }, [cloudNewsPosts]);

  const publishedNewsPosts = useMemo(
    () => allNewsPosts.filter((p) => p.published),
    [allNewsPosts]
  );

  // Persist user's local evaluator/solver preferences
  useEffect(() => {
    try {
      window.localStorage.setItem(LS_STATE, JSON.stringify(appState));
    } catch {
      // Ignore storage quota errors
    }
  }, [appState]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LS_MEDIA, JSON.stringify(media));
    } catch {
      // Ignore storage quota errors
    }
  }, [media]);

  // Auto-sync shared Google Sheet CSV if configured in SiteContent or local MediaStore
  const activeSheetUrl = siteContent.sheetCsvUrl?.trim() || media.googleSheetCsvUrl?.trim() || '';
  useEffect(() => {
    if (!activeSheetUrl) return;
    let cancelled = false;
    const { primaryUrl, fallbackUrl } = normalizeGoogleSheetCsvUrl(activeSheetUrl);

    const loadCsv = async () => {
      const urls = fallbackUrl ? [primaryUrl, fallbackUrl] : [primaryUrl];
      for (const candidateUrl of urls) {
        try {
          const res = await fetch(candidateUrl, { cache: 'no-store' });
          if (!res.ok) continue;
          const text = await res.text();
          if (cancelled) return;
          const parsed = parseGoogleSheetCsv(text);
          if (!parsed.isHtml && parsed.count > 0) {
            setMedia((prev) => ({
              ...prev,
              banners: prev.banners.map((b, i) =>
                parsed.banners[i] ? { ...b, url: parsed.banners[i] } : b
              ),
              images: { ...prev.images, ...parsed.images },
            }));
            return;
          }
        } catch {
          // Try next fallback URL
        }
      }
    };

    void loadCsv();
    return () => {
      cancelled = true;
    };
  }, [activeSheetUrl]);

  // Browser back/forward navigation sync for Netlify SPA routes
  useEffect(() => {
    const onPopState = () => {
      const next = pathToView(window.location.pathname);
      if (next) {
        setAppState((prev) => ({ ...prev, view: next }));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamic SEO title, description, OpenGraph, Twitter, and canonical URL per route
  useEffect(() => {
    const seoByView: Record<AppView, { title: string; description: string }> = {
      home: {
        title: 'PROMILIA ARCHIVE — 아주르 프로밀리아(아주프로) 아카이브 · 티어표 · 키보 도감',
        description:
          '아주르 프로밀리아(아주프로 · Azur Promilia) 아카이브. 프로밀리아 최신 티어표, 파티 조합 측정기, 24인 캐릭터 도감, 216종 키보 도감·인자 세팅과 패치·유출 소식을 확인하세요.',
      },
      news: {
        title: '아주르 프로밀리아(아주프로) 최근 소식 · 패치 · 유출 & 유튜브 이슈 | PROMILIA ARCHIVE',
        description:
          '아주르 프로밀리아(Azur Promilia) 공식 패치노트, 1.1 유출 동향, 픽업 일정, 밸런스 논란 및 유튜브 주요 공략 이슈를 최신순으로 정리합니다.',
      },
      evaluator: {
        title: '아주르 프로밀리아(아주프로) 파티 조합 측정기 · 시너지 계산 | PROMILIA ARCHIVE',
        description:
          '아주르 프로밀리아(Azur Promilia) 3인 파티 조합, 메인딜러·서포터 역할별 최적 슬롯, 키보 각인 연계 및 반짝 인자(영리한 두뇌) 시너지를 실시간 측정합니다.',
      },
      chars: {
        title: '아주르 프로밀리아 캐릭터 티어표 · 24인 도감 (Azur Promilia Tier List) | PROMILIA ARCHIVE',
        description:
          '아주르 프로밀리아(아주프로) 24인 캐릭터 0티어~2.5티어 실전 메타 티어표와 공식 스킬 연계, 추천 키보 및 파티 조합을 한눈에 비교하세요.',
      },
      dex: {
        title: '아주르 프로밀리아 216종 키보 도감 · 인자 세팅 (Promilia Kibo Dex) | PROMILIA ARCHIVE',
        description:
          '아주르 프로밀리아(Azur Promilia) No.001~200A 216종 키보 도감, Lv.70/100 SSS 스탯, 속성·각인 및 선천·반짝·후천 인자작 조합을 설계하세요.',
      },
      solver: {
        title: '아주르 프로밀리아 1~5파티 자동 편성 | PROMILIA ARCHIVE',
        description:
          '내가 보유한 아주르 프로밀리아(아주프로) 캐릭터만으로 중복 없이 1~5개 실전 엔드 콘텐츠 파티를 자동 조합하고 메인딜러를 고정할 수 있습니다.',
      },
    };
    const meta = seoByView[appState.view];
    document.title = meta.title;
    try {
      const canonicalUrl = window.location.origin + viewToPath(appState.view);
      let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalUrl;

      const setMetaTag = (attr: 'name' | 'property', key: string, value: string) => {
        let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
        if (!el) {
          el = document.createElement('meta');
          el.setAttribute(attr, key);
          document.head.appendChild(el);
        }
        el.content = value;
      };

      setMetaTag('name', 'description', meta.description);
      setMetaTag('property', 'og:url', canonicalUrl);
      setMetaTag('property', 'og:title', meta.title);
      setMetaTag('property', 'og:description', meta.description);
      setMetaTag('name', 'twitter:title', meta.title);
      setMetaTag('name', 'twitter:description', meta.description);
    } catch {
      // Ignore DOM head restrictions
    }
  }, [appState.view]);

  // Ctrl+Shift+A shortcut for Admin Studio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminInitialTab('site');
        setAdminEditNewsId(null);
        setAdminOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((view: AppView) => {
    setAppState((prev) => ({ ...prev, view }));
    setMobileMenuOpen(false);
    if (view !== 'news') setSelectedNewsId(null);
    try {
      const targetPath = viewToPath(view);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    } catch {
      // Ignore history errors in restricted iframe contexts
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const applyBestForCharacter = useCallback(
    (charId: string, switchToEvaluator = false) => {
      const built = buildBestSlotsForCharacter(charId);
      const targetChar = getChar(charId);
      if (!built || !targetChar) return;
      const c1 = getChar(built.slots[0].charId);
      const c2 = getChar(built.slots[1].charId);
      const c3 = getChar(built.slots[2].charId);
      setAppState((prev) => ({
        ...prev,
        view: switchToEvaluator ? 'evaluator' : prev.view,
        evalSlots: built.slots,
      }));
      if (switchToEvaluator) {
        try {
          window.history.pushState({}, '', viewToPath('evaluator'));
        } catch {
          // Ignore
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      if (isMainRole(targetChar)) {
        notify(
          `${targetChar.name}(메인딜) 1슬롯 기준 세팅 완료: ${c2?.name || ''} + ${c3?.name || ''} 적용`,
          'success'
        );
      } else {
        const slotNum = built.placedSlotIdx + 1;
        const otherPartner = built.placedSlotIdx === 1 ? c3 : c2;
        notify(
          `${targetChar.name}(${targetChar.role})을(를) ${slotNum}슬롯에 배치하고 1슬롯 [${c1?.name || ''}] + ${otherPartner?.name || ''} 최적 조합을 적용했습니다.`,
          'success'
        );
      }
    },
    [notify]
  );

  const assignCharToSlot = useCallback(
    (slotIdx: number, charId: string) => {
      if (slotIdx === 0 && appState.autoBestOnSlot1) {
        applyBestForCharacter(charId, false);
        return;
      }
      setAppState((prev) => {
        const next = prev.evalSlots.map((s) => ({ ...s })) as [EvalSlot, EvalSlot, EvalSlot];
        const existingIdx = next.findIndex((s, i) => i !== slotIdx && s.charId === charId);
        if (existingIdx !== -1) {
          const tmp = next[slotIdx];
          next[slotIdx] = next[existingIdx];
          next[existingIdx] = tmp;
          notify(`슬롯 ${existingIdx + 1} ↔ 슬롯 ${slotIdx + 1} 캐릭터를 맞교환했습니다.`);
        } else {
          const c = getChar(charId);
          next[slotIdx].charId = charId;
          if (c?.bestKibos[0]) next[slotIdx].kiboNo = c.bestKibos[0];
          if (slotIdx === 0) {
            next[0].shiny = next[0].kiboNo === '156' ? '만능' : '비범';
          }
        }
        return { ...prev, evalSlots: next };
      });
    },
    [appState.autoBestOnSlot1, applyBestForCharacter, notify]
  );

  const contactEmail = siteContent.footerContactEmail || 'peron96@naver.com';

  const handleCopyEmail = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(contactEmail)
        .then(() => notify(`문의 이메일(${contactEmail})을 복사했습니다.`, 'success'))
        .catch(() => notify(`문의 이메일: ${contactEmail}`, 'info'));
    } else {
      notify(`문의 이메일: ${contactEmail}`, 'info');
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Subtle Site-Wide Warm Starlight Fireflies */}
      <FireflyField variant="ambient" />

      {/* Strict 3-Zone 2026 Warm Velvet-Charcoal Subculture Top Bar */}
      <header className="sticky top-0 z-40 bg-[#141112]/88 backdrop-blur-md border-b border-[#F4D6B2]/13 shadow-[0_10px_28px_-16px_rgba(0,0,0,0.85)]">
        <div className="rpg-gold-rule w-full" />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Single-line Modern Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-2.5 text-[#FAF4EE] whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <StarCompassMark className="w-6 h-6 transition-transform duration-300 group-hover:rotate-45" />
            <span className="font-celestial text-[14.5px] font-extrabold tracking-[0.12em] text-[#FAF4EE]">
              PROMILIA <span className="text-[#F4C474]">ARCHIVE</span>
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav aria-label="주요 메뉴" className="hidden lg:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const active = appState.view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigate(item.id)}
                  className={`relative py-5 text-[13.5px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#F4C474]' : 'text-[#CFC0B6] hover:text-[#FAF4EE]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-gradient-to-r from-[#F4C474] to-[#F2917D] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate(appState.view === 'evaluator' ? 'solver' : 'evaluator')}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-xl bg-gradient-to-r from-[#F4C474] to-[#F2A679] hover:from-[#FFD388] hover:to-[#F7B58C] text-[#171213] text-xs font-extrabold tracking-tight transition-all shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              {appState.view === 'evaluator' ? '1~5파티 편성' : '파티 측정하기'}
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-[#F4C474] hover:bg-white/8 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="모바일 메뉴"
            className="lg:hidden border-t border-[#F4D6B2]/13 bg-[#1A1517] px-4 py-3 grid grid-cols-2 gap-1.5"
          >
            {NAV_ITEMS.map((item) => {
              const active = appState.view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`px-3 py-2.5 rounded-xl text-left text-sm font-bold cursor-pointer ${
                    active
                      ? 'bg-[#F4C474]/16 text-[#F4C474] border border-[#F4C474]/38'
                      : 'text-[#D6C8BE] hover:bg-white/6'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content — Full-Bleed Architectural Flow for Home, Editorial Container for Workbenches */}
      {appState.view === 'home' ? (
        <main key="home" className="relative z-10 flex-1 w-full animate-view-enter">
          <HomeView
            media={media}
            siteContent={siteContent}
            latestNews={publishedNewsPosts}
            onNavigate={navigate}
            onOpenNewsPost={(postId) => {
              setSelectedNewsId(postId);
              navigate('news');
            }}
            onQuickStartMeta={(charId) => applyBestForCharacter(charId, true)}
            onOpenGlobalSearch={() => setGlobalSearchOpen(true)}
          />
        </main>
      ) : (
        <main key={appState.view} className="relative z-10 flex-1 w-full animate-view-enter">
          {/* Sleek Slim Warm Subculture Notice Ribbon for Inner Views */}
          {siteContent.noticeEnabled && siteContent.noticeText && (
            <div className="border-b border-[#F4D6B2]/12 bg-[#1A1517]/88">
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => navigate(noticeTabToView(siteContent.noticeLinkTab))}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Bell className="w-3.5 h-3.5 text-[#F4C474] shrink-0" />
                    <span className="font-mono text-[11px] font-extrabold text-[#F4C474] whitespace-nowrap shrink-0">
                      {siteContent.noticeTag}
                    </span>
                    <span className="text-[#56484E] shrink-0" aria-hidden="true">
                      |
                    </span>
                    <span className="text-xs font-semibold text-[#EFE3DA] group-hover:text-white truncate">
                      {siteContent.noticeText}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-[#F4C474] whitespace-nowrap shrink-0">
                    확인 →
                  </span>
                </button>
              </div>
            </div>
          )}

          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-6">
            {appState.view === 'news' && (
              <NewsView
            posts={allNewsPosts}
            isAdmin={isAdmin}
            selectedPostId={selectedNewsId}
            onSelectPost={setSelectedNewsId}
            onOpenAdminNews={(editId) => {
              setAdminInitialTab('news');
              setAdminEditNewsId(editId || null);
              setAdminOpen(true);
            }}
            onQuickSimulateChar={(cid) => applyBestForCharacter(cid, true)}
          />
        )}

        {appState.view === 'evaluator' && (
          <EvaluatorView
            slots={appState.evalSlots}
            autoBestOnSlot1={appState.autoBestOnSlot1}
            media={media}
            onToggleAutoBest={() =>
              setAppState((prev) => ({ ...prev, autoBestOnSlot1: !prev.autoBestOnSlot1 }))
            }
            onApplyBestForCurrent={() => {
              const mainId = appState.evalSlots[0].charId;
              if (!mainId) {
                notify('먼저 1슬롯에 메인 딜러를 배치해 주세요.', 'warn');
                return;
              }
              applyBestForCharacter(mainId, false);
            }}
            onClearSlots={() =>
              setAppState((prev) => ({
                ...prev,
                evalSlots: [
                  { charId: null, kiboNo: null, shiny: '없음' },
                  { charId: null, kiboNo: null, shiny: '없음' },
                  { charId: null, kiboNo: null, shiny: '없음' },
                ],
              }))
            }
            onQuickMainSelect={(cid) => assignCharToSlot(0, cid)}
            onOpenCharPicker={(slotIdx) => setCharPickerSlot(slotIdx)}
            onOpenKiboPicker={(slotIdx) => setKiboPickerSlot(slotIdx)}
            onChangeShiny={(slotIdx, shiny) =>
              setAppState((prev) => {
                const next = prev.evalSlots.map((s, i) =>
                  i === slotIdx ? { ...s, shiny } : s
                ) as [EvalSlot, EvalSlot, EvalSlot];
                return { ...prev, evalSlots: next };
              })
            }
            onFixCleverDup={() => {
              setAppState((prev) => {
                let kept = false;
                const next = prev.evalSlots.map((s, i) => {
                  if (i === 0 && s.shiny === '영리한 두뇌') {
                    return { ...s, shiny: s.kiboNo === '156' ? '만능' : '비범' };
                  }
                  if (s.shiny === '영리한 두뇌') {
                    if (!kept) {
                      kept = true;
                      return s;
                    }
                    return { ...s, shiny: '조바심' };
                  }
                  return s;
                }) as [EvalSlot, EvalSlot, EvalSlot];
                return { ...prev, evalSlots: next };
              });
              notify('중복된 영리한 두뇌 반짝 인자를 자동 교정했습니다.', 'success');
            }}
            onApplyDuo={(duoIdx) => {
              const mainChar = getChar(appState.evalSlots[0].charId);
              const duo = getDynamicDuos(mainChar)[duoIdx];
              if (!mainChar || !duo) return;
              setAppState((prev) => ({
                ...prev,
                evalSlots: [
                  { charId: mainChar.id, kiboNo: duo.kibos[0], shiny: duo.shinys[0] },
                  { charId: duo.s2, kiboNo: duo.kibos[1], shiny: duo.shinys[1] },
                  { charId: duo.s3, kiboNo: duo.kibos[2], shiny: duo.shinys[2] },
                ],
              }));
              notify(`${mainChar.name} 추천 조합(${duo.tier}) 및 키보를 적용했습니다.`, 'success');
            }}
            onPlaceSupport={(slotIdx, charId) => assignCharToSlot(slotIdx, charId)}
            onEquipKibo={(slotIdx, kiboCode) => {
              setAppState((prev) => {
                const next = prev.evalSlots.map((s, i) =>
                  i === slotIdx ? { ...s, kiboNo: kiboCode } : s
                ) as [EvalSlot, EvalSlot, EvalSlot];
                return { ...prev, evalSlots: next };
              });
              notify(`슬롯 ${slotIdx + 1}에 No.${kiboCode} 키보를 장착했습니다.`, 'success');
            }}
            onOpenKiboDetail={(kiboCode) => {
              setSelectedKiboCode(kiboCode);
              navigate('dex');
            }}
          />
        )}

        {appState.view === 'chars' && (
          <CharactersView
            media={media}
            onApplyMainDealer={(charId) => applyBestForCharacter(charId, true)}
          />
        )}

        {appState.view === 'dex' && (
          <KiboDexView
            selectedNo={selectedKiboCode}
            kiboBuilds={appState.kiboBuilds}
            media={media}
            onSelectKibo={setSelectedKiboCode}
            onUpdateBuild={(code, build) =>
              setAppState((prev) => ({
                ...prev,
                kiboBuilds: { ...prev.kiboBuilds, [code]: build },
              }))
            }
            onEquipToEvaluator={(slotIdx, kiboCode, shiny) => {
              const kb = getKibo(kiboCode);
              setAppState((prev) => {
                const next = prev.evalSlots.map((s, i) =>
                  i === slotIdx ? { ...s, kiboNo: kiboCode, shiny } : s
                ) as [EvalSlot, EvalSlot, EvalSlot];
                return { ...prev, view: 'evaluator', evalSlots: next };
              });
              notify(
                `슬롯 ${slotIdx + 1}에 No.${kiboCode} ${kb?.name || ''} [${shiny}]을(를) 장착했습니다.`,
                'success'
              );
            }}
            onNotify={notify}
          />
        )}

        {appState.view === 'solver' && (
          <SolverView
            ownedChars={appState.ownedChars}
            solverCount={appState.solverCount}
            solverPins={appState.solverPins}
            media={media}
            onToggleOwned={(cid) =>
              setAppState((prev) => {
                const exists = prev.ownedChars.includes(cid);
                const nextOwned = exists
                  ? prev.ownedChars.filter((id) => id !== cid)
                  : [...prev.ownedChars, cid];
                return { ...prev, ownedChars: nextOwned };
              })
            }
            onSetOwnedPreset={(ids) =>
              setAppState((prev) => ({ ...prev, ownedChars: ids }))
            }
            onSetSolverCount={(n) =>
              setAppState((prev) => ({ ...prev, solverCount: n }))
            }
            onSetPin={(partyIdx, charId) =>
              setAppState((prev) => {
                const nextPins = [...prev.solverPins];
                nextPins[partyIdx] = charId;
                return { ...prev, solverPins: nextPins };
              })
            }
            onClearPins={() =>
              setAppState((prev) => ({
                ...prev,
                solverPins: [null, null, null, null, null],
              }))
            }
            onSendPartyToEvaluator={(slots, partyTitle) => {
              setAppState((prev) => ({
                ...prev,
                view: 'evaluator',
                evalSlots: slots.map((s) => ({ ...s })) as [EvalSlot, EvalSlot, EvalSlot],
              }));
              notify(`${partyTitle}를 측정기로 불러왔습니다.`, 'success');
            }}
            onNotify={notify}
          />
        )}
          </div>
        </main>
      )}

      {/* 2026 Warm Velvet-Charcoal Subculture Footer */}
      <footer className="relative z-10 bg-[#110E0F]/96 border-t border-[#F4D6B2]/13 py-8 mt-14 text-[#CFC0B6]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-5 text-xs">
          <div className="space-y-1.5">
            <div>
              <strong className="font-celestial text-[#FAF4EE] tracking-[0.12em]">
                PROMILIA <span className="text-[#F4C474]">ARCHIVE</span>
              </strong>
              <span className="ml-2 text-[#BAABA2]">
                — 아주르 프로밀리아(아주프로 · Azur Promilia) 비공식 팬 전략 아카이브 (공식 사이트가 아닙니다).
              </span>
            </div>
            <p className="text-[#A6978D]">
              프로밀리아 아카이브 · 24인 캐릭터 티어표 · 파티 조합 측정 · 216종 키보(Kibo) 도감 및 인자 세팅 · 최신 패치·이슈 정리
            </p>
            <p className="text-[#867870]">
              게임 관련 이미지·데이터의 저작권은 원 저작권자인 © Manjuu Co., Ltd. &amp; NEXON
              Korea Corp.에 있습니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex items-center gap-1.5 text-[#F4C474] hover:underline font-semibold"
            >
              <Mail className="w-3.5 h-3.5" />
              오기입 제보 · 문의: {contactEmail}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#201A1D] border border-[#F4D6B2]/20 hover:border-[#F4C474] text-[#F5ECE4] font-semibold cursor-pointer transition-colors"
            >
              <Copy className="w-3 h-3" />
              이메일 복사
            </button>
            <button
              type="button"
              onClick={() => {
                setAdminInitialTab('site');
                setAdminEditNewsId(null);
                setAdminOpen(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[#BAABA2] hover:text-[#F4C474] hover:bg-white/6 font-semibold cursor-pointer transition-colors"
            >
              <Lock className="w-3 h-3" />
              {isAdmin ? '관리자 스튜디오' : '관리자'}
            </button>
          </div>
        </div>
      </footer>

      {/* 2026 Global Quick Search Command Palette */}
      {globalSearchOpen && (
        <CommandSearchModal
          posts={publishedNewsPosts}
          onSelectChar={(cid) => applyBestForCharacter(cid, true)}
          onSelectKibo={(kcode) => {
            setSelectedKiboCode(kcode);
            navigate('dex');
          }}
          onSelectNews={(pid) => {
            setSelectedNewsId(pid);
            navigate('news');
          }}
          onClose={() => setGlobalSearchOpen(false)}
        />
      )}

      {/* Modals */}
      {charPickerSlot !== null && (
        <CharPickerModal
          slotIdx={charPickerSlot}
          evalSlots={appState.evalSlots}
          media={media}
          onSelect={(cid) => assignCharToSlot(charPickerSlot, cid)}
          onClose={() => setCharPickerSlot(null)}
        />
      )}

      {kiboPickerSlot !== null && (
        <KiboPickerModal
          slotIdx={kiboPickerSlot}
          evalSlots={appState.evalSlots}
          media={media}
          onSelect={(kno) => {
            const kb = getKibo(kno);
            setAppState((prev) => {
              const next = prev.evalSlots.map((s, i) =>
                i === kiboPickerSlot ? { ...s, kiboNo: kno } : s
              ) as [EvalSlot, EvalSlot, EvalSlot];
              return { ...prev, evalSlots: next };
            });
            if (kb) {
              notify(
                `슬롯 ${kiboPickerSlot + 1}에 No.${kb.code} ${kb.name}을(를) 장착했습니다.`,
                'success'
              );
            }
          }}
          onClose={() => setKiboPickerSlot(null)}
        />
      )}

      {adminOpen && (
        <AdminStudioModal
          initialTab={adminInitialTab}
          initialEditNewsId={adminEditNewsId}
          authUser={authUser}
          isAdmin={isAdmin}
          siteContent={siteContent}
          newsPosts={allNewsPosts}
          cloudNewsIds={cloudNewsIds}
          media={media}
          onUpdateMediaLocal={setMedia}
          onSiteContentSaved={handleSiteContentSaved}
          onNewsPostSaved={handleNewsPostSaved}
          onNewsPostDeleted={handleNewsPostDeleted}
          onForceCloudRefresh={handleForceCloudRefresh}
          onClose={() => setAdminOpen(false)}
          onNotify={notify}
        />
      )}

      {/* Warm Obsidian Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-2.5 rounded-lg shadow-xl border text-xs font-bold text-[#F5EFE6] ${
              t.type === 'success'
                ? 'bg-[#1A2B20] border-[#8CC49E]/40'
                : t.type === 'error'
                  ? 'bg-[#361815] border-[#DF866C]/45'
                  : t.type === 'warn'
                    ? 'bg-[#352412] border-[#E5B969]/45'
                    : 'bg-[#211B16] border-[#DEBD8A]/35'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
