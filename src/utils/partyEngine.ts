import {
  CHARACTERS,
  MAIN_DUOS,
  VERIFIED_SYNERGY_MATRIX,
  getChar,
  isMainRole,
} from '../data/characters';
import { GRADES, tierByLabel, tierByScore, tierToGroupKey } from '../data/elements';
import { KIBOS, getKibo } from '../data/kibos';
import type {
  AcqGeneGrade,
  AcquiredSlot,
  BannerSlot,
  Character,
  ElementAttr,
  EvalSlot,
  Kibo,
  KiboGeneBuild,
  KiboSlotRec,
  MainDuo,
  PartyEvaluation,
  SolverParty,
  SupportRankResult,
} from '../types/promilia';

export interface BestPartyBuildResult {
  slots: [EvalSlot, EvalSlot, EvalSlot];
  placedSlotIdx: 0 | 1 | 2;
  mainCharId: string;
  duoTier: string;
  note: string;
}

export const DEFAULT_BANNERS: BannerSlot[] = [
  { id: 1, key: 'banner:1', title: '상단 메인 히어로 배너', url: '' },
  { id: 2, key: 'banner:2', title: '하단 1 · 파티 조합 측정기', url: '' },
  { id: 3, key: 'banner:3', title: '하단 2 · 캐릭터 티어표 · 도감', url: '' },
  { id: 4, key: 'banner:4', title: '하단 3 · 216종 키보 도감 · 인자 세팅', url: '' },
  { id: 5, key: 'banner:5', title: '하단 4 · 1~5파티 자동 편성', url: '' },
];

