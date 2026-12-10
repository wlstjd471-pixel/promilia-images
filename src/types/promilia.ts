export type ElementAttr =
  | '바람'
  | '빛'
  | '번개'
  | '물'
  | '어둠'
  | '불'
  | '나무'
  | '얼음'
  | '땅'
  | '무';

export type CharRole = '맹공' | '폭발' | '파괴' | '증폭' | '부여';
export type KiboOfficialRole = '화력' | '격파' | '보조' | '회복';
export type KiboTacticalRole =
  | 'deal'
  | 'mark_sup'
  | 'mark_partner'
  | 'buff_sup'
  | 'buff_partner';

export type GeneGrade = '고유' | '희귀' | '우수' | '일반';
export type AcqGeneGrade = '희귀' | '우수' | '일반';

export type AppView = 'home' | 'news' | 'evaluator' | 'chars' | 'dex' | 'solver';

export type NewsCategory =
  | '공식 공지'
  | '패치노트'
  | '픽업·이벤트'
  | '개발자 노트'
  | '유튜브 이슈'
  | '커뮤니티 이슈';

export interface NewsPost {
  id: string;
  title: string;
  category: NewsCategory;
  summary: string;
  body: string;
  publishedDate: string;
  sourceName: string;
  sourceUrl: string;
  pinned: boolean;
  published: boolean;
  tags: string[];
  authorUid?: string;
  isSeed?: boolean;
}

export interface SiteContent {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  noticeEnabled: boolean;
  noticeTag: string;
  noticeText: string;
  noticeLinkTab: 'home' | 'news' | 'eval' | 'chars' | 'dex' | 'solver';
  metaCard1Title: string;
  metaCard1Body: string;
  metaCard2Title: string;
  metaCard2Body: string;
  metaCard3Title: string;
  metaCard3Body: string;
  sheetCsvUrl: string;
  footerContactEmail: string;
}

export interface TierMeta {
  label: string;
  num: number;
  min: number;
  desc: string;
  tone: 'gold' | 'amber' | 'azure' | 'indigo' | 'teal' | 'slate' | 'muted';
}

export interface Character {
  id: string;
  name: string;
  rarity: string;
  role: CharRole;
  dmgType: '초월' | '폭발' | '격파' | '보조';
  mainAttr: ElementAttr;
  subAttr: ElementAttr | null;
  baseTier: string;
  score: number;
  faction: string;
  race: string;
  desc: string;
  skillSummary?: string;
  metaNote?: string;
  need: ElementAttr[];
  supply: ElementAttr[];
  bestKibos: string[];
}

export interface MainDuo {
  s2: string;
  s3: string;
  tier: string;
  kibos: [string, string, string];
  shinys: [string, string, string];
  note: string;
}

export interface Kibo {
  code: string;
  no: string;
  numOrder: number;
  name: string;
  attrs: ElementAttr[];
  mainAttr: ElementAttr;
  officialRole: KiboOfficialRole;
  role: KiboOfficialRole;
  tacticalRole: KiboTacticalRole;
  subRoles: KiboTacticalRole[];
  targetScope: string;
  markEffect: string;
  keywords: string[];
  isCore: boolean;
  isFinal: boolean;
  tier: string;
  tags: string[];
  skills: string[] | null;
  innate: string;
  innateGrade: GeneGrade;
  uniqueInnate: boolean;
  shiny: string;
  stats70: [number, number, number, number, number, number, number];
  stats100: [number, number, number, number, number, number, number];
  note: string;
}

export interface EvalSlot {
  charId: string | null;
  kiboNo: string | null;
  shiny: string;
}

export interface CoverageItem {
  label: string;
  on: boolean;
}

export interface PartyEvaluation {
  empty: boolean;
  score: number;
  tier: TierMeta;
  cleverDup: boolean;
  mechWarnings: string[];
  statsSummary: {
    avgAtk: number;
    maxTrans: number;
    sumBreak: number;
  };
  coverage: CoverageItem[];
  notes: string[];
}

export interface SupportRankResult {
  score: number;
  tier: string;
  group: string;
  reason: string;
}

export interface KiboSlotRec {
  cat: KiboTacticalRole;
  score: number;
  tier: string;
  reason: string;
}

export interface AcquiredSlot {
  trait: string;
  grade: AcqGeneGrade;
}

export interface KiboGeneBuild {
  innate: {
    id: string;
    grade: GeneGrade;
  };
  shiny: string;
  acquired: AcquiredSlot[];
}

export interface SolverParty {
  num: number;
  pinned: boolean;
  mainName: string;
  explain: string;
  slots: [EvalSlot, EvalSlot, EvalSlot];
  ev: PartyEvaluation;
}

export interface BannerSlot {
  id: number;
  key: string;
  title: string;
  url: string;
}

export interface MediaStore {
  banners: BannerSlot[];
  images: Record<string, string>;
  googleSheetCsvUrl: string;
}

export interface ToastItem {
  id: number;
  message: string;
  type: 'info' | 'success' | 'error' | 'warn';
}
