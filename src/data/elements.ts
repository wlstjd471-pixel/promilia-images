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

export const ELEMENTS: Record<ElementAttr, ElementMeta> = {
  바람: { hanja: '風', color: '#14805A', soft: '#E8F7F0', deep: '#0E5C40', accentBg: '#D1F0E2' },
  빛:   { hanja: '光', color: '#C2820A', soft: '#FDF7E7', deep: '#8B5B06', accentBg: '#FAEBBE' },
  번개: { hanja: '雷', color: '#6E35D9', soft: '#F2ECFD', deep: '#4E1FA6', accentBg: '#E3D5FA' },
  물:   { hanja: '水', color: '#1769C7', soft: '#E9F3FE', deep: '#104A90', accentBg: '#CFE5FC' },
  어둠: { hanja: '暗', color: '#6C28A8', soft: '#F5EDFC', deep: '#4C1A78', accentBg: '#E6D4F7' },
  불:   { hanja: '火', color: '#D42E2E', soft: '#FDEEEE', deep: '#9C1C1C', accentBg: '#FAD5D5' },
  나무: { hanja: '木', color: '#1F7A3E', soft: '#EAF6EE', deep: '#14542A', accentBg: '#D2ECD9' },
  얼음: { hanja: '冰', color: '#0E7C94', soft: '#E7F6FA', deep: '#0A5668', accentBg: '#CCEBF3' },
  땅:   { hanja: '地', color: '#A3541D', soft: '#FBF1E8', deep: '#753911', accentBg: '#F4DFCC' },
  무:   { hanja: '無', color: '#4B5E78', soft: '#EEF2F7', deep: '#334155', accentBg: '#DCE4EE' },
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
  맹공: { text: '#B91C1C', dot: '#DC2626' },
  폭발: { text: '#C2410C', dot: '#EA580C' },
  파괴: { text: '#A16207', dot: '#D97706' },
  증폭: { text: '#1D4ED8', dot: '#2563EB' },
  부여: { text: '#047857', dot: '#059669' },
};

export const KIBO_ROLE_COLORS: Record<KiboOfficialRole, { text: string; dot: string }> = {
  화력: { text: '#B91C1C', dot: '#DC2626' },
  격파: { text: '#A16207', dot: '#D97706' },
  보조: { text: '#1D4ED8', dot: '#2563EB' },
  회복: { text: '#047857', dot: '#059669' },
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
    color: '#B91C1C',
    softBg: '#FEF2F2',
    desc: '고계수 화력 · 치명타 · 아머 파괴 직접 딜링',
  },
  {
    key: 'mark_sup',
    label: '각인 보조 키보',
    shortLabel: '각인 보조',
    color: '#1D4ED8',
    softBg: '#EFF6FF',
    desc: '2·3슬롯 서포터 장착 · 파티 전원 속성 각인 공급 (사운드킹개굴·악소로드·그림자숭이·썬더페더 등)',
  },
  {
    key: 'mark_partner',
    label: '각인 파트너 키보',
    shortLabel: '각인 파트너',
    color: '#6D28D9',
    softBg: '#F5F3FF',
    desc: '메인딜러 직접 장착 · 온필드 각인 연계·소모·스택 유지 (팬텀플라이·체인맨티스·몽화미호 등)',
  },
  {
    key: 'buff_sup',
    label: '버프 보조 키보',
    shortLabel: '버프 보조',
    color: '#047857',
    softBg: '#ECFDF5',
    desc: '2·3슬롯 서포터 장착 · 파티 전원 공증/피증/회복 또는 적 디버프 (아마르티아·네뷸라 이온·맵닭 등)',
  },
  {
    key: 'buff_partner',
    label: '버프 파트너 키보',
    shortLabel: '버프 파트너',
    color: '#B45309',
    softBg: '#FFFBEB',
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

export const TIER_STYLE_CLASSES: Record<TierMeta['tone'], string> = {
  gold: 'bg-gradient-to-r from-[#8E6114] via-[#C9952D] to-[#986815] text-[#FFFDF5] border border-[#F4D98D]/65 shadow-xs',
  amber: 'bg-gradient-to-r from-[#9E3418] to-[#C85A17] text-white border border-[#F7BA85]/50 shadow-xs',
  azure: 'bg-gradient-to-r from-[#1346A8] to-[#1E63E0] text-white border border-[#93C5FD]/45 shadow-xs',
  indigo: 'bg-gradient-to-r from-[#4C2B9E] to-[#6B46C1] text-white border border-[#C4B5FD]/45',
  teal: 'bg-gradient-to-r from-[#0B6155] to-[#0F766E] text-white border border-[#99F6E4]/35',
  slate: 'bg-[#485B78] text-white border border-[#94A3B8]/35',
  muted: 'bg-[#E6E0D0] text-[#4C5E7A]',
};

export const SHINY_TEXT_COLORS: Record<string, string> = {
  '영리한 두뇌': '#9A5B06',
  비범: '#B91C1C',
  만능: '#5B21B6',
  조바심: '#1D4ED8',
  행운: '#15803D',
  치밀: '#9D174D',
  '기발한 생각': '#0369A1',
  천하장사: '#C2410C',
  단호: '#3730A3',
  '활력 가득': '#065F46',
  없음: '#667999',
};
