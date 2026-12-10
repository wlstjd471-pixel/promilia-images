import type { Character, MainDuo } from '../types/promilia';

/**
 * 2026년 11월 말 ~ 12월 초 실전 메타(직접 피해 vs 초월 피해 스케일링 변화) 및
 * 공식 스킬·각인 시너지를 객관적으로 반영한 24인 캐릭터 데이터
 */
export const CHARACTERS: Character[] = [
  {
    id: 'ruby', name: '루비', rarity: '5★ 상시', role: '맹공', dmgType: '폭발',
    mainAttr: '불', subAttr: '번개', baseTier: '0티어', score: 99,
    faction: '로지니아 연방', race: '지혜 종족',
    desc: '루노난(루비·난향자·노노 2돌) 파괴덱으로 도산소옥 국룰 딜량 추월 · 0티어 승격',
    skillSummary: '불 각인 소모 10초 무한 탄약 강화 평타·직접 폭딜 · 그로기 「맹렬한 추격」·치명타 화력 극대화',
    metaNote: '12/09 파괴덱 밸런스 이슈 반영 0티어 승격 · 난향자+노노(2돌) 조합이 맹렬한 추격 6중첩과 비초월 직접 피해 시너지로 도산소옥 국룰 단일 보스 딜량을 추월',
    need: ['불', '번개'], supply: ['불'], bestKibos: ['195', '183', '116A'],
  },
  {
    id: 'dosansook', name: '도산소옥', rarity: '5★ 한정', role: '맹공', dmgType: '초월',
    mainAttr: '바람', subAttr: '빛', baseTier: '0티어', score: 99,
    faction: '청화향', race: '호인족',
    desc: '바람3+빛3 각인 동시 소모 · 다수전·범용 최정상 초월 0티어 메인딜러',
    skillSummary: '원거리 부적 차지 + 성진기 「청화 비술」로 바람·빛 각인 동시 소비 광역 초월 폭딜',
    metaNote: '1.0 전반부 한정 0티어 · 다수전·광역·범용 최정상이나, 초월 배율 하향 및 파괴 디버프(맹렬한 추격) 미적용 구조로 12/09 노노 2돌 파괴덱과 단일 보스 DPS 밸런스 논란 진행 중',
    need: ['바람', '빛'], supply: ['바람'], bestKibos: ['171', '186', '054'],
  },
  {
    id: 'shalle', name: '샬레', rarity: '5★ 상시', role: '폭발', dmgType: '폭발',
    mainAttr: '물', subAttr: '빛', baseTier: '0티어', score: 98,
    faction: '아발리안', race: '하이엘프',
    desc: '직접 피해 치명타 고점 + 자체 몹몰이 · 12월 초 재평가 0티어 메인딜러',
    skillSummary: '물·빛 각인 2+ 조건 강화 투창으로 광역 몹몰이 및 치명타·공격력 비례 직접 폭발 피해 전개',
    metaNote: '12월 초 고레벨·치명타 세팅 정착과 함께 직접 피해 고점이 부각되며 상시 최상위 0티어로 도약 (아비+루루카 / 루루카+애니스)',
    need: ['물', '빛'], supply: ['물'], bestKibos: ['136', '165A', '197'],
  },
  {
    id: 'starborn', name: '성림자', rarity: '5★ 배포', role: '증폭', dmgType: '보조',
    mainAttr: '무', subAttr: null, baseTier: '0티어', score: 98,
    faction: '자유세력', race: '주인공',
    desc: '직전 획득 각인 복제 + 방어 관통·공증 · 초월/직접 피해 양대 메타 0티어',
    skillSummary: '직전 생성된 속성 각인 즉시 복제 + 파티 공격력·방어 관통·전체 속성 피해 증가 부여',
    metaNote: '도산소옥 단일 보스 종결(메이플+성림자)부터 루비·치요 등 직접 피해 파티까지 전 구간 필수 0티어 증폭기',
    need: [], supply: ['바람', '빛', '번개', '물', '불', '어둠', '땅'], bestKibos: ['073', '156', '062'],
  },
  {
    id: 'luruka', name: '루루카', rarity: '5★ 상시', role: '부여', dmgType: '보조',
    mainAttr: '물', subAttr: '얼음', baseTier: '0티어', score: 98,
    faction: '샤루루 마을', race: '수인족',
    desc: '방깎 + 치명타 확률/피해 + 도발 + 광역 회복 · 직접 피해 메타 핵심 0티어',
    skillSummary: '별빛 찬가로 적 방어력 감소 및 아군 치명타 확률·피해 대폭 상승, 궁극기 광역 회복·도발',
    metaNote: '치명타 효율이 극대화되는 12월 초 직접 피해 메타(샬레·루비·치요)의 핵심 축이자 범용 0티어 힐러·버퍼',
    need: [], supply: ['물', '얼음'], bestKibos: ['197', '200', '073'],
  },
  {
    id: 'metsa', name: '멧사', rarity: '5★ 상시', role: '부여', dmgType: '보조',
    mainAttr: '나무', subAttr: '바람', baseTier: '0티어', score: 98,
    faction: '로스 레인스', race: '우드엘프',
    desc: '바람·나무 각인 + 광역 몹몰이 + 방깎 + 회복 0티어 핵심 서포터',
    skillSummary: '자연 결계 몹몰이·파티 전체 회복 및 바람/나무 속성 피해 증가 + 방어력 감소 부여',
    metaNote: '희소 나무 속성 보유 + 도산소옥 다수전·범용 0티어 파트너 · 다파티 콘텐츠 최우선 영입 서포터',
    need: [], supply: ['바람', '나무'], bestKibos: ['073', '003', '196'],
  },
  {
    id: 'chiyo', name: '미나모토 치요', rarity: '5★ 12/17', role: '폭발', dmgType: '폭발',
    mainAttr: '어둠', subAttr: null, baseTier: '0.5티어', score: 95,
    faction: '유기도', race: '귀인족',
    desc: '12/17 후반부 한정 · 「업화」+「귀수」 연계 어둠 직접 폭발 메인딜러',
    skillSummary: '특수 자원 「업화」 누적 후 「귀수」 소환 발도술로 초고속 어둠 다단 직접 폭딜 전개',
    metaNote: '12/17 「월하가인」 픽업 예정 · 치명타·방깎 효율이 높은 직접 폭발 구조로 난향자+루루카 조합 주목',
    need: ['어둠'], supply: ['어둠'], bestKibos: ['175', '199', '123'],
  },
  {
    id: 'nono', name: '노노', rarity: '4★ 배포', role: '파괴', dmgType: '격파',
    mainAttr: '땅', subAttr: null, baseTier: '0.5티어', score: 96,
    faction: '무소속', race: '파미족',
    desc: '2돌 시 교대 땅 각인 2개 자급자족 · 원사이클 그로기+맹렬한 추격 6중첩 0.5티어(2돌)',
    skillSummary: '중량 해머 3단계 차지 강공격 + 2돌파 교대 땅 각인 2개 즉시 수급으로 원사이클 아머 파괴 및 「맹렬한 추격」 6중첩 부여',
    metaNote: '12/09 파괴덱 밸런스 이슈의 핵심("4성의 천외천") · 예열 없이 단독 아머 파괴와 맹렬한 추격 6중첩을 완성해 루노난 0티어 파괴덱의 필수 엔진으로 수직 상승',
    need: ['땅'], supply: ['땅'], bestKibos: ['099', '150', '130'],
  },
  {
    id: 'nanhyangja', name: '난향자', rarity: '5★ 상시', role: '증폭', dmgType: '보조',
    mainAttr: '얼음', subAttr: '어둠', baseTier: '0.5티어', score: 95,
    faction: '진 왕조', race: '지혜 종족',
    desc: '초단기 온필드 목관 소환·파티 피증 · 루노난 파괴덱 0티어 & 치요 핵심 0.5티어',
    skillSummary: '짧은 온필드로 목관 소환·강화해 어둠·얼음 각인 수급 + 파티 전체 속성·피해 증가 증폭 버프 공급',
    metaNote: '12/09 「루비+난향자+노노 2돌(루노난)」 파괴덱이 도산소옥 국룰 딜량을 추월하며 0.5티어 승격 · 짧은 온필드 고효율 버프로 12/17 미나모토 치요 핵심 파츠로도 최상위',
    need: [], supply: ['어둠', '얼음'], bestKibos: ['199', '123', '180'],
  },
  {
    id: 'maple', name: '메이플', rarity: '4★', role: '증폭', dmgType: '보조',
    mainAttr: '빛', subAttr: '나무', baseTier: '0.5티어', score: 94,
    faction: '플리스 성방', race: '수인족',
    desc: '초고속 빛 각인 수급 + 초월 강도 마법진 · 도산소옥 대체 불가 0.5티어 증폭',
    skillSummary: '성광 마법진 전개로 빛 각인 고속 누적 + 온필드 아군 초월 강도·속성 피해 증폭',
    metaNote: '도산소옥 파티에서는 0티어급 필수 파츠이며, 전 파티 범용성 기준 객관적 0.5티어 (악소로드·보송 브리니 추천)',
    need: [], supply: ['빛', '나무'], bestKibos: ['062', '200', '086'],
  },
  {
    id: 'abby', name: '아비', rarity: '5★ 상시', role: '파괴', dmgType: '격파',
    mainAttr: '물', subAttr: '나무', baseTier: '0.5티어', score: 93,
    faction: '로스 레인스', race: '용인족',
    desc: '최상위 아머 격파 + 궁극기 방깎 · 변화의 고리 핵심 0.5티어 브레이커',
    skillSummary: '고배율 강인성 파괴 연타 + 궁극기 광역 방어력 감소로 보스 그로기 극딜 타이밍 창출',
    metaNote: '샬레 0티어 물 폭발 파티 핵심 격파 파트너 · 12월 고난도 보스 격파 가치 상승 (※ 1슬롯 메인딜 배치 비권장)',
    need: ['물'], supply: ['물', '나무'], bestKibos: ['192', '138', '009'],
  },
  {
    id: 'anais', name: '애니스', rarity: '4★ 배포', role: '부여', dmgType: '보조',
    mainAttr: '빛', subAttr: '땅', baseTier: '0.5티어', score: 92,
    faction: '플리스 성방', race: '수인족',
    desc: '전체 회복 + 공격력/강공격 버프 + 빛 각인 · 다파티 필수 0.5티어 힐러',
    skillSummary: '파티 전체 즉시 회복 + 공격력·강공격 피해 증가 + 빛/땅 각인 보조 제공',
    metaNote: '샬레+루루카+애니스 실전 조합과 변화의 고리 2~3파티 힐러·공증 요원으로 가치가 크게 상승한 4성 핵심',
    need: [], supply: ['빛', '땅'], bestKibos: ['062', '196', '065'],
  },
  {
    id: 'morwyn', name: '모르윈', rarity: '5★ 상시', role: '맹공', dmgType: '초월',
    mainAttr: '번개', subAttr: '바람', baseTier: '1티어', score: 90,
    faction: '아발리안', race: '하이엘프',
    desc: '번개+바람 고속 연계 초월 딜러 · 미티 의존도·후반 스케일링 반영 1티어',
    skillSummary: '전격 창술 고속 연계와 번개·바람 각인 동시 소모 초월 일격으로 단일 보스 지속 딜링',
    metaNote: '12월 초 초월 피해 후반 치명타 스케일링 한계와 높은 각인(미티) 의존도를 객관 반영해 1티어로 조정 · 번개 약점 보스전 유효',
    need: ['번개', '바람'], supply: ['번개'], bestKibos: ['177', '166A', '068'],
  },
  {
    id: 'mitty', name: '미티', rarity: '4★', role: '증폭', dmgType: '보조',
    mainAttr: '번개', subAttr: null, baseTier: '1티어', score: 89,
    faction: '거스트폴', race: '수인족',
    desc: '번개 단일 고속 각인 + 교대 아군 폭딜 증폭 · 번개/불 1티어 서포터',
    skillSummary: '전격 코일 전개로 번개 각인 고속 공급 + 직후 교대 등장 캐릭터 피해량 대폭 증가',
    metaNote: '모르윈·루비 파티의 번개 각인 사이클을 책임지는 고효율 4성 증폭 요원',
    need: [], supply: ['번개'], bestKibos: ['167', '048', '068'],
  },
  {
    id: 'paranta', name: '파란타', rarity: '5★ 상시', role: '파괴', dmgType: '격파',
    mainAttr: '바람', subAttr: '번개', baseTier: '1티어', score: 88,
    faction: '거스트폴', race: '수인족',
    desc: '장병기 고속 아머 격파 + 교대 치명타 피해 버프 · 노노 2돌 대체 5★ 파괴 1티어',
    skillSummary: '바람·번개 장병기 연속 추격으로 보스 아머 삭감 + 파괴 시 받피증 및 다음 교대 메인딜러 치명타 피해 버프 전달',
    metaNote: '우수한 5★ 파괴 브레이커로 루비+난향자+파란타 파괴덱 대체재로 활용되나, 무예열 자급자족인 노노(2돌)의 회전율 이슈가 부각되며 객관적 1티어 평가',
    need: ['바람'], supply: ['바람', '번개'], bestKibos: ['054', '073', '167'],
  },
  {
    id: 'cassibell', name: '캐시벨', rarity: '5★ 상시', role: '파괴', dmgType: '격파',
    mainAttr: '번개', subAttr: '어둠', baseTier: '1티어', score: 87,
    faction: '플리스 성방', race: '수인족',
    desc: '번개·어둠 아머 파괴 + 파티 파괴 효율 +30% · 보스 기믹 1티어 브레이커',
    skillSummary: '번개·어둠 복합 강타로 보스 실드 신속 파괴 + 파티 전체 파괴 효율 +30% 패시브',
    metaNote: '변화의 고리 다파티 보스 실드 파훼 및 치요/모르윈 파티 전략 격파 요원으로 평가 상승',
    need: ['번개', '어둠'], supply: ['번개', '어둠'], bestKibos: ['167', '159', '121'],
  },
  {
    id: 'pepe', name: '페페', rarity: '5★ 배포', role: '폭발', dmgType: '폭발',
    mainAttr: '땅', subAttr: '빛', baseTier: '1.5티어', score: 84,
    faction: '경화주', race: '파미족',
    desc: '7일 초보자 임무 무료 5★ · 초중반 다수전 우수, 후반 고점 한계 1.5티어',
    skillSummary: '땅·빛 각인 기반 중력 몹몰이 + 각성 강공격 일격으로 초반~중반 다수전 제압',
    metaNote: '초반 무료 5★로 육성 가성비는 우수하나, 12월 엔드 콘텐츠(변화의 고리) 딜 고점은 샬레·루비·모르윈 대비 낮아 1.5티어 평가',
    need: ['땅', '빛'], supply: ['땅'], bestKibos: ['162', '136', '091'],
  },
  {
    id: 'hanyoyo', name: '한요요', rarity: '4★', role: '증폭', dmgType: '보조',
    mainAttr: '불', subAttr: '나무', baseTier: '1.5티어', score: 84,
    faction: '경화주', race: '지혜 종족',
    desc: '불 각인 고속 수급 + 폭죽 기폭 초월 강도 +24% 화염 전문 증폭',
    skillSummary: '폭죽 설치 및 기폭 연계로 불 각인 공급 + 파티 초월 강도 +24% 증폭 버프 부여',
    metaNote: '루비·테라라 불 속성 파티의 전문 증폭기 (루비가 범용 치명타 서포터를 쓸 수 있어 필수도는 완화)',
    need: [], supply: ['불', '나무'], bestKibos: ['183', '015', '108'],
  },
  {
    id: 'pengpeng', name: '펭펭', rarity: '4★', role: '증폭', dmgType: '보조',
    mainAttr: '불', subAttr: '땅', baseTier: '1.5티어', score: 83,
    faction: '경화주', race: '파미족',
    desc: '불·땅 각인 수급 + 강공격·속성 피증 (1돌파 시 효율 급상승)',
    skillSummary: '불·땅 각인 동시 공급 + 땅/불 속성 피해 증가 및 강공격 화력 증폭 지원',
    metaNote: '페페(땅 폭발) 파티 핵심 파트너 · 1돌파 달성 시 버프 유지력과 효율이 크게 상승',
    need: [], supply: ['불', '땅'], bestKibos: ['130', '099', '091'],
  },
  {
    id: 'kataru', name: '카타루', rarity: '4★', role: '부여', dmgType: '보조',
    mainAttr: '땅', subAttr: '불', baseTier: '1.5티어', score: 83,
    faction: '샤루루 마을', race: '수인족',
    desc: '교대 아군 고내구 보호막 + 경직 저항 + 적 받피증 생존 특화 서포터',
    skillSummary: '교대 등장 아군에게 높은 내구도의 보호막과 경직 저항 제공 + 적 받는 피해 증가 디버프',
    metaNote: '고난도 보스 패턴 중 딜 끊김이 치명적인 근접 딜러(모르윈·루비·테라라) 안정성 보강으로 재평가',
    need: [], supply: ['땅', '불'], bestKibos: ['058', '196', '132'],
  },
  {
    id: 'terara', name: '테라라', rarity: '4★', role: '맹공', dmgType: '초월',
    mainAttr: '불', subAttr: '바람', baseTier: '2티어', score: 78,
    faction: '샤루루 마을', race: '수인족',
    desc: '염무 자힐·강인함 기반 화염 근접 맹공 딜러',
    skillSummary: '염무 상태 진입 시 자체 회복·경직 저항을 얻고 불·바람 각인 소모 근접 연타',
    metaNote: '초반 화염 메인딜러 공백기 대체용 · 5★ 딜러 영입 전 스토리·탐험에서 준수',
    need: ['불', '바람'], supply: ['불'], bestKibos: ['195', '183', '006'],
  },
  {
    id: 'luojing', name: '낙경', rarity: 'CBT 예정', role: '부여', dmgType: '보조',
    mainAttr: '물', subAttr: null, baseTier: '2티어', score: 78,
    faction: '진 왕조', race: '용인족',
    desc: '물 단일 · CBT 물 각인·공방 버프 서포터 (정식 오픈 미출시)',
    skillSummary: 'CBT 기준 물 각인 수급 + 아군 공격력·방어력 균형 버프 지원 (정식 스펙 변동 가능)',
    metaNote: '정식 오픈 1.0 로스터 미출시 상태 · 향후 업데이트 시 물 파티 보조 후보로 주목',
    need: [], supply: ['물'], bestKibos: ['197', '034', '134'],
  },
  {
    id: 'lily', name: '릴리', rarity: '4★', role: '증폭', dmgType: '보조',
    mainAttr: '바람', subAttr: null, baseTier: '2티어', score: 77,
    faction: '로지아 제국', race: '지혜 종족',
    desc: '바람 단일 각인 수급 + 바람 피증 20% + 방어 보조 서포터',
    skillSummary: '바람 각인 단독 공급 및 바람 속성 피해 20% 증가 + 아군 방어 보조 효과',
    metaNote: '멧사·성림자가 없을 때 도산소옥/심포리아 파티의 바람 각인 셔틀 대체 요원',
    need: [], supply: ['바람'], bestKibos: ['073', '025', '042'],
  },
  {
    id: 'symphoria', name: '심포리아', rarity: '4★ 배포', role: '맹공', dmgType: '초월',
    mainAttr: '바람', subAttr: '나무', baseTier: '2.5티어', score: 73,
    faction: '로스 레인스', race: '우드엘프',
    desc: '소환수 루미 연계 · 초반 튜토리얼 배포 바람/나무 원거리 딜러',
    skillSummary: '소환수 루미 협동 사격과 바람·나무 각인 소모로 원거리 초월 피해 발동',
    metaNote: '초반 입문 궁수로 조작은 쾌적하나 후반 딜 상한이 낮아 5★ 딜러 확보 후 교체 권장',
    need: ['바람', '나무'], supply: ['바람', '나무'], bestKibos: ['171', '153', '003'],
  },
];

