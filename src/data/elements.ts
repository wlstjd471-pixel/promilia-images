import type {
  AcqGeneGrade,
  CharRole,
  ElementAttr,
  KiboOfficialRole,
  KiboTacticalRole,
  TierMeta,
} from '../types/promilia';

export interface ElementMeta {
  hanja: string;
  color: string;
  soft: string;
  deep: string;
  accentBg: string;
}

// Harmonized warm-dark tone-on-tone WCAG AA/AAA readability on espresso-obsidian surfaces (#181411 ~ #211B16)
export const ELEMENTS: Record<ElementAttr, ElementMeta> = {
  바람: { hanja: '風', color: '#34B38A', soft: '#17261F', deep: '#88DFBE', accentBg: '#1F352B' },
  빛:   { hanja: '光', color: '#E5B969', soft: '#2C2214', deep: '#F6D893', accentBg: '#3D2F1A' },
  번개: { hanja: '雷', color: '#A78BFA', soft: '#241B2E', deep: '#D1C0FA', accentBg: '#322540' },
  물:   { hanja: '水', color: '#60A5D8', soft: '#16222B', deep: '#9ACCEE', accentBg: '#1E303D' },
  어둠: { hanja: '暗', color: '#C084CE', soft: '#261A28', deep: '#E2B8EC', accentBg: '#362439' },
  불:   { hanja: '火', color: '#E06C58', soft: '#2E1815', deep: '#F6A596', accentBg: '#42221D' },
  나무: { hanja: '木', color: '#6BB86B', soft: '#192618', deep: '#A2DCA0', accentBg: '#233622' },
  얼음: { hanja: '冰', color: '#58B8C8', soft: '#162428', deep: '#9ADAE5', accentBg: '#1E3339' },
  땅:   { hanja: '地', color: '#D98E45', soft: '#2C1D12', deep: '#F0BA82', accentBg: '#3F2A1A' },
  무:   { hanja: '無', color: '#9E8D7B', soft: '#241F1B', deep: '#DCD0C2', accentBg: '#332C26' },
};

export const ALL_ATTRS: ElementAttr[] = [
  '바람', '빛', '번개', '물', '어둠', '불', '나무', '얼음', '땅', '무',
];

export const KIBO_ATTRS: ElementAttr[] = [
  '바람', '빛', '번개', '물', '어둠', '불', '나무', '얼음', '땅',
];

export const ROLES: CharRole[] = ['맹공', '폭발', '파괴', '증폭', '부여'];
export const KIBO_OFFICIAL_ROLES: KiboOfficialRole[] = ['화력', '격파', '보조', '회복'];
export const GRADES: AcqGeneGrade[] = ['희귀', '우수', '일반'];

export const ROLE_COLORS: Record<CharRole, { text: string; dot: string }> = {
  맹공: { text: '#F4A090', dot: '#E06C58' },
  폭발: { text: '#F0BA82', dot: '#D98E45' },
  파괴: { text: '#F3D284', dot: '#E5B969' },
  증폭: { text: '#D9C2F0', dot: '#B18FD9' },
  부여: { text: '#8FD4A8', dot: '#48AD78' },
};

export const KIBO_ROLE_COLORS: Record<KiboOfficialRole, { text: string; dot: string }> = {
  화력: { text: '#F4A090', dot: '#E06C58' },
  격파: { text: '#F3D284', dot: '#E5B969' },
  보조: { text: '#E2C99A', dot: '#C9A467' },
  회복: { text: '#8FD4A8', dot: '#48AD78' },
};

export const TIER_SCALE: TierMeta[] = [
  { label: '0티어',   num: 0,   min: 92, desc: '현 메타 최정상 종결 조합',      tone: 'gold' },
  { label: '0.5티어', num: 0.5, min: 85, desc: '준종결 · 최상위권 실전 화력',    tone: 'amber' },
  { label: '1티어',   num: 1,   min: 77, desc: '고난도 주력 클리어 조합',       tone: 'azure' },
  { label: '1.5티어', num: 1.5, min: 67, desc: '실전 우수 · 안정적 대체 조합',   tone: 'indigo' },
  { label: '2티어',   num: 2,   min: 55, desc: '서브 파티 · 임시 운용 가능',     tone: 'teal' },
  { label: '2.5티어', num: 2.5, min: 43, desc: '각인·시너지 보강 필요',         tone: 'slate' },
  { label: '3티어',   num: 3,   min: 0,  desc: '역할·시너지 재편성 권장',       tone: 'muted' },
];

