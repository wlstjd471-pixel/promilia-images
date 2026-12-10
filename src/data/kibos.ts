import type {
  ElementAttr,
  GeneGrade,
  Kibo,
  KiboOfficialRole,
  KiboTacticalRole,
} from '../types/promilia';

export const KIBO_NAMES_200: string[] = [
  '새싹 여우','솜꼬리 여우','왕관 여우','불꽃 음메','불꽃 우우','화염 뿔소','꼬마 비버','파도 비버','비버 마스터','뚜루',
  '탕츄','싹이닭','배추닭','고추닭','맵닭','마늘솜','마늘새','블루미','어질버섯','파이링',
  '파이령','파이어킹','윈링','윈령','윈드킹','우디링','우디령','우드킹','아이링','아이령',
  '아이스킹','워터링','워터령','워터킹','찌링','찌리령','찌릿킹','하로','리프 카멜','윈드 스포리',
  '윈드 플로리','윈드 플로렌','스포리','플로리','플로렌','볼트 스포리','볼트 플로리','볼트 플로렌','불티새','화염둘기',
  '화염매','브리즈 호크','게일 호크','스톰 호크','케나인 울프','게일 울프','가돌리','가두','브란디','파인디',
  '실바디','악소로드','반디','반짝반디','수정반디','훔훔숭이','꼬리숭이','그림자숭이','포그개굴','스모그개굴',
  '멜로디','해피개굴','사운드킹개굴','톡톡딩','둥실딩','포포딩','몽실딩','불꽃양','꼬리불양','왕뿔양',
  '꼬마 아이스 울프','아이스 울프','프로스트 울프','미니티후프','헤프티후프','에어볼','플레임 랩터','꼬리츄','편지새','폴짝 허수아비',
  '가을 파수꾼','오싹 허수아비','어둠 파수꾼','미미믹','슈리','롤리','롤리온','쿠룽','반갑수','땅구르미',
  '철갑구르미','용암구르미','아머 리자드','드릴 리자드','마운틴 리자드','루비칠라','스피넬칠라','블레이즈칠라','사파인','사파호른',
  '사파이널','버니 만타','에어 만타','스타 만타','스타냥','루나냥','미니 부엉','나이트 부엉','쫑긋뱃','힙합뱃',
  '스마일뱃','소흑소백','흑백무안','아키','일랑','염표','구름이','램비','램울피','램울프',
  '플레임 록','플레임 가드','아쿠아 록','아쿠아 가드','야로다','골든 아루비','브루다','블루 시그니','톨톨이','톨리자드',
  '톨톨대왕','배냇호치','송곳호치','칼날호치','모카돈','라자돈','라자킹','파자돈','파워돈','파워킹',
  '폰그루','폰포레','폰그랑드','말썽상어','폭군상어','패왕상어','웃귀면','성나탈','지옥귀','아이언 리자드',
  '트리자드','프레이자드','천둥이','썬더야크','로일레','썬더클로','썬더페더','플로톤','버터 플로트','레피디릭',
  '팬텀플라이','섀도우뱃','섀도우윙','나이트윙','나이트폴','전기당','체인맨티스','눈솜솜','소르베','번시클',
  '이슬 여우','비단 여우','몽화미호','부리폰','라이폰','윙그리폰','쿠쿠','쿠쿠르','쿠쿠르케','엘뇽',
  '리뇽','엘리뇽','치용이','이글용','활화룡','크리샤','아마르티아','제이드래곤','네뷸라 이온','보송 브리니',
];

type EvolutionLineRule = [
  number,
  number,
  ElementAttr[],
  KiboOfficialRole,
  KiboTacticalRole,
  KiboTacticalRole[],
  string,
  string,
];