export function extractGoogleDriveFileId(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const t = raw.trim().replace(/^["']+|["']+$/g, '');
  if (!t) return null;
  const regs = [
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{4,})/,
    /drive\.google\.com\/open\?[^#]*\bid=([a-zA-Z0-9_-]{4,})/,
    /drive\.google\.com\/uc\?[^#]*\bid=([a-zA-Z0-9_-]{4,})/,
    /drive\.google\.com\/thumbnail\?[^#]*\bid=([a-zA-Z0-9_-]{4,})/,
    /drive\.usercontent\.google\.com\/download\?[^#]*\bid=([a-zA-Z0-9_-]{4,})/,
    /drive\.usercontent\.google\.com\/[^?]*\?[^#]*\bid=([a-zA-Z0-9_-]{4,})/,
    /docs\.google\.com\/uc\?[^#]*\bid=([a-zA-Z0-9_-]{4,})/,
    /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]{4,})/,
  ];
  for (let i = 0; i < regs.length; i++) {
    const m = t.match(regs[i]);
    if (m) return m[1];
  }
  return null;
}

export function normalizeImageUrl(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  const t = raw.trim().replace(/^["']+|["']+$/g, '');
  if (!t) return '';
  if (t.startsWith('data:image/')) return t;
  const driveId = extractGoogleDriveFileId(t);
  if (driveId) return `https://lh3.googleusercontent.com/d/${driveId}`;
  return t;
}

/** Secondary Google Drive thumbnail endpoint used as automatic fallback when lh3 fails or throttles */
export function getGoogleDriveFallbackUrl(raw: string | null | undefined): string {
  const driveId = extractGoogleDriveFileId(raw);
  if (!driveId) return '';
  return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`;
}

/**
 * Converts standard Google Sheets share/edit URLs into direct CSV export URLs.
 * Already-published `pub?output=csv` or `export?format=csv` or `gviz/tq?tqx=out:csv` URLs are preserved.
 */
export function normalizeGoogleSheetCsvUrl(raw: string): {
  primaryUrl: string;
  fallbackUrl: string | null;
  wasConverted: boolean;
} {
  const t = String(raw ?? '').trim().replace(/^["']+|["']+$/g, '');
  if (!t) return { primaryUrl: '', fallbackUrl: null, wasConverted: false };

  // Already a published CSV or CSV export link
  if (
    /[?&]output=csv\b/i.test(t) ||
    /[?&]format=csv\b/i.test(t) ||
    /tqx=out:csv/i.test(t)
  ) {
    return { primaryUrl: t, fallbackUrl: null, wasConverted: false };
  }

  // Standard Google Sheets link: https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit?gid={GID}#gid={GID}
  const sheetMatch = t.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/i);
  if (sheetMatch && !/\/d\/e\//i.test(t)) {
    const sheetId = sheetMatch[1];
    const gidMatch = t.match(/[?#&]gid=(\d+)/i);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
    const exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv${gidParam}`;
    return { primaryUrl: exportUrl, fallbackUrl: gvizUrl, wasConverted: true };
  }

  // Published Google Sheets HTML link: .../d/e/{PUB_ID}/pubhtml
  if (/docs\.google\.com\/spreadsheets\/d\/e\/[a-zA-Z0-9_-]+\/pubhtml/i.test(t)) {
    const csvUrl = t.replace(/\/pubhtml(\?.*)?$/i, (_all, q) => {
      if (!q) return '/pub?output=csv';
      return `/pub${q}&output=csv`;
    });
    return { primaryUrl: csvUrl, fallbackUrl: null, wasConverted: true };
  }

  return { primaryUrl: t, fallbackUrl: null, wasConverted: false };
}

export function isHtmlDocumentText(text: string): boolean {
  const head = String(text ?? '').replace(/^\uFEFF/, '').trimStart().slice(0, 300).toLowerCase();
  return (
    head.startsWith('<!doctype html') ||
    head.startsWith('<html') ||
    head.includes('<head>') ||
    head.includes('accounts.google.com')
  );
}

const CHAR_NAME_ALIASES: Record<string, string> = {
  치요: 'chiyo',
  미나모토치요: 'chiyo',
  주인공: 'starborn',
  별의아이: 'starborn',
  한유유: 'hanyoyo',
  아나이스: 'anais',
  카시벨: 'cassibell',
  루르카: 'luruka',
  메사: 'metsa',
  도산: 'dosansook',
};

const KIBO_NAME_ALIASES: Record<string, string> = {
  // 040~048 스포리/플로리/플로렌 라인 (윈드 · 나무 · 볼트)
  윈드스포리: '040',
  바람스포리: '040',
  윈드스폴리: '040',
  윈드플로리: '041',
  바람플로리: '041',
  윈드플롤리: '041',
  윈드플로렌: '042',
  바람플로렌: '042',
  윈드플로렌스: '042',
  스폴리: '043',
  플롤리: '044',
  플로렌스: '045',
  볼트스포리: '046',
  볼트스폴리: '046',
  번개스포리: '046',
  번개스폴리: '046',
  썬더스포리: '046',
  일렉스포리: '046',
  전격스포리: '046',
  라이트닝스포리: '046',
  voltspory: '046',
  voltspoly: '046',
  볼트플로리: '047',
  볼트플롤리: '047',
  번개플로리: '047',
  썬더플로리: '047',
  일렉플로리: '047',
  전격플로리: '047',
  라이트닝플로리: '047',
  voltflori: '047',
  볼트플로렌: '048',
  볼트플로렌스: '048',
  번개플로렌: '048',
  썬더플로렌: '048',
  일렉플로렌: '048',
  전격플로렌: '048',
  라이트닝플로렌: '048',
  voltfloren: '048',
  // 049~051 불티새/화염둘기/화염매 라인
  불씨새: '049',
  화염새: '049',
  화염비둘기: '050',
  불꽃둘기: '050',
  불둘기: '050',
  화염매: '051',
  불꽃매: '051',
  불매: '051',
  염매: '051',
  화염호크: '051',
  파이어호크: '051',
  플레임호크: '051',
  화염독수리: '051',
  flamehawk: '051',
  firehawk: '051',
  // 기타 자주 쓰이는 한글 표기 변형
  비버사부: '009',
  찌리링: '035',
  액소로드: '062',
  아마르디아: '197',
};

function normalizeLookupToken(raw: string): string {
  return String(raw ?? '')
    .normalize('NFC')
    .replace(/[\s\u00A0\u200B-\u200D\uFEFF\u3000_\-·•.~,!?/\\:;()[\]{}'"`]+/g, '')
    .toLowerCase();
}

function stripCopySuffix(stem: string): string {
  return stem
    .replace(/\s*\(\s*\d+\s*\)\s*$/g, '')
    .replace(/\s*\[\s*\d+\s*\]\s*$/g, '')
    .replace(/(?:[_\-\s]+(?:copy|복사본|사본))(?:\s*\d+)?$/i, '')
    .replace(/[_\-\s]+\d+$/g, '')
    .trim();
}

interface AssetMatchEntry {
  token: string;
  assetKey: string;
  kind: 'char' | 'kibo';
  label: string;
}

const { EXACT_ASSET_MAP, SUBSTRING_ASSET_ENTRIES } = (() => {
  const exactMap = new Map<string, { assetKey: string; kind: 'char' | 'kibo'; label: string }>();
  const subList: AssetMatchEntry[] = [];
  const seenSub = new Set<string>();

  const register = (
    rawToken: string,
    assetKey: string,
    kind: 'char' | 'kibo',
    label: string,
    allowSubstring = true
  ) => {
    const token = normalizeLookupToken(rawToken);
    if (!token) return;
    if (!exactMap.has(token)) {
      exactMap.set(token, { assetKey, kind, label });
    }
    if (allowSubstring && token.length >= 2 && !seenSub.has(`${token}|${assetKey}`)) {
      seenSub.add(`${token}|${assetKey}`);
      subList.push({ token, assetKey, kind, label });
    }
  };

  // Base 1~200 kibo normalized names (used so partner short names never shadow base kibos like 탕츄/배추닭/로일레)
  const baseKiboTokens = new Set<string>(
    KIBOS.filter((k) => /^\d{3}$/.test(k.code)).map((k) => normalizeLookupToken(k.name))
  );

  // 1. Characters + aliases
  for (const c of CHARACTERS) {
    register(c.name, `char:${c.id}`, 'char', c.name, true);
    register(c.id, `char:${c.id}`, 'char', c.name, false);
  }
  for (const [alias, id] of Object.entries(CHAR_NAME_ALIASES)) {
    const c = CHARACTERS.find((x) => x.id === id);
    if (c) register(alias, `char:${c.id}`, 'char', c.name, true);
  }

  // 2. Kibos (full name + unique partner short names without parentheticals) + aliases
  for (const k of KIBOS) {
    register(k.name, `kibo:${k.code}`, 'kibo', k.name, true);
    if (k.name.includes('(')) {
      const shortName = k.name.replace(/\s*\([^)]*\)\s*/g, '').trim();
      const shortToken = normalizeLookupToken(shortName);
      if (shortToken && !baseKiboTokens.has(shortToken)) {
        register(shortName, `kibo:${k.code}`, 'kibo', k.name, true);
      }
    }
  }
  for (const [alias, code] of Object.entries(KIBO_NAME_ALIASES)) {
    const k = getKibo(code);
    if (k) register(alias, `kibo:${k.code}`, 'kibo', k.name, true);
  }

  // Sort longest Korean/alias token first so e.g. '볼트스포리' (5) beats '스포리' (3) and '루비칠라' (4) beats '루비' (2)
  subList.sort((a, b) => b.token.length - a.token.length);

  return { EXACT_ASSET_MAP: exactMap, SUBSTRING_ASSET_ENTRIES: subList };
})();

/**
 * Recognizes home banner filenames (macOS NFD / Windows NFC safe) and returns 0..4 (for banner:1..5).
 * Handles numbered names (`배경01`, `배너2`, `banner3`), Korean UI slot titles
 * (`상단 메인 히어로 배너.jpg`, `하단 1 · 파티 조합 측정기.jpg`, `하단 2 · 24인 캐릭터 도감.jpg`,
 * `하단 3 · 200종 키보 인자 커스텀.png`, `하단 4 · 1~5파티 자동 편성.png`), and `banners/` folders.
 */
export function matchBannerFilename(filename: string, folderLower = ''): number | null {
  const stem = String(filename ?? '')
    .normalize('NFC')
    .replace(/\.[a-z0-9]+$/i, '')
    .trim();
  if (!stem) return null;
  const compact = normalizeLookupToken(stem);

  // 1. Explicit numbered banner/background: 배경01~05, 배너1~5, banner1~5, banner:1~5
  const explicitNum = stem.match(/(?:배경|배너|banner)[_\-\s:·]*0?([1-5])(?:$|[^0-9])/i);
  if (explicitNum) return Number(explicitNum[1]) - 1;

  // 2. Hero / Top main banner (banner:1 -> idx 0)
  if (
    (compact.includes('상단') &&
      (compact.includes('메인') || compact.includes('히어로') || compact.includes('배너'))) ||
    (compact.includes('히어로') && compact.includes('배너')) ||
    (compact.includes('메인') && compact.includes('배너')) ||
    compact === 'hero' ||
    compact === 'herobanner' ||
    compact === 'mainbanner'
  ) {
    return 0;
  }

  // 3. Bottom Bento slot 1..4 (banner:2..5 -> idx 1..4)
  const bottomNum = stem.match(/하단[_\-\s·]*([1-4])(?:$|[^0-9])/);
  if (bottomNum) return Number(bottomNum[1]);

  // Semantic Korean bento slot titles (even without "하단 N" prefix)
  if (compact.includes('파티조합측정기') || (compact.includes('파티') && compact.includes('측정기'))) {
    return 1;
  }
  if (
    compact.includes('24인캐릭터도감') ||
    compact.includes('캐릭터티어표') ||
    (compact.includes('캐릭터') && compact.includes('도감'))
  ) {
    return 2;
  }
  if (
    compact.includes('200종키보') ||
    compact.includes('216종키보') ||
    (compact.includes('키보') && (compact.includes('도감') || compact.includes('인자')))
  ) {
    return 3;
  }
  if (
    compact.includes('자동편성') ||
    (compact.includes('15파티') && compact.includes('편성'))
  ) {
    return 4;
  }

  // 4. Files inside a banners/ or 배너/ folder containing 1~5
  const folderNorm = folderLower.normalize('NFC').toLowerCase();
  if (folderNorm.includes('banner') || folderNorm.includes('배너') || folderNorm.includes('배경')) {
    const numMatch = stem.match(/(?:^|[^0-9])0?([1-5])(?:[^0-9]|$)/);
    if (numMatch) return Number(numMatch[1]) - 1;
  }

  return null;
}

/**
 * Resolves any user-friendly key (`char:dosansook`, `dosansook`, `도산소옥`, `치요`,
 * `kibo:171`, `171`, `팬텀플라이`, `볼트 스포리`, `화염매`, `banner:1`, `배너1`, `배경01`,
 * `상단 메인 히어로 배너`, `하단 1 · 파티 조합 측정기`) into canonical asset keys.
 */
export function resolveAssetKey(
  rawKey: string
): { assetKey: string; kind: 'banner' | 'char' | 'kibo'; bannerIdx?: number } | null {
  const nfc = String(rawKey ?? '').normalize('NFC').trim();
  if (!nfc) return null;

  // 1. Banner keys & Korean banner slot names
  const bannerIdx = matchBannerFilename(nfc);
  if (bannerIdx !== null) {
    return { assetKey: `banner:${bannerIdx + 1}`, kind: 'banner', bannerIdx };
  }

  // 2. Explicit char:<token>
  const explicitChar = nfc.match(/^char\s*:\s*(.+)$/i);
  if (explicitChar) {
    const inner = normalizeLookupToken(explicitChar[1]);
    const aliasId = CHAR_NAME_ALIASES[inner];
    const found = CHARACTERS.find(
      (c) =>
        c.id.toLowerCase() === inner ||
        c.id.toLowerCase() === aliasId ||
        normalizeLookupToken(c.name) === inner
    );
    if (found) return { assetKey: `char:${found.id}`, kind: 'char' };
    if (/^[a-z0-9_-]{2,40}$/i.test(explicitChar[1].trim())) {
      return { assetKey: `char:${explicitChar[1].trim().toLowerCase()}`, kind: 'char' };
    }
    return null;
  }

  // 3. Explicit kibo:<token>
  const explicitKibo = nfc.match(/^kibo\s*:\s*(.+)$/i);
  if (explicitKibo) {
    const innerRaw = explicitKibo[1].trim().toUpperCase();
    const innerStripped = innerRaw.replace(/^0+(?=\d)/, '');
    const innerNorm = normalizeLookupToken(explicitKibo[1]);
    const aliasCode = KIBO_NAME_ALIASES[innerNorm];
    const found =
      (aliasCode ? getKibo(aliasCode) : null) ||
      KIBOS.find(
        (k) =>
          k.code.toUpperCase() === innerRaw ||
          k.code.toUpperCase().replace(/^0+(?=\d)/, '') === innerStripped ||
          normalizeLookupToken(k.name) === innerNorm
      );
    if (found) return { assetKey: `kibo:${found.code}`, kind: 'kibo' };
    if (/^[0-9]{1,3}[A-Z]?$/i.test(innerRaw)) {
      return { assetKey: `kibo:${innerRaw}`, kind: 'kibo' };
    }
    return null;
  }

  // 4. Bare character/kibo name, alias, or partner short name
  const token = normalizeLookupToken(nfc);
  const exact = EXACT_ASSET_MAP.get(token);
  if (exact) {
    return { assetKey: exact.assetKey, kind: exact.kind };
  }

  // 5. Bare Kibo code (171, 062, 62, 200A, #046)
  const upperRaw = nfc.replace(/^#/, '').trim().toUpperCase();
  if (/^\d{1,3}[A-Z]?$/.test(upperRaw)) {
    const upperNoZero = upperRaw.replace(/^0+(?=\d)/, '');
    const bareKibo = KIBOS.find(
      (k) =>
        k.code.toUpperCase() === upperRaw ||
        k.code.toUpperCase().replace(/^0+(?=\d)/, '') === upperNoZero
    );
    if (bareKibo) {
      return { assetKey: `kibo:${bareKibo.code}`, kind: 'kibo' };
    }
  }

  return null;
}

/** Matches an uploaded image filename (macOS NFD or Windows NFC safe) to a character or kibo asset */
export function matchIllustFilename(
  filename: string
): { assetKey: string; kind: 'char' | 'kibo'; label: string } | null {
  const stem = String(filename ?? '')
    .normalize('NFC')
    .replace(/\.[a-z0-9]+$/i, '')
    .trim();
  if (!stem) return null;

  // Never let banner files leak into character or kibo slots
  if (matchBannerFilename(filename) !== null) return null;

  const cleanedStem = stripCopySuffix(stem);
  const compact = normalizeLookupToken(stem);
  const compactClean = normalizeLookupToken(cleanedStem);

  // 1. Direct exact Korean name / alias / partner short name / English char ID match
  const exactMatch =
    (compactClean ? EXACT_ASSET_MAP.get(compactClean) : undefined) || EXACT_ASSET_MAP.get(compact);
  if (exactMatch) {
    return exactMatch;
  }

  // 2. Explicit prefixed key or bare Kibo code (e.g. char:ruby, kibo:171, 062, 200A)
  const exactKey = resolveAssetKey(cleanedStem) || resolveAssetKey(stem);
  if (exactKey && exactKey.kind !== 'banner') {
    const label =
      exactKey.kind === 'char'
        ? CHARACTERS.find((c) => `char:${c.id}` === exactKey.assetKey)?.name || exactKey.assetKey
        : KIBOS.find((k) => `kibo:${k.code}` === exactKey.assetKey)?.name || exactKey.assetKey;
    return { assetKey: exactKey.assetKey, kind: exactKey.kind, label };
  }

  // 3. Explicit partner variant code token (e.g. 011A_탕츄.png, 083B_우르.png, 165A_로일레.png)
  const variantCodeMatch = stem.match(/(?:^|[^0-9A-Za-z])(\d{1,3}[A-Za-z])(?:$|[^0-9A-Za-z])/);
  if (variantCodeMatch) {
    const rawCode = variantCodeMatch[1].toUpperCase();
    const noZero = rawCode.replace(/^0+(?=\d)/, '');
    const kVariant = KIBOS.find(
      (k) =>
        k.code.toUpperCase() === rawCode ||
        k.code.toUpperCase().replace(/^0+(?=\d)/, '') === noZero
    );
    if (kVariant) {
      return { assetKey: `kibo:${kVariant.code}`, kind: 'kibo', label: kVariant.name };
    }
  }

  // 4. Combined longest-first Korean name & alias match across BOTH characters and kibos
  // (Ensures e.g. '볼트스포리' beats '스포리', '루비칠라'/'골든아루비' beats '루비', and '화염매 (1)' never gets stolen by code 001)
  for (const entry of SUBSTRING_ASSET_ENTRIES) {
    if ((compactClean && compactClean.includes(entry.token)) || compact.includes(entry.token)) {
      return { assetKey: entry.assetKey, kind: entry.kind, label: entry.label };
    }
  }

  // 5. Whole-token English character ID fallback (e.g. dosansook_portrait.png, ruby-icon.webp)
  const sortedCharsById = [...CHARACTERS].sort((a, b) => b.id.length - a.id.length);
  for (const c of sortedCharsById) {
    const idRe = new RegExp(`(?:^|[^a-z])${c.id}(?:$|[^a-z])`, 'i');
    if (idRe.test(stem)) {
      return { assetKey: `char:${c.id}`, kind: 'char', label: c.name };
    }
  }

  // 6. Strict numeric Kibo code fallback (only when no Korean name matched: 171.webp, kibo_062.png, 051_icon.png)
  const strictCodeMatch =
    stem.match(/^#?(\d{1,3}[A-Za-z]?)$/) ||
    stem.match(/^(?:kibo|키보|no\.?)[_\-\s:·]*(\d{1,3}[A-Za-z]?)(?:$|[_\-\s·(])/i) ||
    stem.match(/^(\d{1,3}[A-Za-z]?)[_\-\s·]+/);
  if (strictCodeMatch) {
    const rawCode = strictCodeMatch[1].toUpperCase();
    const noZero = rawCode.replace(/^0+(?=\d)/, '');
    const kByCode = KIBOS.find(
      (k) =>
        k.code.toUpperCase() === rawCode ||
        k.code.toUpperCase().replace(/^0+(?=\d)/, '') === noZero
    );
    if (kByCode) return { assetKey: `kibo:${kByCode.code}`, kind: 'kibo', label: kByCode.name };
  }

  return null;
}

/**
 * Maps relative image file paths discovered under `public/images/` (e.g. `도산소옥.png`,
 * `chars/ruby.webp`, `kibos/볼트 스포리.png`, `상단 메인 히어로 배너.jpg`, `하단 1 · 파티 조합 측정기.jpg`)
 * into canonical banner & image maps.
 */
export function buildStaticMediaFromPaths(relPaths: string[]): {
  banners: Record<number, string>;
  images: Record<string, string>;
} {
  const banners: Record<number, string> = {};
  const images: Record<string, string> = {};

  for (const rawPath of relPaths) {
    const cleanRel = String(rawPath ?? '').replace(/^\/+/, '');
    if (!cleanRel) continue;
    const segments = cleanRel.split('/').filter(Boolean);
    if (segments.length === 0) continue;

    const fileName = segments[segments.length - 1].normalize('NFC');
    const folderLower = segments.slice(0, -1).join('/').toLowerCase();
    const publicUrl = `/images/${segments.map((s) => encodeURIComponent(s)).join('/')}`;

    const bannerIdx = matchBannerFilename(fileName, folderLower);
    if (bannerIdx !== null) {
      banners[bannerIdx] = publicUrl;
      continue;
    }

    const matched = matchIllustFilename(fileName);
    if (matched) {
      images[matched.assetKey] = publicUrl;
    }
  }

  return { banners, images };
}

function splitCsvRow(line: string): string[] {
  // Support TSV (tab-separated) or standard CSV with quoted commas
  const delimiter = line.includes('\t') && !line.includes(',') ? '\t' : ',';
  const cells: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function isLikelyImageUrl(val: string): boolean {
  const t = val.trim();
  return /^https?:\/\/\S+/i.test(t) || t.startsWith('data:image/');
}

export interface ParsedSheetResult {
  banners: Record<number, string>;
  images: Record<string, string>;
  count: number;
  skippedCount: number;
  skippedSamples: string[];
  folderLinkCount: number;
  isHtml: boolean;
}

export function parseGoogleSheetCsv(csvText: string): ParsedSheetResult {
  if (isHtmlDocumentText(csvText)) {
    return {
      banners: {},
      images: {},
      count: 0,
      skippedCount: 0,
      skippedSamples: [],
      folderLinkCount: 0,
      isHtml: true,
    };
  }

  const clean = csvText.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/);
  const banners: Record<number, string> = {};
  const images: Record<string, string> = {};
  const skippedSamples: string[] = [];
  let count = 0;
  let skippedCount = 0;
  let folderLinkCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cells = splitCsvRow(line);
    if (cells.length < 2) continue;

    // Skip obvious header rows (key,url / 키,링크 / 이름,키,주소)
    const firstLower = cells[0].toLowerCase().trim();
    const secondLower = cells[1].toLowerCase().trim();
    if (
      (firstLower === 'key' || firstLower === '키' || firstLower === '이름' || firstLower === '캐릭터' || firstLower === '구분') &&
      (secondLower === 'url' || secondLower === 'link' || secondLower === '링크' || secondLower === 'key' || secondLower === '키' || secondLower === '주소' || secondLower === '이미지')
    ) {
      continue;
    }

    // Find the URL cell (works for 2-column [key, url] AND 3-column [name, key, url] or [key, url, note])
    const urlIdx = cells.findIndex((c) => isLikelyImageUrl(c));
    if (urlIdx < 0) continue;

    const rawUrl = cells[urlIdx];
    if (/drive\.google\.com\/drive\/folders\//i.test(rawUrl)) {
      folderLinkCount++;
      skippedCount++;
      if (skippedSamples.length < 5) skippedSamples.push(`${cells[0]} (폴더 링크 불가)`);
      continue;
    }

    const normalizedUrl = normalizeImageUrl(rawUrl);
    if (!normalizedUrl) continue;

    // Resolve key from non-URL cells (prefer explicit char:/kibo:/banner: key first, then Korean name/bare ID)
    const candidateCells = cells.filter((_, idx) => idx !== urlIdx && Boolean(cells[idx]));
    let resolved: ReturnType<typeof resolveAssetKey> = null;

    // Pass 1: check explicit prefixed keys (char:, kibo:, banner:)
    for (const cand of candidateCells) {
      if (/^(char|kibo|banner)\s*:/i.test(cand)) {
        resolved = resolveAssetKey(cand);
        if (resolved) break;
      }
    }
    // Pass 2: check bare IDs / Korean names / banner labels
    if (!resolved) {
      for (const cand of candidateCells) {
        resolved = resolveAssetKey(cand);
        if (resolved) break;
      }
    }

    if (!resolved) {
      skippedCount++;
      if (skippedSamples.length < 5 && candidateCells[0]) {
        skippedSamples.push(candidateCells[0]);
      }
      continue;
    }

    if (resolved.kind === 'banner' && resolved.bannerIdx !== undefined) {
      banners[resolved.bannerIdx] = normalizedUrl;
      count++;
    } else {
      images[resolved.assetKey] = normalizedUrl;
      count++;
    }
  }

  return {
    banners,
    images,
    count,
    skippedCount,
    skippedSamples,
    folderLinkCount,
    isHtml: false,
  };
}

export function verifyAdminPassword(val: string): boolean {
  try {
    return btoa((val || '').trim()) === 'c2tzN2Rsc2Vw';
  } catch {
    return false;
  }
}

export function pickObjectiveKiboForChar(
  slotChar: Character | null,
  mainChar: Character | null,
  slotIdx: number
): string {
  if (slotChar?.bestKibos[0] && getKibo(slotChar.bestKibos[0])) {
    return slotChar.bestKibos[0];
  }
  const candidates = KIBOS.filter((k) => k.isFinal && k.isCore);
  let bestCode = '197';
  let bestScore = -1;
  for (const k of candidates) {
    const rec = recommendKiboForSlot(slotChar, mainChar, slotIdx, k);
    if (rec.score > bestScore) {
      bestScore = rec.score;
      bestCode = k.code;
    }
  }
  return bestCode;
}

function normalizeShinysForSlots(
  kibos: [string | null, string | null, string | null],
  rawShinys: [string, string, string]
): [string, string, string] {
  let cleverUsed = false;
  const shinys = rawShinys.map((sh, idx) => {
    if (sh === '영리한 두뇌') {
      if (idx === 0 || cleverUsed) {
        return idx === 0 ? (kibos[0] === '156' ? '만능' : '비범') : '조바심';
      }
      cleverUsed = true;
      return '영리한 두뇌';
    }
    return sh;
  }) as [string, string, string];
  if (!cleverUsed) shinys[1] = '영리한 두뇌';
  return shinys;
}

export function getDynamicDuos(mainChar: Character | null): MainDuo[] {
  if (!mainChar) return [];
  if (MAIN_DUOS[mainChar.id]) return MAIN_DUOS[mainChar.id];
  const others = CHARACTERS.filter((c) => c.id !== mainChar.id);
  const amps = others.filter((c) => c.role === '증폭').sort((a, b) => b.score - a.score);
  const grants = others
    .filter((c) => c.role === '부여' || c.role === '파괴')
    .sort((a, b) => b.score - a.score);
  const s2 = amps[0] || getChar('starborn')!;
  const s3 = grants.find((g) => g.id !== s2.id) || getChar('luruka')!;
  const k1 = pickObjectiveKiboForChar(mainChar, mainChar, 0);
  const k2 = pickObjectiveKiboForChar(s2, mainChar, 1);
  const k3 = pickObjectiveKiboForChar(s3, mainChar, 2);
  return [
    {
      s2: s2.id,
      s3: s3.id,
      tier: '1.5티어',
      kibos: [k1, k2, k3],
      shinys: [k1 === '156' ? '만능' : '비범', '영리한 두뇌', '조바심'],
      note: `${s2.name}(증폭·각인) + ${s3.name}(방깎·부여) 자동 산출 시너지`,
    },
  ];
}

export function buildBestSlotsForMain(mainCharId: string): [EvalSlot, EvalSlot, EvalSlot] | null {
  const mainChar = getChar(mainCharId);
  if (!mainChar) return null;
  const best = getDynamicDuos(mainChar)[0];
  if (!best) return null;

  const shinys = normalizeShinysForSlots(best.kibos, best.shinys);

  return [
    { charId: mainChar.id, kiboNo: best.kibos[0], shiny: shinys[0] },
    { charId: best.s2, kiboNo: best.kibos[1], shiny: shinys[1] },
    { charId: best.s3, kiboNo: best.kibos[2], shiny: shinys[2] },
  ];
}

/**
 * Role-aware optimal party builder:
 * - Main DPS (맹공 / 폭발) → placed in Slot 1 (index 0) with optimal Slot 2 & 3 supports.
 * - Support / Amp / Breaker (증폭 / 부여 / 파괴) → placed in Slot 2 (index 1) or Slot 3 (index 2),
 *   never Slot 1, and paired with their highest-synergy Main DPS in Slot 1 + complementary partner.
 */
export function buildBestSlotsForCharacter(charId: string): BestPartyBuildResult | null {
  const target = getChar(charId);
  if (!target) return null;

  if (isMainRole(target)) {
    const best = getDynamicDuos(target)[0];
    const slots = buildBestSlotsForMain(target.id);
    if (!best || !slots) return null;
    return {
      slots,
      placedSlotIdx: 0,
      mainCharId: target.id,
      duoTier: best.tier,
      note: best.note,
    };
  }

  // Non-DPS character (증폭 / 부여 / 파괴): find best Main DPS duo containing this character
  const mainDealers = CHARACTERS.filter((c) => isMainRole(c)).sort((a, b) => b.score - a.score);
  let bestMatch: {
    main: Character;
    duo: MainDuo;
    rankScore: number;
  } | null = null;

  for (const main of mainDealers) {
    const duos = MAIN_DUOS[main.id] || [];
    duos.forEach((duo, duoIdx) => {
      if (duo.s2 !== target.id && duo.s3 !== target.id) return;
      const duoTierNum = tierByLabel(duo.tier).num;
      const rankScore =
        main.score * 2 +
        Math.round(100 - duoTierNum * 22) +
        (duoIdx === 0 ? 14 : duoIdx === 1 ? 7 : 0);
      if (!bestMatch || rankScore > bestMatch.rankScore) {
        bestMatch = { main, duo, rankScore };
      }
    });
  }

  if (bestMatch) {
    const { main, duo } = bestMatch as { main: Character; duo: MainDuo; rankScore: number };
    let s2Id = duo.s2;
    let s3Id = duo.s3;
    let k2 = duo.kibos[1];
    let k3 = duo.kibos[2];
    let sh2 = duo.shinys[1];
    let sh3 = duo.shinys[2];

    const c2 = getChar(s2Id);
    const c3 = getChar(s3Id);
    // Role alignment: 증폭/파괴 in Slot 2, 부여 in Slot 3
    if (c2 && c3 && c2.role === '부여' && c3.role !== '부여') {
      [s2Id, s3Id] = [s3Id, s2Id];
      [k2, k3] = [k3, k2];
      [sh2, sh3] = [sh3, sh2];
    }

    const kibos: [string | null, string | null, string | null] = [duo.kibos[0], k2, k3];
    const shinys = normalizeShinysForSlots(kibos, [duo.shinys[0], sh2, sh3]);
    const placedSlotIdx: 1 | 2 = s2Id === target.id ? 1 : 2;

    return {
      slots: [
        { charId: main.id, kiboNo: kibos[0], shiny: shinys[0] },
        { charId: s2Id, kiboNo: kibos[1], shiny: shinys[1] },
        { charId: s3Id, kiboNo: kibos[2], shiny: shinys[2] },
      ],
      placedSlotIdx,
      mainCharId: main.id,
      duoTier: duo.tier,
      note: duo.note,
    };
  }

  // Fallback for non-DPS characters not yet in curated MAIN_DUOS (e.g. CBT/upcoming/niche)
  const bestMain = [...mainDealers].sort(
    (a, b) =>
      evaluateSupportForMainDealer(b.id, target.id, null).score * 2 +
      b.score -
      (evaluateSupportForMainDealer(a.id, target.id, null).score * 2 + a.score)
  )[0];
  if (!bestMain) return null;

  const partner = CHARACTERS.filter((c) => !isMainRole(c) && c.id !== target.id).sort(
    (a, b) =>
      evaluateSupportForMainDealer(bestMain.id, b.id, target.id).score -
      evaluateSupportForMainDealer(bestMain.id, a.id, target.id).score
  )[0];
  if (!partner) return null;

  const targetInSlot3 =
    target.role === '부여' || (target.role === '파괴' && partner.role === '증폭');
  const slot2Char = targetInSlot3 ? partner : target;
  const slot3Char = targetInSlot3 ? target : partner;
  const placedSlotIdx: 1 | 2 = targetInSlot3 ? 2 : 1;

  const k1 = pickObjectiveKiboForChar(bestMain, bestMain, 0);
  const k2 = pickObjectiveKiboForChar(slot2Char, bestMain, 1);
  const k3 = pickObjectiveKiboForChar(slot3Char, bestMain, 2);
  const kibos: [string | null, string | null, string | null] = [k1, k2, k3];
  const shinys = normalizeShinysForSlots(kibos, [
    k1 === '156' ? '만능' : '비범',
    '영리한 두뇌',
    k3 === '156' ? '만능' : '조바심',
  ]);

  return {
    slots: [
      { charId: bestMain.id, kiboNo: kibos[0], shiny: shinys[0] },
      { charId: slot2Char.id, kiboNo: kibos[1], shiny: shinys[1] },
      { charId: slot3Char.id, kiboNo: kibos[2], shiny: shinys[2] },
    ],
    placedSlotIdx,
    mainCharId: bestMain.id,
    duoTier: bestMain.baseTier,
    note: `${target.name}(${target.role}) 시너지 기준 ${bestMain.name}(메인딜) + ${partner.name}(보조) 자동 편성`,
  };
}

export function evaluateSupportForMainDealer(
  mainCharId: string | null,
  candidateCharId: string,
  otherSlotCharId: string | null
): SupportRankResult {
  const main = getChar(mainCharId);
  const cand = getChar(candidateCharId);
  const other = otherSlotCharId ? getChar(otherSlotCharId) : null;

  if (!cand) {
    return { score: 0, tier: '3티어', group: '2.5~3티어', reason: '캐릭터 정보 없음' };
  }
  if (!main) {
    return {
      score: cand.score,
      tier: cand.baseTier,
      group: tierToGroupKey(cand.baseTier),
      reason: `${cand.role} · ${cand.desc}`,
    };
  }
  if (main.id === cand.id) {
    return {
      score: 0,
      tier: '3티어',
      group: '2.5~3티어',
      reason: '현재 1슬롯 메인딜러로 배치 중',
    };
  }

  const mat = VERIFIED_SYNERGY_MATRIX[main.id];
  if (mat) {
    if (mat['0티어'] && mat['0티어'][cand.id]) {
      let sc = 98;
      if (other && other.id !== cand.id && other.role !== cand.role) sc = 100;
      return { score: sc, tier: '0티어', group: '0티어', reason: mat['0티어'][cand.id] };
    }
    if (mat['0.5티어'] && mat['0.5티어'][cand.id]) {
      return { score: 90, tier: '0.5티어', group: '0.5티어', reason: mat['0.5티어'][cand.id] };
    }
    if (mat['1티어'] && mat['1티어'][cand.id]) {
      return { score: 82, tier: '1티어', group: '1티어', reason: mat['1티어'][cand.id] };
    }
  }

  if (isMainRole(cand)) {
    return {
      score: 26,
      tier: '3티어',
      group: '2.5~3티어',
      reason: `메인딜러(${cand.role}) 중복 비추천 · 온필드 점유 충돌`,
    };
  }

  let score = 50;
  const matched = (main.need || []).filter((e) => (cand.supply || []).includes(e));
  if (cand.role === '증폭' || cand.role === '부여') score += 14;
  else if (cand.role === '파괴') score += 10;
  if (matched.length >= 2) score += 22;
  else if (matched.length === 1) score += 13;
  if (['metsa', 'luruka', 'starborn'].includes(cand.id)) score += 11;
  else if (['maple', 'anais'].includes(cand.id)) score += 6;
  if (other && other.id !== cand.id && !isMainRole(other)) {
    score += other.role !== cand.role ? 4 : -3;
  }

  score = Math.min(94, Math.max(30, score));
  const tObj = tierByScore(score);
  let reason = matched.length
    ? `${matched.join('·')} 각인 공급 + ${cand.role} 시너지`
    : `${cand.mainAttr} ${cand.role} 보조 · 상황별 기용`;
  if (cand.id === 'luruka') reason = '방깎+치명타 최상급 범용 서포터';
  if (cand.id === 'metsa') reason = '공증·에너지·몹몰이·회복 최상급 서포터';
  if (cand.id === 'starborn') reason = '직전 각인 복제·공증/방관 범용 증폭';
  return { score, tier: tObj.label, group: tierToGroupKey(tObj.label), reason };
}

export function evaluateMainDealerRank(cand: Character): SupportRankResult {
  if (cand.id === 'abby') {
    return {
      score: 62,
      tier: '2티어',
      group: '2티어',
      reason: '파괴 특화 · 1슬롯 메인딜 배치 시 2티어 하락 (2·3슬롯 권장)',
    };
  }
  if (!isMainRole(cand)) {
    return {
      score: 34,
      tier: '3티어',
      group: '2.5~3티어',
      reason: `[${cand.role}] 서포터 포지션 · 2·3슬롯 배치를 권장합니다`,
    };
  }
  return {
    score: cand.score,
    tier: cand.baseTier,
    group: tierToGroupKey(cand.baseTier),
    reason: cand.desc,
  };
}

export function evaluateParty(slots: EvalSlot[]): PartyEvaluation {
  const filled = slots.map((s, i) => ({
    idx: i,
    char: getChar(s.charId),
    kibo: getKibo(s.kiboNo),
    shiny: s.shiny || '없음',
  }));
  const chars = filled.map((f) => f.char).filter((c): c is Character => Boolean(c));
  const kibos = filled.map((f) => f.kibo).filter((k): k is Kibo => Boolean(k));
  const main = filled[0]?.char || null;

  if (!chars.length) {
    return {
      empty: true,
      score: 0,
      tier: tierByScore(0),
      cleverDup: false,
      mechWarnings: [],
      statsSummary: { avgAtk: 0, maxTrans: 0, sumBreak: 0 },
      coverage: [],
      notes: ['1슬롯에 메인 딜러를 배치해 조합을 측정해 보세요.'],
    };
  }

  let score = 0;
  const notes: string[] = [];
  const mechWarnings: string[] = [];

  if (main) {
    const mNum = tierByLabel(main.baseTier).num;
    if (main.id === 'abby') {
      score += 16;
      notes.push('아비는 파괴 특화로 1슬롯 메인딜 배치 시 자체 화력이 2티어로 하락합니다 (샬레 메인딜 권장).');
    } else if (!isMainRole(main)) {
      score += Math.max(14, 26 - mNum * 4);
      notes.push(`1슬롯(${main.name})은 [${main.role}] 역할군입니다. 맹공·폭발 메인딜러 배치를 권장합니다.`);
    } else {
      score += Math.max(20, Math.round(36 - mNum * 5));
    }
  }

  const mainKibo = filled[0]?.kibo || null;
  if (main && main.dmgType === '초월' && mainKibo && ['186', '195'].includes(mainKibo.code)) {
    mechWarnings.push(
      `메커니즘 주의: ${main.name}(초월딜)에게 [${mainKibo.name}]의 일반 치확 버프는 초월 피해에 미적용될 수 있습니다.`
    );
  }

  const supplied = new Set<ElementAttr>();
  filled.forEach((f, i) => {
    if (f.char && i > 0) f.char.supply.forEach((e) => supplied.add(e));
    if (f.kibo && f.kibo.markEffect && f.kibo.markEffect.includes('부여')) {
      const m = f.kibo.markEffect.match(/^(바람|빛|번개|물|어둠|불|나무|얼음|땅)/);
      if (m) supplied.add(m[1] as ElementAttr);
    }
  });

  const duos = main ? getDynamicDuos(main) : [];
  const s2 = filled[1]?.char?.id || null;
  const s3 = filled[2]?.char?.id || null;
  const hit = duos.find((d) => (d.s2 === s2 && d.s3 === s3) || (d.s2 === s3 && d.s3 === s2));
  const isVerifiedZeroTierDuo = Boolean(hit && tierByLabel(hit.tier).num === 0);

  if (main && main.need.length) {
    const met = main.need.filter((e) => supplied.has(e));
    const markScore = Math.round((met.length / main.need.length) * 20);
    if (isVerifiedZeroTierDuo && met.length < main.need.length) {
      score += Math.max(markScore, 18);
      notes.push(
        `파괴덱·직접 피해 0티어 조합: ${main.name}의 비초월 직접 화력과 그로기 「맹렬한 추격」·증폭 버프로 외부 각인 의존도를 상쇄합니다.`
      );
    } else {
      score += markScore;
      if (met.length < main.need.length) {
        notes.push(`각인 보강 필요: [${main.need.filter((e) => !supplied.has(e)).join(', ')}] 속성이 부족합니다.`);
      } else {
        notes.push(`각인 수급 완료: ${main.name} 필수 각인(${main.need.join('·')}) 조건 충족`);
      }
    }
  } else {
    score += 15;
  }

  if (hit) {
    const tn = tierByLabel(hit.tier).num;
    score += tn === 0 ? 25 : tn <= 0.5 ? 23 : tn <= 1 ? 19 : 14;
    notes.push(`베스트 시너지 활성 (${hit.tier}): ${hit.note}`);
  } else if (chars.length === 3) {
    score += 10;
  }

  const cleverSlots = filled.filter((f) => f.kibo && f.shiny === '영리한 두뇌');
  const cleverDup = cleverSlots.length >= 2;
  if (cleverDup) {
    score = Math.max(20, score - 9);
    notes.push('영리한 두뇌 중복 경고: 동일 디버프(+15%)는 중첩되지 않으므로 파티 내 1기만 유지하세요.');
  } else if (cleverSlots.length === 1 && cleverSlots[0].idx > 0) {
    score += 20;
    notes.push(
      `반짝 최적화 완료: ${cleverSlots[0].char ? cleverSlots[0].char.name : '서포터'} [영리한 두뇌] 단독 적용`
    );
  } else {
    score += 10;
    notes.push('팁: 2·3슬롯 서포터 중 1기에게 [영리한 두뇌] 반짝 인자를 배치하면 최종 딜이 크게 상승합니다.');
  }

  const avgAtk = kibos.length
    ? Math.round(kibos.reduce((s, k) => s + k.stats70[1], 0) / kibos.length)
    : 0;
  const maxTrans = kibos.length ? Math.max(...kibos.map((k) => k.stats70[5])) : 0;
  const sumBreak = kibos.reduce((s, k) => s + k.stats70[4], 0);
  const kwAll = kibos.map((k) => (k.keywords || []).join(' ') + ' ' + k.markEffect + ' ' + k.note).join(' ');

  const coverage = [
    { label: '각인 공급', on: kibos.some((k) => k.markEffect.includes('부여')) },
    {
      label: '파트너 시너지',
      on: kibos.some((k) => k.tacticalRole === 'mark_partner' || k.tacticalRole === 'buff_partner'),
    },
    {
      label: '적 받피증/방깎',
      on:
        cleverSlots.length > 0 ||
        /받피증|받는.*피해|취약|방어력/.test(kwAll) ||
        chars.some((c) => ['luruka', 'abby', 'metsa', 'kataru', 'nono', 'paranta'].includes(c.id)),
    },
    { label: '아군 공/피증', on: /아군.*피해|공격력|27%|피증/.test(kwAll) },
    { label: '초월/치명 버프', on: /초월|치명타/.test(kwAll) },
    {
      label: '아머 격파',
      on: kibos.some((k) => k.officialRole === '격파' || k.stats70[4] >= 396) || chars.some((c) => c.role === '파괴'),
    },
    {
      label: '회복/실드',
      on:
        kibos.some((k) => k.officialRole === '회복' || /회복|실드/.test(kwAll)) ||
        chars.some((c) => ['metsa', 'anais', 'kataru', 'luruka'].includes(c.id)),
    },
  ];

  score = Math.min(100, score);
  return {
    empty: false,
    score,
    tier: tierByScore(score),
    cleverDup,
    mechWarnings,
    statsSummary: { avgAtk, maxTrans, sumBreak },
    coverage,
    notes,
  };
}

export function recommendKiboForSlot(
  slotChar: Character | null,
  mainChar: Character | null,
  slotIdx: number,
  kibo: Kibo
): KiboSlotRec {
  const targetChar = slotChar || mainChar;
  const isMainSlot = slotIdx === 0;
  const charAttrsList = targetChar ? [targetChar.mainAttr, targetChar.subAttr].filter(Boolean) : [];
  const mainNeedList = mainChar?.need || [];
  const matchesCharAttr = kibo.attrs.some((a) => charAttrsList.includes(a));
  const matchesMainNeed = kibo.attrs.some((a) => mainNeedList.includes(a));
  const isBest = !!(targetChar && targetChar.bestKibos.includes(kibo.code));
  const isTopBest = !!(targetChar && targetChar.bestKibos[0] === kibo.code);

  let score = kibo.isCore ? 66 : 44;
  let reason = kibo.keywords[0] ? kibo.keywords.slice(0, 2).join(' · ') : kibo.note;

  if (isMainSlot) {
    if (isTopBest && targetChar) {
      score = 99;
      reason = `${targetChar.name} 1순위 종결 · ${kibo.note}`;
    } else if (isBest && targetChar) {
      score = 91;
      reason = `${targetChar.name} 최상급 추천 · ${kibo.keywords.slice(0, 2).join(' · ')}`;
    } else if (['mark_partner', 'buff_partner', 'deal'].includes(kibo.tacticalRole)) {
      score += matchesCharAttr ? 18 : 6;
      if (targetChar && targetChar.dmgType === '초월' && ['186', '195'].includes(kibo.code)) {
        score -= 14;
        reason = `주의: ${targetChar.name}(초월딜)에게 일반 치확 버프 미적용 가능`;
      }
    } else {
      score -= 10;
    }
  } else {
    if (isTopBest && targetChar) {
      score = 98;
      reason = `${targetChar.name} 1순위 서포트 종결 · ${kibo.note}`;
    } else if (isBest && targetChar) {
      score = 91;
      reason = `${targetChar.name} 핵심 추천 · ${kibo.keywords.slice(0, 2).join(' · ')}`;
    } else if (kibo.tacticalRole === 'mark_sup' && matchesMainNeed) {
      score = Math.max(score, 87);
      reason = `${mainChar ? mainChar.name : '파티'} 필수 각인(${kibo.markEffect}) 공급`;
    } else if (kibo.tacticalRole === 'buff_sup') {
      score += matchesCharAttr || matchesMainNeed ? 15 : 8;
    } else if (kibo.tacticalRole === 'mark_partner' || kibo.tacticalRole === 'buff_partner') {
      score -= 12;
    }
  }

  if (!kibo.isFinal) score = Math.min(score, 52);
  score = Math.min(100, Math.max(20, score));
  return { cat: kibo.tacticalRole, score, tier: tierByScore(score).label, reason };
}

export function getRecommendedBuild(k: Kibo): KiboGeneBuild {
  const innate = {
    id: k.innate,
    grade: k.uniqueInnate ? ('고유' as const) : k.innateGrade || ('희귀' as const),
  };
  const shiny = k.shiny || (k.officialRole === '보조' ? '영리한 두뇌' : '비범');
  const acquired: AcquiredSlot[] =
    k.officialRole === '보조' || k.officialRole === '회복'
      ? [
          { trait: '성실', grade: '희귀' },
          { trait: '성실', grade: '우수' },
          { trait: '친근', grade: '희귀' },
          { trait: '쾌활', grade: '희귀' },
          { trait: '끈기', grade: '희귀' },
          { trait: '자상', grade: '희귀' },
        ]
      : k.officialRole === '격파'
        ? [
            { trait: '용맹', grade: '희귀' },
            { trait: '용맹', grade: '우수' },
            { trait: '건장', grade: '희귀' },
            { trait: '끈기', grade: '희귀' },
            { trait: '당당', grade: '희귀' },
            { trait: '민첩', grade: '희귀' },
          ]
        : [
            { trait: '용맹', grade: '희귀' },
            { trait: '용맹', grade: '우수' },
            { trait: '예리', grade: '희귀' },
            { trait: '예리', grade: '우수' },
            { trait: '통찰력', grade: '희귀' },
            { trait: '민첩', grade: '희귀' },
          ];
  return { innate, shiny, acquired };
}

export function validateAcquiredGeneSlot(
  acquired: AcquiredSlot[],
  idx: number,
  newTrait: string,
  newGrade: AcqGeneGrade
): { ok: true; next: AcquiredSlot[] } | { ok: false; error: string } {
  if (newTrait) {
    const dupIdx = acquired.findIndex(
      (s, i) => i !== idx && s && s.trait === newTrait && s.grade === newGrade
    );
    if (dupIdx !== -1) {
      return {
        ok: false,
        error: `중복 차단: [${newTrait} · ${newGrade}]은(는) 이미 후천 0${dupIdx + 1} 슬롯에 장착되어 있습니다. 다른 등급을 선택하세요.`,
      };
    }
  }
  const next = acquired.map((s, i) => (i === idx ? { trait: newTrait, grade: newGrade } : s));
  return { ok: true, next };
}

export function pickAutoGradeForTrait(
  acquired: AcquiredSlot[],
  idx: number,
  newTrait: string,
  currentGrade: AcqGeneGrade
): AcqGeneGrade {
  if (!newTrait) return currentGrade;
  const hasSame = acquired.some(
    (s, i) => i !== idx && s && s.trait === newTrait && s.grade === currentGrade
  );
  if (!hasSame) return currentGrade;
  const alt = GRADES.find(
    (g) => !acquired.some((s, i) => i !== idx && s && s.trait === newTrait && s.grade === g)
  );
  return alt || currentGrade;
}

export function buildSolverParties(
  ownedChars: string[],
  solverCount: number,
  solverPins: (string | null)[]
): { parties: SolverParty[]; sanitizedPins: (string | null)[] } {
  const ownedSet = new Set(ownedChars.filter((id) => Boolean(getChar(id))));
  const sanitizedPins: (string | null)[] = [null, null, null, null, null];
  const seenPins = new Set<string>();

  for (let i = 0; i < 5; i++) {
    const pid = solverPins[i] || null;
    if (!pid || !ownedSet.has(pid) || seenPins.has(pid)) {
      sanitizedPins[i] = null;
    } else {
      sanitizedPins[i] = pid;
      if (i < solverCount) seenPins.add(pid);
    }
  }

  const used = new Set<string>();
  for (let i = 0; i < solverCount; i++) {
    if (sanitizedPins[i]) used.add(sanitizedPins[i]!);
  }

  const parties: SolverParty[] = [];
  for (let pIdx = 0; pIdx < solverCount; pIdx++) {
    let mainChar = sanitizedPins[pIdx] ? getChar(sanitizedPins[pIdx]) : null;
    if (!mainChar) {
      const avail = Array.from(ownedSet)
        .filter((id) => !used.has(id))
        .map((id) => getChar(id))
        .filter((c): c is Character => Boolean(c))
        .sort((a, b) => (isMainRole(a) ? 0 : 1) - (isMainRole(b) ? 0 : 1) || b.score - a.score);
      if (!avail.length) break;
      mainChar = avail[0];
      used.add(mainChar.id);
    }

    const duos = getDynamicDuos(mainChar);
    let s2: Character | null = null;
    let s3: Character | null = null;
    let kibos: [string | null, string | null, string | null];
    let shinys: [string, string, string];
    let explain = '';

    const availDuo = duos.find(
      (d) =>
        ownedSet.has(d.s2) &&
        !used.has(d.s2) &&
        ownedSet.has(d.s3) &&
        !used.has(d.s3) &&
        d.s2 !== d.s3
    );

    if (availDuo) {
      s2 = getChar(availDuo.s2);
      s3 = getChar(availDuo.s3);
      if (s2) used.add(s2.id);
      if (s3) used.add(s3.id);
      kibos = [...availDuo.kibos];
      shinys = [...availDuo.shinys];
      explain = availDuo.note;
    } else {
      const rem = Array.from(ownedSet)
        .filter((id) => !used.has(id))
        .map((id) => getChar(id))
        .filter((c): c is Character => Boolean(c))
        .sort(
          (a, b) =>
            evaluateSupportForMainDealer(mainChar!.id, b.id, null).score -
            evaluateSupportForMainDealer(mainChar!.id, a.id, null).score
        );
      s2 = rem.find((c) => c.role === '증폭') || rem[0] || null;
      if (s2) used.add(s2.id);
      const rem2 = rem.filter((c) => !s2 || c.id !== s2.id);
      s3 = rem2.find((c) => c.role === '부여' || c.role === '파괴') || rem2[0] || null;
      if (s3) used.add(s3.id);

      const k1 = pickObjectiveKiboForChar(mainChar, mainChar, 0);
      const k2 = s2 ? pickObjectiveKiboForChar(s2, mainChar, 1) : null;
      const k3 = s3 ? pickObjectiveKiboForChar(s3, mainChar, 2) : null;
      kibos = [k1, k2, k3];
      shinys = [
        k1 === '156' ? '만능' : '비범',
        s2 ? '영리한 두뇌' : '없음',
        s3 ? (k3 === '156' ? '만능' : '조바심') : '없음',
      ];
      const memberCount = [mainChar, s2, s3].filter(Boolean).length;
      explain =
        s2 && s3
          ? `보유 캐릭터 풀 기준 ${mainChar.name} + ${s2.name}(시너지) + ${s3.name}(보조/격파) 최적 자동 매칭`
          : `잔여 보유 인원으로 편성된 ${memberCount}인 파티`;
    }

    let cleverFlag = false;
    const slotsTuple = [mainChar, s2, s3].map((ch, idx): EvalSlot => {
      if (!ch) return { charId: null, kiboNo: null, shiny: '없음' };
      let sh = shinys[idx];
      if (sh === '영리한 두뇌') {
        if (idx === 0 || cleverFlag) sh = idx === 0 ? '비범' : '조바심';
        else cleverFlag = true;
      }
      return { charId: ch.id, kiboNo: kibos[idx], shiny: sh };
    }) as [EvalSlot, EvalSlot, EvalSlot];

    parties.push({
      num: pIdx + 1,
      pinned: Boolean(sanitizedPins[pIdx]),
      mainName: mainChar.name,
      explain,
      slots: slotsTuple,
      ev: evaluateParty(slotsTuple),
    });
  }

  return { parties, sanitizedPins };
}

export function compressImageFile(file: File, maxDim: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const rd = new FileReader();
    rd.onerror = reject;
    rd.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const sc = Math.min(1, maxDim / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * sc));
        cv.height = Math.max(1, Math.round(img.height * sc));
        const ctx = cv.getContext('2d');
        if (ctx) ctx.drawImage(img, 0, 0, cv.width, cv.height);
        let out = cv.toDataURL('image/webp', quality);
        if (!out.startsWith('data:image/webp')) out = cv.toDataURL('image/jpeg', quality);
        resolve(out);
      };
      img.src = String(rd.result || '');
    };
    rd.readAsDataURL(file);
  });
}