export const TIER_GROUP_META = [
  { key: '0티어',     title: '0티어 · 필수 핵심' },
  { key: '0.5티어',   title: '0.5티어 · 최상급 시너지' },
  { key: '1티어',     title: '1티어 · 추천 대체' },
  { key: '1.5티어',   title: '1.5티어 · 상황별 기용' },
  { key: '2티어',     title: '2티어 · 범용/무난' },
  { key: '2.5~3티어', title: '2.5~3티어 · 비추천/포지션 중복' },
] as const;

export interface KiboCategoryInfo {
  key: KiboTacticalRole;
  label: string;
  shortLabel: string;
  color: string;
  softBg: string;
  desc: string;
}

export const KIBO_ROLE_CATEGORIES: KiboCategoryInfo[] = [
  {
    key: 'deal',
    label: '딜 키보',
    shortLabel: '딜',
    color: '#F4A090',
    softBg: '#2C1916',
    desc: '고계수 화력 · 치명타 · 아머 파괴 직접 딜링',
  },
  {
    key: 'mark_sup',
    label: '각인 보조 키보',
    shortLabel: '각인 보조',
    color: '#DFC597',
    softBg: '#262017',
    desc: '2·3슬롯 서포터 장착 · 파티 전원 속성 각인 공급 (사운드킹개굴·악소로드·그림자숭이·썬더페더 등)',
  },
  {
    key: 'mark_partner',
    label: '각인 파트너 키보',
    shortLabel: '각인 파트너',
    color: '#D1C0FA',
    softBg: '#241B2E',
    desc: '메인딜러 직접 장착 · 온필드 각인 연계·소모·스택 유지 (팬텀플라이·체인맨티스·몽화미호 등)',
  },
  {
    key: 'buff_sup',
    label: '버프 보조 키보',
    shortLabel: '버프 보조',
    color: '#8FD4A8',
    softBg: '#18261E',
    desc: '2·3슬롯 서포터 장착 · 파티 전원 공증/피증/회복 또는 적 디버프 (아마르티아·네뷸라 이온·맵닭 등)',
  },
  {
    key: 'buff_partner',
    label: '버프 파트너 키보',
    shortLabel: '버프 파트너',
    color: '#F3D284',
    softBg: '#2B2214',
    desc: '메인딜러 직접 장착 · 장착 캐릭터 전용 피증/치확/치피/공증 (골든 아루비·활화룡·프레이자드 등)',
  },
];

export const KIBO_CAT_MAP: Record<KiboTacticalRole, KiboCategoryInfo> = Object.fromEntries(
  KIBO_ROLE_CATEGORIES.map((c) => [c.key, c])
) as Record<KiboTacticalRole, KiboCategoryInfo>;

export function tierByScore(score: number): TierMeta {
  return TIER_SCALE.find((t) => score >= t.min) || TIER_SCALE[6];
}

export function tierByLabel(label: string): TierMeta {
  if (label === '육성전') {
    return { label: '육성전', num: 9, min: 0, desc: '진화 전 성장 단계', tone: 'muted' };
  }
  return TIER_SCALE.find((t) => t.label === label) || TIER_SCALE[6];
}

export function tierToGroupKey(label: string): string {
  return label === '2.5티어' || label === '3티어' ? '2.5~3티어' : label;
}

// Warm Subculture Tier Badges
export const TIER_STYLE_CLASSES: Record<TierMeta['tone'], string> = {
  gold: 'bg-gradient-to-r from-[#E6AC56] via-[#F7CF86] to-[#E6AC56] text-[#171213] border border-[#FFF0CB]/80 shadow-xs',
  amber: 'bg-gradient-to-r from-[#D46B54] to-[#EE8D72] text-[#FFFBF8] border border-[#FFC4B2]/55 shadow-xs',
  azure: 'bg-[#352620] text-[#F8DCB0] border border-[#DFB071]/45 shadow-xs',
  indigo: 'bg-[#31253D] text-[#E4D1F8] border border-[#BC9AE4]/40',
  teal: 'bg-[#1D3228] text-[#B6ECCB] border border-[#65C494]/40',
  slate: 'bg-[#31282B] text-[#ECE1D8] border border-[#927F7A]/45',
  muted: 'bg-[#241E20] text-[#BAABA2] border border-[#5D4F54]/45',
};

export const SHINY_TEXT_COLORS: Record<string, string> = {
  '영리한 두뇌': '#F3D284',
  비범: '#F4A090',
  만능: '#D9C2F0',
  조바심: '#DFC597',
  행운: '#A2DCA0',
  치밀: '#F2B2C6',
  '기발한 생각': '#B8DDD3',
  천하장사: '#F0BA82',
  단호: '#D5C3E8',
  '활력 가득': '#8FD4A8',
  없음: '#9E8D7B',
};