const EVOLUTION_LINE_RULES: EvolutionLineRule[] = [
  [1, 3, ['나무'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '나무 각인 1개 부여'],
  [4, 6, ['불'], '화력', 'buff_partner', ['deal'], '장착 캐릭터(파트너)', '없음'],
  [7, 9, ['물'], '격파', 'deal', [], '자신(화력·격파)', '없음'],
  [10, 10, ['땅'], '화력', 'deal', [], '자신(화력·격파)', '없음'],
  [11, 11, ['불'], '화력', 'buff_sup', ['deal'], '적 디버프', '없음'],
  [12, 13, ['나무'], '화력', 'mark_sup', ['deal'], '파티 전원(아군)', '나무 각인 1개 부여'],
  [14, 15, ['불'], '보조', 'buff_sup', [], '적 디버프', '없음'],
  [16, 17, ['나무'], '격파', 'buff_sup', ['deal'], '파티 전원(아군)', '없음'],
  [18, 18, ['빛'], '회복', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [19, 19, ['어둠'], '보조', 'buff_sup', [], '적 디버프', '없음'],
  [20, 22, ['불'], '보조', 'buff_sup', ['buff_partner'], '파티 전원(아군)', '없음'],
  [23, 25, ['바람'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '바람 각인 1개 부여'],
  [26, 28, ['나무'], '화력', 'buff_partner', ['deal'], '장착 캐릭터(파트너)', '없음'],
  [29, 31, ['얼음'], '화력', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '얼음 각인 1개 부여'],
  [32, 34, ['물'], '회복', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '물 각인 1개 부여'],
  [35, 37, ['번개'], '화력', 'buff_partner', ['deal'], '장착 캐릭터(파트너)', '없음'],
  [38, 38, ['바람'], '화력', 'deal', [], '자신(화력·격파)', '없음'],
  [39, 39, ['나무'], '보조', 'buff_sup', [], '적 디버프', '없음'],
  [40, 42, ['바람'], '보조', 'buff_sup', ['buff_partner'], '파티 전원(아군)', '없음'],
  [43, 45, ['나무'], '회복', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [46, 48, ['번개'], '보조', 'mark_sup', ['buff_sup', 'buff_partner'], '파티 전원(아군)', '번개 각인 1개 부여'],
  [49, 51, ['불'], '화력', 'mark_sup', ['deal'], '파티 전원(아군)', '불 각인 1개 부여'],
  [52, 54, ['바람'], '격파', 'mark_sup', ['deal'], '파티 전원(아군)', '바람 각인 1개 부여'],
  [55, 56, ['바람'], '화력', 'deal', [], '자신(화력·격파)', '없음'],
  [57, 58, ['땅'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '땅 각인 1개 부여'],
  [59, 61, ['나무'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '나무 각인 1개 부여'],
  [62, 62, ['빛'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '빛 각인 1개 부여'],
  [63, 65, ['빛'], '회복', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '빛 각인 1개 부여'],
  [66, 68, ['번개'], '화력', 'mark_sup', ['deal'], '파티 전원(아군)', '번개 각인 1개 부여'],
  [69, 70, ['어둠'], '보조', 'buff_sup', [], '적 디버프', '없음'],
  [71, 73, ['바람', '번개'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '바람 각인 1개 부여'],
  [74, 75, ['번개'], '보조', 'buff_sup', [], '적 디버프', '없음'],
  [76, 77, ['바람'], '회복', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [78, 80, ['불'], '화력', 'mark_partner', ['deal'], '장착 캐릭터(파트너)', '불 각인 1개 소모'],
  [81, 83, ['얼음'], '화력', 'deal', [], '자신(화력·격파)', '없음'],
  [84, 85, ['땅'], '격파', 'deal', [], '자신(화력·격파)', '없음'],
  [86, 86, ['바람'], '보조', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [87, 87, ['불'], '화력', 'mark_partner', ['deal'], '장착 캐릭터(파트너)', '불 각인 소모'],
  [88, 89, ['바람'], '회복', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [90, 91, ['땅'], '화력', 'buff_sup', ['deal'], '적 디버프', '없음'],
  [92, 93, ['어둠', '땅'], '화력', 'mark_partner', ['deal'], '장착 캐릭터(파트너)', '어둠 각인 1개 소모'],
  [94, 94, ['어둠'], '보조', 'buff_sup', [], '적 디버프', '없음'],
  [95, 97, ['번개'], '화력', 'mark_partner', ['deal'], '장착 캐릭터(파트너)', '번개 각인 1개 소모'],
  [98, 99, ['땅'], '격파', 'mark_sup', ['deal', 'buff_sup'], '파티 전원(아군)', '땅 각인 1개 부여'],
  [100, 102, ['불', '땅'], '보조', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [103, 105, ['땅'], '보조', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [106, 108, ['불', '땅'], '보조', 'buff_sup', ['mark_sup'], '파티 전원(아군)', '불 각인 지원'],
  [109, 111, ['얼음', '땅'], '보조', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [112, 114, ['물'], '화력', 'buff_sup', ['deal'], '적 디버프', '없음'],
  [115, 116, ['빛'], '화력', 'mark_partner', ['deal'], '장착 캐릭터(파트너)', '빛 각인 1개 소모'],
  [117, 118, ['어둠'], '격파', 'buff_sup', ['deal'], '적 디버프', '없음'],
  [119, 121, ['어둠'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '어둠 각인 1개 부여'],
  [122, 123, ['어둠'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '어둠 각인 1개 부여'],
  [124, 126, ['불'], '화력', 'deal', [], '자신(화력·격파)', '없음'],
  [127, 127, ['물'], '회복', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [128, 130, ['땅'], '화력', 'mark_sup', ['deal'], '파티 전원(아군)', '땅 각인 1개 부여'],
  [131, 132, ['불'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '불 각인 1개 부여'],
  [133, 134, ['물'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '물 각인 1개 부여'],
  [135, 136, ['빛'], '보조', 'buff_partner', ['deal'], '장착 캐릭터(파트너)', '없음'],
  [137, 138, ['물'], '격파', 'buff_sup', ['deal'], '파티 전원(아군)', '없음'],
  [139, 141, ['나무', '땅'], '회복', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [142, 144, ['얼음'], '화력', 'deal', [], '자신(화력·격파)', '없음'],
  [145, 147, ['번개', '땅'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '번개 각인 1개 부여'],
  [148, 150, ['불', '땅'], '격파', 'buff_sup', ['deal'], '적 디버프', '없음'],
  [151, 153, ['나무'], '화력', 'mark_partner', ['deal'], '장착 캐릭터(파트너)', '나무 각인 1개 소모'],
  [154, 156, ['물', '불'], '화력', 'mark_sup', ['deal'], '파티 전원(아군)', '물 각인 1개 부여'],
  [157, 158, ['어둠', '불'], '화력', 'buff_sup', ['deal'], '적 디버프', '없음'],
  [159, 159, ['어둠', '불'], '격파', 'buff_sup', ['deal'], '적 디버프', '없음'],
  [160, 162, ['땅'], '화력', 'buff_partner', ['deal'], '장착 캐릭터(파트너)', '없음'],
  [163, 164, ['번개', '땅'], '화력', 'deal', [], '자신(화력·격파)', '없음'],
  [165, 165, ['빛'], '화력', 'deal', [], '자신(화력·격파)', '없음'],
  [166, 167, ['번개'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '번개 각인 1개 부여'],
  [168, 171, ['바람', '빛'], '화력', 'mark_partner', ['mark_sup', 'deal'], '장착 캐릭터(파트너)', '바람 각인 1개 부여'],
  [172, 175, ['어둠', '바람'], '화력', 'deal', [], '자신(화력·격파)', '없음'],
  [176, 177, ['번개', '빛'], '화력', 'mark_partner', ['mark_sup', 'deal'], '장착 캐릭터(파트너)', '번개 각인 1개 부여'],
  [178, 180, ['얼음'], '격파', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '얼음 각인 1개 부여'],
  [181, 183, ['불', '바람'], '보조', 'mark_partner', ['mark_sup', 'buff_sup'], '장착 캐릭터(파트너)', '불 각인 1개 부여'],
  [184, 186, ['바람', '빛'], '화력', 'buff_partner', ['deal'], '장착 캐릭터(파트너)', '없음'],
  [187, 189, ['바람', '물'], '화력', 'deal', [], '자신(화력·격파)', '없음'],
  [190, 192, ['물', '나무'], '격파', 'deal', [], '자신(화력·격파)', '없음'],
  [193, 195, ['불'], '화력', 'buff_partner', ['deal'], '장착 캐릭터(파트너)', '없음'],
  [196, 196, ['나무', '빛'], '회복', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [197, 197, ['물', '빛'], '보조', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [198, 198, ['얼음'], '보조', 'mark_sup', ['buff_sup'], '파티 전원(아군)', '얼음 각인 1개 부여'],
  [199, 199, ['어둠', '번개'], '보조', 'buff_sup', [], '파티 전원(아군)', '없음'],
  [200, 200, ['빛', '불'], '보조', 'mark_sup', [], '파티 전원(아군)', '빛 각인 2개 부여'],
];

function getLineRule(num: number): EvolutionLineRule {
  for (let i = 0; i < EVOLUTION_LINE_RULES.length; i++) {
    const r = EVOLUTION_LINE_RULES[i];
    if (num >= r[0] && num <= r[1]) return r;
  }
  return [num, num, ['나무'], '화력', 'deal', [], '자신(화력·격파)', '없음'];
}

interface PartnerVariantDef {
  code: string;
  after: number;
  name: string;
  attrs: ElementAttr[];
  role: KiboOfficialRole;
  tacticalRole: KiboTacticalRole;
  subRoles: KiboTacticalRole[];
  targetScope: string;
  markEffect: string;
  keywords: string[];
  skills: string[] | null;
  tier: string;
  stats70: [number, number, number, number, number, number, number];
}

const PARTNER_VARIANTS: PartnerVariantDef[] = [
  { code: '011A', after: 11, name: '탕츄 (펭펭 파트너)', attrs: ['불'], role: '화력', tacticalRole: 'buff_sup', subRoles: ['deal'], targetScope: '적 디버프', markEffect: '없음', keywords: ['적 받는 불 속성 피해 증가','펭펭 호감도 6 전용'], skills: null, tier: '1.5티어', stats70: [6408, 730, 55.9, 150, 264, 262, 141] },
  { code: '013A', after: 13, name: '배추닭 (프롤로그)', attrs: ['나무'], role: '화력', tacticalRole: 'mark_sup', subRoles: ['deal'], targetScope: '파티 전원(아군)', markEffect: '나무 각인 1개 부여', keywords: ['갈색 싹이닭 진화체','나무 각인 부여'], skills: null, tier: '2티어', stats70: [8803, 565, 44.2, 150, 264, 277, 249] },
  { code: '049A', after: 49, name: '콩콩이 (미티 파트너)', attrs: ['불'], role: '화력', tacticalRole: 'deal', subRoles: [], targetScope: '자신(화력·격파)', markEffect: '없음', keywords: ['미티 호감도 6 전용'], skills: null, tier: '2티어', stats70: [5338, 641, 51.3, 150, 264, 215, 85] },
  { code: '054A', after: 54, name: '파모라 (파란타 파트너)', attrs: ['번개','바람'], role: '격파', tacticalRole: 'deal', subRoles: [], targetScope: '자신(화력·격파)', markEffect: '없음', keywords: ['파란타 전용 · 비행 가능','강인성 파괴 특화'], skills: null, tier: '1.5티어', stats70: [8704, 713, 48.6, 150, 528, 259, 147] },
  { code: '057A', after: 57, name: '나뭉 (카타루 파트너)', attrs: ['땅'], role: '회복', tacticalRole: 'mark_sup', subRoles: ['buff_sup'], targetScope: '파티 전원(아군)', markEffect: '땅 각인 1개 부여', keywords: ['아군 보호막 부여','땅 각인 1개 부여','카타루 전용'], skills: null, tier: '1.5티어', stats70: [12603, 448, 32.0, 150, 264, 297, 240] },
  { code: '061A', after: 61, name: '라이도스 (멧사 파트너)', attrs: ['나무'], role: '보조', tacticalRole: 'mark_sup', subRoles: ['buff_sup'], targetScope: '파티 전원(아군)', markEffect: '나무 각인 1개 부여', keywords: ['나무 각인 1개 부여','나무 피증 +1.5~7.5%','멧사 전용'], skills: null, tier: '1티어', stats70: [13958, 384, 34.9, 150, 264, 259, 440] },
  { code: '083A', after: 83, name: '우르 (테라라 파트너)', attrs: ['얼음'], role: '화력', tacticalRole: 'deal', subRoles: [], targetScope: '자신(화력·격파)', markEffect: '없음', keywords: ['테라라 전용 · 지상 탑승','얼음 고화력'], skills: null, tier: '1.5티어', stats70: [7335, 789, 58.9, 150, 264, 292, 168] },
  { code: '083B', after: 83, name: '우르·늑대신 강림', attrs: ['얼음'], role: '화력', tacticalRole: 'deal', subRoles: [], targetScope: '자신(화력·격파)', markEffect: '없음', keywords: ['포획 불가 특수 개체','얼음 최상급 화력'], skills: null, tier: '1티어', stats70: [7570, 819, 60.5, 150, 264, 308, 177] },
  { code: '116A', after: 116, name: '다크노바 스타냥 (루비 파트너)', attrs: ['어둠','불'], role: '보조', tacticalRole: 'buff_sup', subRoles: ['deal'], targetScope: '적 디버프', markEffect: '없음', keywords: ['노바: 적 방어력 -1.6%×10중첩(-16%, 16초)','루비 전용 파트너'], skills: ['다크노바 — 적 방어력 최대 -16% 감쇄 (16초)'], tier: '1티어', stats70: [8606, 713, 48.6, 150, 264, 259, 283] },
  { code: '122A', after: 122, name: '대흑대백 (난향자 파트너)', attrs: ['어둠'], role: '보조', tacticalRole: 'buff_sup', subRoles: [], targetScope: '적 디버프', markEffect: '없음', keywords: ['적 공격력 -2.5%(16초)','난향자 전용 파트너'], skills: ['악령 포식 — 다단 어둠 피해 + 적 공격력 감소'], tier: '1.5티어', stats70: [10100, 434, 32.4, 150, 264, 205, 323] },
  { code: '127A', after: 127, name: '가이아 (애니스 파트너)', attrs: ['물'], role: '보조', tacticalRole: 'buff_sup', subRoles: [], targetScope: '파티 전원(아군)', markEffect: '없음', keywords: ['애니스 전용 · 지상 이동 가능'], skills: null, tier: '1.5티어', stats70: [14438, 347, 31.9, 150, 264, 273, 450] },
  { code: '145A', after: 145, name: '꿈틀이 (노노 파트너)', attrs: ['번개','땅'], role: '보조', tacticalRole: 'buff_sup', subRoles: [], targetScope: '파티 전원(아군)', markEffect: '없음', keywords: ['아군 번개 속성 버프','노노 전용 파트너'], skills: null, tier: '1.5티어', stats70: [9536, 625, 42.0, 150, 264, 340, 214] },
  { code: '165A', after: 165, name: '로일레 (샬레 파트너)', attrs: ['빛'], role: '화력', tacticalRole: 'deal', subRoles: [], targetScope: '자신(화력·격파)', markEffect: '없음', keywords: ['샬레 전용 · 비행/지상 겸용','다단히트 빛 화력'], skills: null, tier: '1티어', stats70: [7066, 819, 60.5, 150, 264, 308, 166] },
  { code: '166A', after: 166, name: '아즈라이트닝 (모르윈 파트너)', attrs: ['번개'], role: '화력', tacticalRole: 'mark_partner', subRoles: ['mark_sup','deal'], targetScope: '장착 캐릭터(파트너)', markEffect: '번개 각인 1개 부여', keywords: ['모르윈 장착 시 최종 초월 피해 +20%','번개 각인 1개 부여'], skills: ['번갯불 — 번개 피해 + 파티 번개 각인 1개 부여'], tier: '0.5티어', stats70: [10163, 640, 44.0, 150, 264, 260, 280] },
  { code: '184A', after: 184, name: '하이디 (릴리 파트너)', attrs: ['바람','빛'], role: '보조', tacticalRole: 'buff_sup', subRoles: [], targetScope: '파티 전원(아군)', markEffect: '없음', keywords: ['릴리 호감도 6 전용 파트너'], skills: null, tier: '1.5티어', stats70: [8453, 654, 46.1, 150, 264, 229, 213] },
  { code: '200A', after: 200, name: '벨벳 (메이플 파트너)', attrs: ['빛','불'], role: '화력', tacticalRole: 'deal', subRoles: [], targetScope: '자신(화력·격파)', markEffect: '없음', keywords: ['메이플 인연 레벨 6 전용 파트너'], skills: null, tier: '1티어', stats70: [11750, 620, 44.0, 150, 264, 340, 349] },
];

interface VerifiedSpec {
  isCore?: boolean;
  tier?: string;
  innate?: string;
  innateGrade?: GeneGrade;
  uniqueInnate?: boolean;
  shiny?: string;
  keywords?: string[];
  skills?: string[];
  stats70?: [number, number, number, number, number, number, number];
  note?: string;
}

const VERIFIED_KIBO_SPECS: Record<string, VerifiedSpec> = {
  '003': { isCore: true, tier: '1티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['아군 치명타율·치피 증가','나무 각인 1개 부여','제어 면역'], skills: ['왕관의 숨결 — 아군 치명타율·치피 증가 + 나무 각인 1개 부여','태양 광선','씨앗 연사','왕관 휩쓸기','화려한 모피','비취 꼬리 회전'], stats70: [9387, 740, 49.8, 150, 264, 273, 254], note: '왕관의 숨결: 파티 치명타율 버프 + 나무 각인 1개 부여 + 제어 면역' },
  '006': { isCore: true, tier: '1티어', innate: '의욕', shiny: '비범', keywords: ['키보+장착자 공격력 +9%(Lv.5)','특수 스킬 계수 2365.8%','아머 파괴 스킬 보유'], skills: ['화염 뿔소 들이받기 — 불 피해 + 아머 게이지 피해'], stats70: [7570, 819, 60.5, 150, 264, 308, 121], note: '5레벨 기준 키보+장착자 공격력 최대 +9% · 특수 스킬 계수 2365.8%' },
  '009': { isCore: true, tier: '1티어', innate: '야무짐', shiny: '비범', keywords: ['자신 아머 파괴 효율 +40%','5레벨 계수 3514.2%','적 공격력 감소'], skills: ['비버사부 스매시','수탄 세례','거품 번개진','비버 마스터 물살','물 제어 특성','푸른 파도의 은총'], stats70: [12816, 530, 35.5, 150, 396, 273, 309], note: '특수 스킬+패시브 풀중첩 아머 파괴 효율 +40% · 5레벨 계수 3514.2%' },
  '015': { isCore: true, tier: '0.5티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['불 유일 적 받는 불 피해 최대 +15%','계수 1973%'], skills: ['맵닭 특수 스킬 — 적 받는 불 속성 피해 최대 +15%'], stats70: [8329, 686, 47.5, 150, 264, 246, 269], note: '화염 속성 유일 적 받는 불 속성 피해 최대 +15% · 불 파티 핵심 디버퍼' },
  '017': { isCore: true, tier: '1티어', innate: '야무짐', shiny: '영리한 두뇌', keywords: ['아군 아머 파괴 효율 증가','적 받는 피해 증가','강인성 파괴치 528'], skills: ['퍼지는 마늘 향','삼중 나뭇잎','식물 독소'], stats70: [8046, 516, 40.9, 150, 528, 277, 209], note: '나무 속성 격파 · 아군 아머 파괴 효율 증가 + 적 받피증' },
  '018': { isCore: false, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['HP 회복','아군 받는 치료 효과 증가'], skills: ['긴급 치료','광휘 광선','따스한 솜털'], stats70: [11739, 302, 29.0, 150, 264, 191, 309], note: '빛 속성 회복 · 긴급 치료로 아군 HP 및 받는 치료 효과 증가' },
  '019': { isCore: true, tier: '1티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['적 받는 어둠 속성 피해 증가'], skills: ['어질버섯 특수 스킬 — 어둠 피해 + 적 어둠 받피증'], stats70: [8986, 377, 30.5, 150, 264, 164, 275], note: '어둠 속성 보조 · 적 받는 어둠 속성 피해 증가 디버프' },
  '022': { isCore: true, tier: '1티어', innate: '협조', shiny: '조바심', keywords: ['아군 전원 불 피증 최대 +15%','장착자 에너지 회복 속도 +12%'], skills: ['작열의 고리','분열 화염구','운석 강타','에너지체'], stats70: [10692, 453, 33.0, 150, 264, 218, 363], note: '5레벨 아군 전원 불 피증 +15% + 키보/장착자 에너지 회복 속도 +12%' },
  '025': { isCore: true, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['바람 각인 1개 부여','적 모으기','장착자 에충'], skills: ['광란의 열풍','바람탄 난사','윈드킹 돌풍','에너지체'], stats70: [11753, 296, 30.0, 150, 264, 218, 513], note: '광란의 열풍: 적 모으기 + 바람 각인 1개 부여 + 장착자 에충' },
  '031': { isCore: true, tier: '1.5티어', innate: '의욕', shiny: '조바심', keywords: ['얼음 각인 1개 부여','적 받는 얼음 피해 +4.5%(16초)'], skills: ['아이스킹 존 — 얼음 피해 1550.5%(Lv.1) + 얼음 받피증 +4.5% + 얼음 각인 1개'], stats70: [9721, 364, 39.1, 150, 264, 246, 398], note: '아이스킹 존: 얼음 받피증 +4.5%(16초) + 얼음 각인 1개 부여' },
  '034': { isCore: true, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['파티 HP 회복','물 각인 1개 부여'], skills: ['파도의 물결 — 파티 전원 HP 회복 + 물 각인 1개 부여','물방울 연발','자가 정화'], stats70: [12635, 330, 30.0, 150, 264, 218, 354], note: '파도의 물결: 파티 전체 회복 + 물 각인 1개 부여 (고난도 생존 대안)' },
  '042': { isCore: true, tier: '1.5티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['아군 바람 피해 +12%(12초)','장착자 초월 강도 +13%'], skills: ['솜털 날리기','바람탄 난사','삼중 돌풍탄','꽃정령'], stats70: [13999, 309, 30.4, 150, 264, 232, 442], note: '솜털 날리기: 아군 바람 피증 +12% + 장착 캐릭터 초월 강도 +13%' },
  '048': { isCore: true, tier: '1티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['번개 각인 1개 부여','아군 번개 피해 +9%(16초)','장착자 초월 강도 +13%'], skills: ['볼트 플로렌 특수 스킬','썬더볼 연사','꽃정령'], stats70: [11072, 473, 33.6, 150, 264, 232, 385], note: '번개 각인 1개 부여 + 아군 번개 피증 +9% + 장착자 초월 강도 +13%' },
  '051': { isCore: true, tier: '1티어', innate: '의욕', shiny: '비범', keywords: ['불 각인 1개 부여','5레벨 계수 3257.8%'], skills: ['화염매 특수 스킬 — 불 각인 1개 부여 + 3257.8% 고화력'], stats70: [6155, 760, 57.4, 150, 264, 277, 109], note: '불 각인 1개 부여 + 5레벨 계수 3257.8% 고화력 불 각인 보조' },
  '054': { isCore: true, tier: '1티어', innate: '야무짐', shiny: '조바심', keywords: ['바람 각인 1개 부여','아머 파괴 특화','비행 탈것'], skills: ['질풍의 날갯짓','기류','다중 바람칼날','스톰 호크 찌르기','매의 눈'], stats70: [7335, 789, 58.9, 150, 396, 292, 115], note: '바람 속성 격파(번개 아님!) · 아머 파괴 + 바람 각인 공급' },
  '058': { isCore: true, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['땅 각인 1개 부여','아군 방어력 증가 영역(15초)'], skills: ['수호의 영역 — 범위 내 아군 방어력 +3.6%(방어100당 +1.8%) + 땅 각인 1개'], stats70: [14479, 322, 30.9, 150, 264, 246, 448], note: '수호의 영역: 아군 방어력 증가 + 아군 전원 땅 각인 1개 부여' },
  '061': { isCore: true, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['나무 각인 1개 부여','아군 공격력 증가','보호막·회복'], skills: ['실바디 특수 스킬 — 나무 각인 1개 + 아군 공증 + 속박'], stats70: [14958, 334, 34.9, 150, 264, 259, 478], note: '나무 각인 1개 부여 + 아군 공격력 증가 + 보호막/속박 보조' },
  '062': { isCore: true, tier: '0티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['빛 각인 1개 부여','아군 전원 공격력 증가','특성: 광굴절 표피(빛 초월 피해 +22%)'], skills: ['지진의 메아리 — 빛 피해 + 아군 전원 공격력 증가 + 빛 각인 1개 부여','특성: 광굴절 표피(아군 빛 초월 피해 +22%)','특성: 에너지 문양'], stats70: [11452, 492, 34.3, 150, 264, 246, 388], note: '빛(단일) 보조 · 지진의 메아리(아군 전원 공증 + 빛 각인 1개) + 아군 빛 초월 피해 +22% (도산소옥·메이플 0티어)' },
  '065': { isCore: true, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['빛 각인 1개 부여','아군 HP 회복'], skills: ['수정반디의 춤','광체 연사','광휘의 비','치유의 미광'], stats70: [11452, 528, 34.3, 150, 264, 246, 338], note: '수정반디의 춤: 아군 회복 + 빛 각인 1개 부여' },
  '068': { isCore: true, tier: '0.5티어', innate: '의욕', shiny: '비범', keywords: ['번개(단일) 화력','아군 전원 번개 각인 1개 부여','자신 치명타 피해 증가(16초)'], skills: ['그림자숭이 연타 — 번개 연속 공격 + 자신 치명타 피해 증가(16초) + 아군 전원 번개 각인 1개 부여'], stats70: [9094, 587, 45.2, 150, 264, 292, 262], note: '번개(단일) 화력 · 그림자숭이 연타(번개 각인 1개 부여 + 자신 치피 16초) — 모르윈·루비 번개 파티 핵심 대안' },
  '070': { isCore: false, tier: '1.5티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['적 받는 어둠 피해 증가','특성: 강산성 체액(저주)'], skills: ['스모그개굴 핥기 — 어둠 연속 피해 + 적 어둠 받피증'], stats70: [12113, 322, 30.9, 150, 264, 246, 567], note: '어둠 보조 · 스모그개굴 핥기(적 받는 어둠 피해 증가) + 강산성 체액 저주' },
  '073': { isCore: true, tier: '0티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['바람 각인 1개 부여','아군 HP 회복','바람 아군 에너지 회복','선천: 응원/협조'], skills: ['폭풍의 음역 — 5초간 아군 회복 + 바람 아군 에너지 회복 + 바람 각인 1개 부여 (※ Q 회복기라 협동 공격 F로 영리한 두뇌 발동)'], stats70: [11587, 511, 34.9, 150, 264, 259, 402], note: '바람·번개 보조 · 폭풍의 음역(아군 회복 + 바람 각인 1 + 바람 에너지) · 멧사/성림자 0티어 각인 보조' },
  '075': { isCore: false, tier: '1.5티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['적 받는 번개 피해 증가','번개 치피 보조'], skills: ['둥실딩 특수 스킬 — 번개 피해 + 적 받는 번개 피해 증가'], stats70: [12113, 322, 30.9, 150, 264, 246, 567], note: '번개(단일) 보조 · 적 받는 번개 피해 +9% 디버프' },
  '077': { isCore: false, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['아군 HP 회복','지상 이동속도 탈것'], skills: ['몽실딩 회복 스킬 — 아군 전체 HP 회복'], stats70: [14958, 372, 31.4, 150, 264, 259, 462], note: '바람(단일) 회복 · 아군 회복 및 지상 고속 이동 탈것' },
  '080': { isCore: false, tier: '2티어', innate: '의욕', shiny: '비범', keywords: ['불 각인 1개 소모 초월 타격','초월 강도 +4.5%'], skills: ['폭염 짓밟기 — 불 각인 1개 소모해 초월 피해(Lv.1 1080.5%)'], stats70: [7335, 789, 58.9, 150, 264, 292, 157], note: '폭염 짓밟기: 불 각인 1개 소모 초월 타격 (불 각인 여유 파티용)' },
  '086': { isCore: true, tier: '1티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['아군 HP 회복','아군 전체 초월 강도 증가'], skills: ['에어볼 고속 운송','바람탄 난사','이중 돌풍탄','에어볼 일격','풍압'], stats70: [14242, 322, 30.9, 150, 264, 246, 460], note: '바람(단일) 보조 · 아군 회복 + 아군 전체 초월 강도 증가 (빛 각인 충분 시 메이플 대안)' },
  '091': { isCore: true, tier: '1티어', innate: '의욕', shiny: '비범', keywords: ['적 받는 땅 속성 피해 증가','특성: 심안(치피 +22%)'], skills: ['낫춤의 폭풍 — 땅 피해 + 적 받는 땅 속성 피해 증가'], stats70: [7335, 789, 58.9, 150, 264, 292, 115], note: '땅 화력 · 낫춤의 폭풍(적 받는 땅 피해 증가) + 심안(치피 +22%)' },
  '093': { isCore: false, tier: '1.5티어', innate: '의욕', shiny: '비범', keywords: ['어둠 각인 1개 소모 초월 타격','손실 HP 비례 추가 피해'], skills: ['어둠의 수확 — 어둠 각인 1개 소모 초월 피해'], stats70: [6359, 789, 58.9, 150, 264, 292, 115], note: '어둠·땅 화력 · 어둠 각인 1개 소모해 초월 피해 + 손실 HP 비례 피해' },
  '094': { isCore: false, tier: '1.5티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['적 받는 어둠 피해 증가','중독(방어무시 무속성 피해)'], skills: ['자욱한 안개 — 어둠 지속 피해 + 어둠 받피증 + 중독'], stats70: [8567, 686, 47.5, 150, 264, 246, 273], note: '어둠 보조 · 자욱한 안개(어둠 받피증 + 중독)' },
  '097': { isCore: false, tier: '1.5티어', innate: '의욕', shiny: '비범', keywords: ['번개 각인 1개 소모 초월 피해','특성: 따스한 솜털(스킬 피해 +80%)'], skills: ['과부하 방전 — 번개 피해 + 번개 각인 1개 소모 초월 피해'], stats70: [9584, 587, 45.2, 150, 264, 292, 304], note: '번개(단일) 화력 · 과부하 방전(번개 각인 1개 소모) + 스킬 피해 +80%' },
  '099': { isCore: true, tier: '0.5티어', innate: '야무짐', shiny: '영리한 두뇌', keywords: ['땅 각인 1개 부여','강인성 파괴치 528','고유 패시브 반암 갑옷(땅 아군 공증)'], skills: ['갑옷 돌격 — 자신 아머 파괴 효율 증가 + 땅 각인 1개 부여','반암 갑옷 — 땅 속성 아군 공격력 증가'], stats70: [12857, 334, 31.4, 150, 528, 259, 483], note: '땅(단일) 격파 · 갑옷 돌격(땅 각인 1개 + 아머 파괴) + 땅 아군 공증 (페페·노노 0티어)' },
  '108': { isCore: true, tier: '1티어', innate: '협조', shiny: '조바심', keywords: ['불 속성 유일 아군 전원 초월 강도 증가','불 각인 지원'], skills: ['블레이즈칠라 특수 스킬 — 아군 전원 초월 강도 증가 + 불 각인 지원'], stats70: [13004, 334, 31.4, 150, 264, 259, 578], note: '불·땅 보조 · 불 속성 유일 아군 전원 초월 강도 증가 버프' },
  '111': { isCore: false, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['적 공격력 감소(푸른 결정)','특성: 에너지 결정(아군 초월 강도 최대 +13%)'], skills: ['사파이널 회전 — 얼음 피해 + 푸른 결정(적 공깎)'], stats70: [11342, 511, 34.9, 150, 264, 259, 430], note: '얼음·땅 보조 · 사파이널 회전 + 스킬 시전마다 아군 초월 강도 +1.3%(최대 10중첩)' },
  '114': { isCore: true, tier: '1티어', innate: '의욕', shiny: '영리한 두뇌', keywords: ['적 받는 물 속성 피해 +9%(16초)','수면·비행 탈것'], skills: ['스타 만타 특수 스킬 — 물 다단 공격 + 적 물 받피증 +9%(16초)'], stats70: [9094, 587, 45.2, 150, 264, 292, 262], note: '물 화력 · 적 받는 물 속성 피해 +9%(16초) 디버프' },
  '116': { isCore: false, tier: '1.5티어', innate: '의욕', shiny: '비범', keywords: ['빛 각인 1개 소모 초월 피해'], skills: ['찬란한 별빛 — 빛 각인 1개 소모 초월 피해','광휘의 비','광체 추격'], stats70: [6359, 789, 58.9, 150, 264, 292, 115], note: '빛(단일) 화력 · 찬란한 별빛으로 빛 각인 1개 소모 초월 피해' },
  '118': { isCore: false, tier: '1.5티어', innate: '야무짐', shiny: '영리한 두뇌', keywords: ['적 받는 어둠 피해 증가','찢어발기는 발톱'], skills: ['그림자 짓누르기 — 어둠 피해 + 적 어둠 받피증'], stats70: [9192, 713, 48.6, 150, 396, 259, 189], note: '어둠(단일) 격파 · 그림자 짓누르기(적 받는 어둠 피해 증가)' },
  '121': { isCore: true, tier: '1티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['어둠 각인 1개 부여','어둠 아군 공격력 증가','저주 부여'], skills: ['넘실대는 음파 — 어둠 피해 + 어둠 아군 공격력 증가 + 아군 전원 어둠 각인 1개 부여'], stats70: [12760, 334, 31.4, 150, 264, 259, 578], note: '어둠(단일) 보조 · 넘실대는 음파(어둠 아군 공증 + 어둠 각인 1개 부여) · 치요/난향자 추천' },
  '123': { isCore: true, tier: '0.5티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['어둠 각인 1개 부여','파티 치명타 피해 최대 +15%(16초)'], skills: ['영혼 흡수 영역 — 어둠 각인 1개 부여 + 파티 치명타 피해 최대 +15%(16초)'], stats70: [11587, 511, 34.9, 150, 264, 259, 436], note: '어둠(단일) 보조 · 영혼 흡수 영역(어둠 각인 1개 + 파티 치피 최대 +15%) · 치요/범용 0.5티어' },
  '130': { isCore: true, tier: '1티어', innate: '의욕', shiny: '비범', keywords: ['땅 각인 1개 부여','열상(지속 피해) 부여'], skills: ['십자 습격 — 땅 피해 + 적 열상 부여 + 아군 전원 땅 각인 1개 부여'], stats70: [6359, 789, 58.9, 150, 264, 292, 115], note: '땅(단일) 화력 · 십자 습격(적 열상 + 아군 전원 땅 각인 1개 부여)' },
  '132': { isCore: true, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['불 각인 1개 부여','반격 실드 전개','방어 +28%'], skills: ['폭암 실드 — 불 피해 + 반격 실드 + 아군 전원 불 각인 1개 부여'], stats70: [14933, 314, 31.9, 150, 264, 273, 558], note: '불(단일) 보조 · 폭암 실드(반격 실드 + 불 각인 1개 부여)' },
  '134': { isCore: false, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['물 각인 1개 부여','도발','물 아군 방어력 증가'], skills: ['물결 분출 — 물 피해 + 도발 + 물 아군 방어 증가 + 물 각인 1개 부여'], stats70: [15438, 347, 31.9, 150, 264, 273, 503], note: '물(단일) 보조 · 물결 분출(도발 + 물 아군 방어 + 물 각인 1개 부여)' },
  '136': { isCore: true, tier: '0티어', innate: '야무짐', shiny: '비범', keywords: ['자신·파트너 빛 피해 +15%/치피 +15%(16초)','특성: 지혜로운 눈빛','샬레 1순위 종결'], skills: ['지혜로운 주먹 — 빛 연속 공격 + 영감 폭발(16초간 자신·파트너 빛 피증 +15%, 치피 +15%)'], stats70: [8579, 556, 42.6, 150, 396, 308, 232], note: '빛(단일) 보조 · 지혜로운 주먹(자신·파트너 빛 피증+15%, 치피+15%) — 샬레 종결 버프 파트너' },
  '138': { isCore: true, tier: '1티어', innate: '야무짐', shiny: '영리한 두뇌', keywords: ['아머 파괴 특화','아군 전원 물 피증 중첩당 +2.9%','60레벨 브루다 진화체'], skills: ['격랑의 충격 계열 — 아머 파괴 + 아군 전원 물 속성 피해 증가'], stats70: [12816, 530, 35.5, 150, 528, 273, 354], note: '물(단일) 격파 · 아머 파괴(528) + 아군 물 피증(중첩당 +2.9%) · 물 속성 파티(샬레·아비) 전용 격파 파츠' },
  '141': { isCore: false, tier: '1.5티어', innate: '협조', shiny: '조바심', keywords: ['아군 HP·에너지 회복','치명타율 증가'], skills: ['파종의 계절 — 밀 씨앗 5개 발사, 아군 HP·에너지 회복','활력의 곡물'], stats70: [14933, 386, 31.9, 150, 264, 273, 470], note: '나무·땅 회복 · 파종의 계절(아군 HP·에너지 회복)' },
  '147': { isCore: true, tier: '1티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['번개 각인 1개 부여','아군 전원 번개 피해 증가'], skills: ['라자 차지 — 전방 질주 번개 피해 + 번개 각인 1개 부여 + 번개 피증','트리플 썬더 빔','3연속 낙뢰'], stats70: [8839, 751, 45.7, 150, 396, 456, 180], note: '번개·땅 보조 · 라자 차지(번개 각인 1개 + 아군 번개 피증)' },
  '150': { isCore: true, tier: '0.5티어', innate: '야무짐', shiny: '영리한 두뇌', keywords: ['적 아머 파괴 취약성 +25%','특성: 인화성 체질(연소)'], skills: ['화염 구르기 — 불 돌진 피해 + 적 아머 파괴 취약성 +25%'], stats70: [10116, 751, 50.2, 150, 396, 279, 203], note: '불·땅 격파 · 화염 구르기(적 아머 파괴 취약성 +25%) · 보스 격파 독보적 디버퍼' },
  '153': { isCore: true, tier: '1티어', innate: '의욕', shiny: '비범', keywords: ['나무 각인 1개 소모','자신 치피 +9%(16초)','초월 강도 655'], skills: ['가시 영역 — 나무 각인 1개 소모해 자신 치피 +9% + 관통 씨앗 15발'], stats70: [8378, 609, 37.3, 150, 264, 655, 276], note: '나무 화력 · 가시 영역(나무 각인 1개 소모 치피 +9%) · 초월 강도 655' },
  '156': { isCore: true, tier: '0.5티어', innate: '의욕', shiny: '만능', keywords: ['아군 전원 물 각인 1개 부여','특성: 충전 연소(20초 치확+5% / 40초 +10%)','추천 반짝: 만능'], skills: ['패왕상어 특수 스킬 — 물·불 복합 폭딜 + 아군 전원 물 각인 1개 부여','충전 연소 — 20초 +5%, 40초 +10% 치확'], stats70: [6562, 819, 60.5, 150, 264, 308, 121], note: '물·불 화력 · 물 각인 1개 부여 + 시간 경과 치확(+5%/+10%) · 만능 반짝 종결 서브딜' },
  '159': { isCore: true, tier: '1티어', innate: '야무짐', shiny: '영리한 두뇌', keywords: ['적 어둠 아머 파괴 취약성 증가','침식의 불꽃(어둠/불 받피증 최대 10중첩)'], skills: ['지옥불 일섬 — 어둠 피해 + 적 어둠 아머 파괴 취약성 증가'], stats70: [6814, 819, 60.5, 150, 396, 308, 144], note: '어둠·불 격파 · 지옥불 일섬 + 침식의 불꽃(어둠/불 받피증)' },
  '162': { isCore: true, tier: '0.5티어', innate: '의욕', shiny: '비범', keywords: ['자신·땅 장착자 공격력 최대 +15%','공격력 854 / 초월 694','검투사·노련한 사냥꾼'], skills: ['뿔의 충격 — 키보 자신·땅 장착 캐릭터 공격력 증가 + 범위 땅 피해'], stats70: [5761, 854, 53.0, 150, 264, 694, 129], note: '땅(단일) 화력 · 뿔의 충격(땅 장착자 공증 최대 +15%) · 페페 종결 버프 파트너' },
  '164': { isCore: true, tier: '1티어', innate: '의욕', shiny: '비범', keywords: ['특성: 원소의 뿔(모든 속성 피해 +14%)','광역 번개 화력'], skills: ['썬더 파워 — 주변 광역 번개 피해'], stats70: [7664, 831, 61.1, 150, 264, 314, 146], note: '번개·땅 화력 · 원소의 뿔(모든 속성 피증 +14%) 고화력' },
  '167': { isCore: true, tier: '0.5티어', innate: '분위기 메이커', shiny: '영리한 두뇌', keywords: ['아군 전원 번개 각인 1개 부여','적 받는 번개 피해 증가(+9%, 16초)','특성: 원소 친화'], skills: ['번개섬격 — 번개 피해 + 적 받는 피해 증가 + 아군 전원 번개 각인 1개 부여'], stats70: [8882, 740, 49.8, 150, 264, 273, 298], note: '번개(단일) 보조 · 번개섬격(번개 각인 1개 + 받피증) — 번개·화염 파티 핵심 각인 보조' },
  '171': { isCore: true, tier: '0티어', innate: '거침없는 기세', innateGrade: '고유', uniqueInnate: true, shiny: '비범', keywords: ['바람 장착자 초월 강도 +13.5%','파티 바람 각인 1개 부여','선천: 거침없는 기세'], skills: ['팬텀플라이 특수 스킬 — 바람 장착자 초월 강도 +13.5% + 파티 바람 각인 1개 부여'], stats70: [12666, 553, 36.3, 150, 396, 290, 480], note: '바람·빛 화력 · 초월 강도 +13.5% + 바람 각인 1개 부여 — 도산소옥 0티어 종결' },
  '175': { isCore: true, tier: '0티어', innate: '의욕', shiny: '비범', keywords: ['공격력 854 / 치확 62.3% 최상위','열상 부여 + 그림자 춤(치피 +22%)','흡혈 7%'], skills: ['어둠의 습격','돌풍','어둠의 괴력','야성의 물어뜯기(흡혈 7%)','그림자 춤(열상 적 치피 +22%)'], stats70: [6806, 854, 62.3, 150, 264, 326, 129], note: '어둠·바람 화력 · 최상위 공격력(854)/치확(62.3%) + 고속 비행 · 치요 메인딜 0티어' },
  '177': { isCore: true, tier: '0.5티어', innate: '폭뢰의 전령', innateGrade: '고유', uniqueInnate: true, shiny: '비범', keywords: ['번개 아군 번개 피해 +14%(전도체)','번개 장착자 초월 치확 최대 +18%','아군 번개 각인 1개 부여'], skills: ['폭뢰 돌풍 — 번개 피해 + 번개 장착자 초월 치확 최대 +18%(16초) + 아군 번개 각인 1개 부여','전도체(번개 아군 피증 +14%)','고속 충전'], stats70: [6725, 842, 61.7, 150, 264, 320, 126], note: '번개·빛 화력 · 번개 피증 +14% + 초월 치확 +18% + 번개 각인 1개 — 번개 초월 딜러 전용 종결' },
  '180': { isCore: true, tier: '1티어', innate: '야무짐', shiny: '영리한 두뇌', keywords: ['얼음 각인 1개 부여','얼음 아군 아머 파괴 효율 +25%(16초)','강인성 파괴치 528'], skills: ['눈의 선율 — 얼음 아군 아머 파괴 효율 +25% + 얼음 창 7발 + 얼음 각인 1개 부여'], stats70: [12617, 546, 36.0, 150, 528, 284, 368], note: '얼음(단일) 격파 · 눈의 선율(얼음 아군 파괴 효율 +25% + 얼음 각인 1개)' },
  '183': { isCore: true, tier: '0티어', innate: '뜨거운 햇살', innateGrade: '고유', uniqueInnate: true, shiny: '영리한 두뇌', keywords: ['불 각인 1개 부여','인연 9중첩 불 피증 대폭 증가','고유 인자: 뜨거운 햇살(불 피증/치확/공 +5%)'], skills: ['진홍의 불길 — 불 피해 + 아군 전원 인연 스택(최대 9중첩 인연 결집 +5%) + 불 각인 1개 부여'], stats70: [12514, 546, 36.0, 150, 396, 284, 471], note: '불·바람 보조 · 진홍의 불길(불 각인 1개 + 아군 불 피증 중첩) · 불 파티 0티어' },
  '186': { isCore: true, tier: '0.5티어', innate: '의욕', shiny: '비범', keywords: ['자신·장착자 치확 +5%(16초)','풍압(바람 피해 +9%)','고유 인자 자유분방(바람 피증 +20%)'], skills: ['질풍의 깃털 — 바람 피해 + 자신·장착자 치명타율 +5%(16초)','풍압','하늘의 군주(방관 +18%)'], stats70: [7759, 842, 61.7, 150, 264, 320, 149], note: '바람·빛 화력 · 자신·장착자 바람 피해/치확 버프 (※ 초월딜러 일반 치확 미적용 주의)' },
  '192': { isCore: true, tier: '0.5티어', innate: '야무짐', shiny: '비범', keywords: ['벽옥의 격류(3514% 폭딜 + HP80%↑ 파괴효율 +25%)','심안(치피 +22%)','맑은 샘물(물 피증 +20%)'], skills: ['벽옥의 격류 — 다단 물 피해(3514%) + HP 80% 이상 시 아머 파괴 효율 +25%'], stats70: [7242, 842, 61.7, 150, 396, 357, 172], note: '물·나무 격파 · 벽옥의 격류(3514% 폭딜 + 파괴 효율 +25%) · 비행/지상 탈것' },
  '195': { isCore: true, tier: '0티어', innate: '의욕', shiny: '비범', keywords: ['자신·불 장착자 치확 최대 +16%/치피 +30%','용의 화염(특수 스킬 +54%)','고유 과열(불피증+10%/치피+15%)'], skills: ['용염 강림 — 자신·불 장착자 치확 최대 +16% / 치피 +30%(16초) + 불 연속 피해'], stats70: [5691, 842, 52.5, 150, 264, 681, 126], note: '불(단일) 화력 · 용염 강림(불 장착자 치확+16%/치피+30%) — 루비/불 폭발 딜러 0티어 종결' },
  '196': { isCore: true, tier: '0.5티어', innate: '협조', shiny: '조바심', keywords: ['아군 지속 회복(7.5초)','아군 공격력 최대 +15% / 방어력 +36%','파트너 부활(영원한 황금)'], skills: ['풍요의 영역 — 7.5초 아군 지속 회복 + 공격력 최대 +15% / 방어력 +36%','영원한 황금(파트너 쓰러짐 시 30% 부활)'], stats70: [16205, 408, 32.7, 150, 264, 295, 525], note: '나무·빛 회복 · 풍요의 영역(지속 힐 + 공+15%/방+36%) + 파트너 1회 부활' },
  '197': { isCore: true, tier: '0티어', innate: '자연 친화', innateGrade: '고유', uniqueInnate: true, shiny: '영리한 두뇌', keywords: ['아군 물·빛 피해 최대 +27%(Lv.5)','아군 전원 HP 회복','겹겹의 파도(+7%) / 열상·중독 면역'], skills: ['빛나는 샘 — 아군 전원 물·빛 속성 피해 최대 +27% + 아군 HP 회복','겹겹의 파도','고대의 혈통'], stats70: [16205, 367, 32.7, 150, 264, 295, 537], note: '물·빛 보조 · 빛나는 샘(물/빛 아군 피해 최대 +27% + 전체 힐) — 물·빛 파티 0티어 종결' },
  '198': { isCore: true, tier: '0.5티어', innate: '협조', shiny: '영리한 두뇌', keywords: ['아군 전원 얼음 각인 1개 부여','혹한의 위엄(얼음 취약 + 2초 빙결)','고유 인자 초전도체(초월 강도 +110)'], skills: ['난무하는 서리 — 얼음 송곳 범위 피해 + 아군 전원 얼음 각인 1개 부여','혹한의 위엄(5중첩 2초 빙결)'], stats70: [15147, 367, 32.7, 150, 264, 295, 513], note: '얼음(단일) 보조 · 난무하는 서리(얼음 각인 1개 + 얼음 취약/빙결) — 포획 불가 영롱알 전용' },
  '199': { isCore: true, tier: '0티어', innate: '별빛의 이끌림', innateGrade: '고유', uniqueInnate: true, shiny: '영리한 두뇌', keywords: ['어둠 아군 공격력 최대 +15%(16초)','Dark Nebula(어둠 받피증 최대 10중첩)','고유 인자 에너지 회복 +19%'], skills: ['성운 연사 — Dark Nebula(중첩당 어둠 받피증 최대 1.6%×10) + 어둠 아군 공격력 최대 +15%'], stats70: [8992, 751, 50.2, 150, 264, 279, 304], note: '어둠·번개 보조 · 성운 연사(어둠 공증 +15% + 어둠 받피증) — 치요·난향자 어둠 파티 0티어' },
  '200': { isCore: true, tier: '0티어', innate: '쾌락주의', innateGrade: '고유', uniqueInnate: true, shiny: '영리한 두뇌', keywords: ['1회 시전 빛 각인 2개 부여(유일!)','고유 인자 쾌락주의(주는 피해 +25%)'], skills: ['보송 폭탄 — 1회 시전으로 아군 전원에게 빛 각인 2개 즉시 부여','에너지 스타','빛의 돌풍'], stats70: [13792, 431, 43.0, 150, 264, 314, 349], note: '빛·불 보조 · 보송 폭탄(1회 시전 빛 각인 2개 부여 — 전체 215종 중 유일!)' },
};

function defaultStats70(
  role: KiboOfficialRole,
  num: number
): [number, number, number, number, number, number, number] {
  const s = (num % 15) * 12;
  if (role === '화력') {
    return [6800 + s * 8, 690 + Math.round(s * 0.6), Number((48 + (num % 10)).toFixed(1)), 150, 264, 240 + Math.round(s * 0.4), 120 + Math.round(s * 0.5)];
  }
  if (role === '격파') {
    return [10200 + s * 10, 490 + Math.round(s * 0.5), Number((35 + (num % 7)).toFixed(1)), 150, 396, 230 + Math.round(s * 0.4), 290 + Math.round(s * 0.7)];
  }
  if (role === '회복') {
    return [12400 + s * 10, 340 + Math.round(s * 0.4), Number((30 + (num % 5)).toFixed(1)), 150, 264, 210 + Math.round(s * 0.3), 360 + Math.round(s * 0.8)];
  }
  return [11200 + s * 10, 420 + Math.round(s * 0.5), Number((33 + (num % 6)).toFixed(1)), 150, 264, 230 + Math.round(s * 0.4), 340 + Math.round(s * 0.8)];
}

function scaleStats100(
  s70: [number, number, number, number, number, number, number]
): [number, number, number, number, number, number, number] {
  return [
    Math.round(s70[0] * 1.332),
    Math.round(s70[1] * 1.558),
    s70[2],
    150,
    s70[4],
    Math.round(s70[5] * 1.368),
    Math.round(s70[6] * 1.33),
  ];
}

const builtKibos: Kibo[] = [];
KIBO_NAMES_200.forEach((name, idx) => {
  const num = idx + 1;
  const code = String(num).padStart(3, '0');
  const rule = getLineRule(num);
  const spec = VERIFIED_KIBO_SPECS[code] || {};
  const attrs = rule[2];
  const officialRole = rule[3];
  const tacticalRole = rule[4];
  const subRoles = rule[5];
  const targetScope = rule[6];
  const markEffect = rule[7];
  const isFinal = num === rule[1];
  const s70 = spec.stats70 || defaultStats70(officialRole, num);

  builtKibos.push({
    code,
    no: code,
    numOrder: num,
    name,
    attrs,
    mainAttr: attrs[0],
    officialRole,
    role: officialRole,
    tacticalRole,
    subRoles,
    targetScope,
    markEffect,
    keywords: spec.keywords || [`${attrs.join('·')} ${officialRole}`, markEffect !== '없음' ? markEffect : targetScope],
    isCore: !!spec.isCore,
    isFinal,
    tier: spec.tier || (isFinal ? '2티어' : '육성전'),
    tags: spec.keywords ? spec.keywords.slice(0, 3) : [],
    skills: spec.skills || null,
    innate:
      spec.innate ||
      (officialRole === '보조' || officialRole === '회복' ? '협조' : officialRole === '격파' ? '야무짐' : '의욕'),
    innateGrade: spec.innateGrade || '희귀',
    uniqueInnate: !!spec.uniqueInnate,
    shiny:
      spec.shiny ||
      (officialRole === '보조' || officialRole === '격파' ? '영리한 두뇌' : officialRole === '회복' ? '단호' : '비범'),
    stats70: s70,
    stats100: scaleStats100(s70),
    note: spec.note || `${attrs.join('·')} 속성 ${officialRole} (${targetScope}${markEffect !== '없음' ? ' · ' + markEffect : ''})`,
  });

  PARTNER_VARIANTS.filter((pv) => pv.after === num).forEach((pv, vi) => {
    builtKibos.push({
      code: pv.code,
      no: pv.code,
      numOrder: num + (vi + 1) * 0.1,
      name: pv.name,
      attrs: pv.attrs,
      mainAttr: pv.attrs[0],
      officialRole: pv.role,
      role: pv.role,
      tacticalRole: pv.tacticalRole,
      subRoles: pv.subRoles || [],
      targetScope: pv.targetScope,
      markEffect: pv.markEffect || '없음',
      keywords: pv.keywords || [],
      isCore: ['054A', '061A', '083B', '116A', '165A', '166A', '200A'].includes(pv.code),
      isFinal: true,
      tier: pv.tier || '1.5티어',
      tags: ['특수·파트너'],
      skills: pv.skills || null,
      innate: pv.role === '보조' || pv.role === '회복' ? '협조' : pv.role === '격파' ? '야무짐' : '의욕',
      innateGrade: '희귀',
      uniqueInnate: false,
      shiny: pv.role === '보조' || pv.role === '격파' ? '영리한 두뇌' : '비범',
      stats70: pv.stats70,
      stats100: scaleStats100(pv.stats70),
      note: `${pv.attrs.join('·')} · ${(pv.keywords || []).join(' · ')}`,
    });
  });
});

export const KIBOS: Kibo[] = builtKibos;

export function getKibo(no: string | number | null | undefined): Kibo | null {
  if (no === null || no === undefined || no === '') return null;
  const raw = String(no).trim().toUpperCase();
  const padded = /^\d+$/.test(raw)
    ? raw.padStart(3, '0')
    : raw.replace(/^(\d+)([A-Z])$/, (_, d: string, a: string) => d.padStart(3, '0') + a);
  return KIBOS.find((k) => k.code === padded || k.code === raw) || null;
}

export const ROLE_SHINY_MATRIX: Record<KiboOfficialRole, string[]> = {
  화력: ['만능', '비범', '치밀', '기발한 생각', '천하장사', '행운'],
  격파: ['영리한 두뇌', '만능', '조바심', '단호', '치밀', '비범'],
  보조: ['영리한 두뇌', '조바심', '단호', '행운', '비범'],
  회복: ['활력 가득', '단호', '기발한 생각', '천하장사', '비범'],
};

export interface InnateGeneDef {
  id: string;
  role: string;
  effect: string;
  uniqueOnly: boolean;
}

export const COMMON_INNATE_LIST: InnateGeneDef[] = [
  { id: '거침없는 기세', role: '고유/화력', effect: '팬텀플라이 계열 선천 인자 · 초월 피해 및 바람 시너지 강화', uniqueOnly: true },
  { id: '폭뢰의 전령', role: '고유/화력', effect: '체인맨티스 고유 인자 · 번개 각인 시 16초간 공격력 +13.5%', uniqueOnly: true },
  { id: '뜨거운 햇살', role: '고유/보조', effect: '몽화미호 고유 인자 · 파티 전체 불 피증/치확/공격력 +5%', uniqueOnly: true },
  { id: '별빛의 이끌림', role: '고유/보조', effect: '네뷸라 이온 고유 인자 · 특수 스킬 후 16초간 에너지 회복 +19%', uniqueOnly: true },
  { id: '쾌락주의', role: '고유/보조', effect: '보송 브리니 고유 인자 · 주는 피해 +25%, 방어력 -4.2%', uniqueOnly: true },
  { id: '자연 친화', role: '고유/보조', effect: '아마르티아 고유 인자 · 방어력 +10% 및 생존 보조', uniqueOnly: true },
  { id: '협조', role: '보조/회복', effect: '초월 피해 +12% · 사운드킹개굴·악소로드 등 핵심 서포터 선천', uniqueOnly: false },
  { id: '응원', role: '보조', effect: '초월 강도 +5% / 초월 치명타율 +6%(10초) · 사운드킹개굴 핵심 선천', uniqueOnly: false },
  { id: '분위기 메이커', role: '보조', effect: '파티 시너지 및 각인·스킬 회전 효율 강화 (썬더페더 핵심)', uniqueOnly: false },
  { id: '의욕', role: '화력', effect: '키보 자체 공격력 및 화력 계수 강화', uniqueOnly: false },
  { id: '야무짐', role: '격파/보조', effect: '아머 파괴 및 공방 밸런스 보강 (골든 아루비·반갑수 핵심)', uniqueOnly: false },
];

export const INNATE_MAP: Record<string, InnateGeneDef> = Object.fromEntries(
  COMMON_INNATE_LIST.map((x) => [x.id, x])
);

export interface ShinyGeneDef {
  id: string;
  roles: KiboOfficialRole[];
  effect: string;
}

export const SHINY_DEFS: ShinyGeneDef[] = [
  { id: '영리한 두뇌', roles: ['격파', '보조'], effect: '적중 시 10초간 적이 받는 모든 속성 피해 +15% (격파·보조 드랍 · 파티당 1기 중첩 불가)' },
  { id: '만능', roles: ['화력', '격파'], effect: '키보 입히는 모든 속성 피해 증가 + 받는 모든 속성 피해 감소 (패왕상어·화력 종결)' },
  { id: '비범', roles: ['화력', '격파', '보조', '회복'], effect: '키보 자체 공격력·화력 대폭 상승 (메인 화력 키보 종결)' },
  { id: '조바심', roles: ['격파', '보조'], effect: '키보 스킬·각인 회전율(쿨타임) 단축 (영리한 두뇌 외 서포터 1순위)' },
  { id: '단호', roles: ['격파', '보조', '회복'], effect: '강인성 파괴·생존 및 안정성 강화' },
  { id: '치밀', roles: ['화력', '격파'], effect: '치명타 확률 및 정밀 화력 보강' },
  { id: '기발한 생각', roles: ['화력', '회복'], effect: '초월 강도 및 특수 스킬 효율 강화' },
  { id: '천하장사', roles: ['화력', '회복'], effect: '공격력 및 최대 HP 동시 상승' },
  { id: '활력 가득', roles: ['회복'], effect: '아군 치유량 및 생존 지원 극대화 (회복 전용)' },
  { id: '행운', roles: ['화력', '보조'], effect: '치명타 확률 및 부가 능력치 보정' },
  { id: '없음', roles: ['화력', '격파', '보조', '회복'], effect: '반짝 인자 미장착 상태' },
];

export const SHINY_MAP: Record<string, ShinyGeneDef> = Object.fromEntries(
  SHINY_DEFS.map((x) => [x.id, x])
);

export interface AcquiredGeneDef {
  id: string;
  effect: string;
}

export const ACQUIRED_DEFS: AcquiredGeneDef[] = [
  { id: '용맹', effect: '공격력 증가 — 화력·서브딜 최우선' },
  { id: '예리', effect: '치명타 확률·피해 증가 — 메인딜 핵심' },
  { id: '통찰력', effect: '초월 강도 증가 — 각인 폭발 화력 강화' },
  { id: '민첩', effect: '치명타율 및 행동 회전율 상승' },
  { id: '성실', effect: '서포트 효율·안정성 균형 증가' },
  { id: '친근', effect: '협동 공격·아군 보조 효율 강화' },
  { id: '자상', effect: '아군 회복량·지원 능력 증가' },
  { id: '쾌활', effect: '에너지 회복·유틸 회전 보조' },
  { id: '끈기', effect: '생존력·지구력·지속전 내구 강화' },
  { id: '건장', effect: '최대 HP 및 방어력 대폭 증가' },
  { id: '당당', effect: '공방 밸런스 및 안정적 피해 보강' },
  { id: '순박', effect: '기본 능력치 소폭 보조' },
];

export const ACQ_MAP: Record<string, AcquiredGeneDef> = Object.fromEntries(
  ACQUIRED_DEFS.map((x) => [x.id, x])
);