// 오직 맹공·폭발 메인딜러 역할군만 1슬롯 빠른 선택에 배치
export const QUICK_MAIN_IDS: string[] = [
  'ruby', 'dosansook', 'shalle', 'chiyo', 'morwyn', 'pepe', 'terara', 'symphoria',
];

export const DEFAULT_OWNED: string[] = [
  'ruby', 'dosansook', 'shalle', 'starborn', 'luruka', 'metsa', 'nono', 'nanhyangja',
  'paranta', 'maple', 'abby', 'anais', 'morwyn', 'mitty', 'pepe', 'hanyoyo',
];

export const MAIN_DUOS: Record<string, MainDuo[]> = {
  dosansook: [
    {
      s2: 'maple', s3: 'metsa', tier: '0티어',
      kibos: ['171', '062', '073'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '도산소옥(팬텀플라이·초월강도+바람각인1) + 메이플(악소로드·공증+빛각인1) + 멧사(사운드킹개굴·바람각인1+몹몰이/회복) 다수전·범용 0티어 종결',
    },
    {
      s2: 'maple', s3: 'starborn', tier: '0티어',
      kibos: ['171', '200', '073'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '단일 보스전 0티어 최고점: 메이플 [보송 브리니(빛 각인 2개)] + 성림자 [사운드킹개굴(바람 각인 복제+방관·공증)]',
    },
    {
      s2: 'starborn', s3: 'anais', tier: '0.5티어',
      kibos: ['171', '073', '062'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '무과금 실전 조합: 성림자(사운드킹개굴·바람각인 복제) + 애니스(악소로드·빛각인1+공증/전체 회복)',
    },
  ],
  shalle: [
    {
      s2: 'abby', s3: 'luruka', tier: '0티어',
      kibos: ['136', '192', '197'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '샬레(골든 아루비·빛피증15%/치피15%) + 아비(엘리뇽·고화력 아머 격파+방깎) + 루루카(아마르티아·물빛27%+치명/회복) 직접 피해 0티어 종결',
    },
    {
      s2: 'anais', s3: 'luruka', tier: '0티어',
      kibos: ['136', '062', '197'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '12월 실전 국밥 0티어: 애니스(악소로드·빛각인1+공증/강공격 버프) + 루루카(아마르티아·방깎/치명타/회복) 이중 증폭',
    },
    {
      s2: 'metsa', s3: 'luruka', tier: '0.5티어',
      kibos: ['136', '073', '197'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '양대 0티어 서포터(멧사 몹몰이·방깎 + 루루카 치명타·방깎) 필드·다수전 쾌적 조합',
    },
  ],
  ruby: [
    {
      s2: 'nanhyangja', s3: 'nono', tier: '0티어',
      kibos: ['195', '199', '099'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '12/09 화제 「루노난」 파괴덱 0티어 종결: 루비(활화룡·무한탄약 직접폭딜) + 난향자(네뷸라 이온·목관 피증) + 노노 2돌(반갑수·원사이클 그로기·맹렬한 추격 6중첩)',
    },
    {
      s2: 'luruka', s3: 'nono', tier: '0티어',
      kibos: ['195', '197', '099'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '치명타·안정성 파괴덱 0티어: 루비(활화룡) + 루루카(아마르티아·방깎/치명타/회복) + 노노 2돌(반갑수·원사이클 그로기·맹렬한 추격)',
    },
    {
      s2: 'nanhyangja', s3: 'paranta', tier: '0.5티어',
      kibos: ['195', '199', '054'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '5★ 파괴 대체 조합(노노 2돌 미보유 시): 루비(활화룡) + 난향자(네뷸라 이온·공증/피증) + 파란타(아머 파괴+교대 치명타 피해 버프)',
    },
    {
      s2: 'starborn', s3: 'luruka', tier: '0.5티어',
      kibos: ['195', '167', '197'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '범용 치명타 직접 피해 조합: 루비(활화룡) + 성림자(썬더페더·방관/공증) + 루루카(아마르티아·방깎/치명타/회복)',
    },
  ],
  chiyo: [
    {
      s2: 'nanhyangja', s3: 'luruka', tier: '0.5티어',
      kibos: ['175', '199', '123'], shinys: ['비범', '조바심', '영리한 두뇌'],
      note: '치요(나이트폴) + 난향자(네뷸라 이온·어둠공증15%+받피증) + 루루카(흑백무안·어둠각인1+파티 치피15%+방깎/회복) 어둠 직접 폭발 종결',
    },
    {
      s2: 'nanhyangja', s3: 'starborn', tier: '0.5티어',
      kibos: ['175', '123', '199'], shinys: ['비범', '조바심', '영리한 두뇌'],
      note: '난향자(흑백무안·어둠각인1+치피15%) + 성림자(네뷸라 이온·어둠 각인 복제+방관) 단일 초고점 폭딜',
    },
    {
      s2: 'cassibell', s3: 'luruka', tier: '1티어',
      kibos: ['175', '121', '199'], shinys: ['비범', '조바심', '영리한 두뇌'],
      note: '캐시벨(스마일뱃·어둠각인1+어둠공증+격파) + 루루카(네뷸라 이온·치명/방깎/회복)',
    },
  ],
  morwyn: [
    {
      s2: 'mitty', s3: 'metsa', tier: '1티어',
      kibos: ['177', '167', '073'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '모르윈(체인맨티스·번개피증14%+초월치확18%) + 미티(썬더페더·번개각인1+받피증) + 멧사(사운드킹개굴·바람각인1+방깎/회복)',
    },
    {
      s2: 'mitty', s3: 'starborn', tier: '1티어',
      kibos: ['177', '167', '073'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '단일 보스 집중: 미티(썬더페더·번개각인1) + 성림자(사운드킹개굴·바람각인 복제+방관/공증)',
    },
    {
      s2: 'mitty', s3: 'kataru', tier: '1티어',
      kibos: ['177', '167', '196'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '근접 연계 안정형: 미티(썬더페더) + 카타루(크리샤·보호막/경직 저항+받피증)',
    },
  ],
  pepe: [
    {
      s2: 'pengpeng', s3: 'nono', tier: '1.5티어',
      kibos: ['162', '130', '099'], shinys: ['비범', '조바심', '영리한 두뇌'],
      note: '페페(프레이자드·땅공증15%) + 펭펭(램울프·땅각인1) + 노노(반갑수·땅각인1+격파) 무과금 2파티 가성비 조합',
    },
    {
      s2: 'pengpeng', s3: 'luruka', tier: '1.5티어',
      kibos: ['162', '091', '062'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '펭펭(가을 파수꾼·적 땅받피증) + 루루카(악소로드·빛각인1+치명·방깎·회복) 고점 조합',
    },
  ],
  symphoria: [
    {
      s2: 'metsa', s3: 'luruka', tier: '2티어',
      kibos: ['171', '073', '003'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '심포리아(팬텀플라이) + 멧사(사운드킹개굴·바람각인1) + 루루카(왕관 여우·나무각인1+치확)',
    },
    {
      s2: 'metsa', s3: 'lily', tier: '2티어',
      kibos: ['153', '073', '061'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '심포리아(폰그랑드) + 멧사(사운드킹개굴) + 릴리(실바디·나무각인1)',
    },
  ],
  terara: [
    {
      s2: 'hanyoyo', s3: 'metsa', tier: '1.5티어',
      kibos: ['195', '183', '073'], shinys: ['비범', '조바심', '영리한 두뇌'],
      note: '테라라(활화룡) + 한요요(몽화미호·불각인1) + 멧사(사운드킹개굴·바람각인1)',
    },
    {
      s2: 'hanyoyo', s3: 'kataru', tier: '2티어',
      kibos: ['006', '108', '196'], shinys: ['비범', '영리한 두뇌', '조바심'],
      note: '테라라(화염 뿔소) + 한요요(블레이즈칠라·초월강도) + 카타루(크리샤·회복+공/방)',
    },
  ],
};

export const VERIFIED_SYNERGY_MATRIX: Record<
  string,
  Partial<Record<'0티어' | '0.5티어' | '1티어', Record<string, string>>>
> = {
  dosansook: {
    '0티어': {
      maple: '빛 각인 고속 수급 · 초월 강도 0티어 핵심',
      metsa: '바람 각인·공증·몹몰이·회복 다수전 0티어',
      starborn: '직전 각인 복제 · 공증/방관 단일 보스전 0티어',
    },
    '0.5티어': {
      luruka: '방깎+치명타+회복 0티어 만능 서포터',
      anais: '전체 회복·공증·빛 각인 무과금 최상급 지원',
    },
    '1티어': {
      paranta: '바람 격파·교대 치명타 피해 버프',
      lily: '바람 단일 각인·바람 피증 20%',
      abby: '아머 격파·궁극기 방깎 지원',
    },
  },
  shalle: {
    '0티어': {
      luruka: '방깎+치명타+물 각인·회복 직접 피해 0티어 핵심',
      abby: '물 아머 격파·방깎 샬레 0티어 브레이커',
      anais: '빛 각인·공증·강공격 버프·전체 회복 실전 0티어',
    },
    '0.5티어': {
      metsa: '공증·몹몰이·방깎·회복 0티어 이중 증폭',
      starborn: '물/빛 각인 복제·공증/방관 최상급',
      maple: '빛 각인 고속 수급+속성 피증 마법진',
    },
    '1티어': {
      paranta: '교대 치명타 피해 버프·보스 격파',
      luojing: '물 단일 각인·공방 버프 (CBT)',
      kataru: '고내구 보호막+받피증 디버프',
    },
  },
  ruby: {
    '0티어': {
      nono: '2돌 교대 땅 각인 자급자족 · 원사이클 그로기+맹렬한 추격 6중첩 파괴덱 핵심',
      nanhyangja: '초단기 온필드 목관 소환·파티 피증 · 루노난 파괴덱 0티어 핵심 증폭',
      luruka: '방깎+치명타+회복 · 루비+노노(2돌) 파괴덱 및 직접 피해 0티어 서포터',
    },
    '0.5티어': {
      paranta: '노노(2돌) 대체 5★ 파괴 · 아머 격파+교대 치명타 피해 버프 (파괴 중복 비권장)',
      starborn: '불/번개 각인 복제·공증/방관 범용 최상급 파트너',
      hanyoyo: '불 각인 공급+폭죽 화염 증폭 전문 지원',
      mitty: '번개 각인+교대 폭딜 버프 지원',
      anais: '공증+전체 회복 직접 피해 장기전 우수',
    },
    '1티어': {
      kataru: '보호막+경직 저항+받피증 근접 안정성 확보',
      pengpeng: '불 피해·강공격 버프 우수',
      metsa: '공증·몹몰이·회복 범용 우수',
      cassibell: '번개 아머 파괴·보스 격파',
    },
  },
  chiyo: {
    '0티어': {
      nanhyangja: '어둠·얼음 각인 공급 (치요 0티어 핵심)',
      luruka: '방깎+치명타+회복 직접 폭발 0티어 종결 서포터',
    },
    '0.5티어': {
      starborn: '어둠 각인 복제·공증/방관 최상급',
      cassibell: '어둠 아머 파괴·파괴효율 +30% 시너지',
    },
    '1티어': {
      anais: '전체 회복·공증 안정 운용',
      metsa: '공증·몹몰이·회복 범용 서포팅',
      kataru: '보호막+받피증 디버프 지원',
    },
  },
  morwyn: {
    '0티어': {
      mitty: '번개 각인+직후 교대 폭딜 버프 필수 핵심',
      metsa: '바람 각인·몹몰이·방깎·회복 최상급 지원',
      starborn: '바람/번개 각인 복제·공증/방관 단일 보스 핵심',
    },
    '0.5티어': {
      luruka: '방깎+치명타+회복 범용 서포터',
      kataru: '보호막+경직 저항으로 근접 연계 끊김 방지',
    },
    '1티어': {
      cassibell: '번개 아머 파괴·보스전 격파 특화',
      paranta: '바람·번개 격파+치피 버프',
      anais: '전체 회복·공증 안정 운용',
    },
  },
  pepe: {
    '0티어': {
      pengpeng: '땅 각인+땅 피해+강공격 버프 (페페 0티어 핵심)',
      nono: '땅 단일 아머 파괴·보스 격파 핵심',
    },
    '0.5티어': {
      luruka: '방깎+치명타+회복 0티어 만능 서포터',
      anais: '빛·땅 각인+강공격 버프+회복',
      starborn: '땅/빛 각인 복제·공증/방관',
    },
    '1티어': {
      maple: '빛 각인 고속 수급+초월 강도',
      kataru: '땅 보호막+적 받피증 디버프',
      metsa: '공증·몹몰이·회복 범용 지원',
    },
  },
  symphoria: {
    '0티어': {
      metsa: '바람·나무 각인 고속 수급+회복 0티어 핵심',
      starborn: '바람/나무 각인 복제·공증/방관 0티어',
    },
    '0.5티어': {
      maple: '나무 각인+초월 강도 마법진 최상급',
      luruka: '방깎+치명타 최상급 범용',
    },
    '1티어': {
      lily: '바람 단일 각인·바람 피증 20%',
      abby: '나무 각인+아머 격파·방깎',
      paranta: '바람 격파+치피 버프',
    },
  },
  terara: {
    '0티어': {
      hanyoyo: '불 각인+초월 강도 버프 0티어 핵심',
      metsa: '바람 각인+공증·회복 0티어 핵심',
    },
    '0.5티어': {
      starborn: '불/바람 각인 복제·공증/방관 최상급',
      luruka: '방깎+치명타 최상급 범용',
    },
    '1티어': {
      pengpeng: '불 피해·강공격 화력 버프',
      kataru: '근접 보호막+받피증 디버프',
      lily: '바람 각인·바람 피증 20%',
    },
  },
};

export function getChar(id: string | null | undefined): Character | null {
  if (!id) return null;
  return CHARACTERS.find((c) => c.id === id) || null;
}

export function isMainRole(c: Character | null): boolean {
  return !!c && (c.role === '맹공' || c.role === '폭발');
}
