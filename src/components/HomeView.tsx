import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Compass,
  Crown,
  ExternalLink,
  Layers,
  Newspaper,
  PlaySquare,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { CHARACTERS, isMainRole } from '../data/characters';
import { TIER_STYLE_CLASSES, tierByLabel } from '../data/elements';
import { noticeTabToView } from '../data/newsSeed';
import type { AppView, MediaStore, NewsPost, SiteContent } from '../types/promilia';
import {
  ArchivalPortrait,
  ElementLabel,
  FireflyField,
  HeroObservatoryArtwork,
  PortalArtwork,
  SpotlightCard,
} from './PromiliaArtwork';

interface HomeViewProps {
  media: MediaStore;
  siteContent: SiteContent;
  latestNews: NewsPost[];
  onNavigate: (view: AppView) => void;
  onOpenNewsPost: (postId: string) => void;
  onQuickStartMeta: (mainCharId: string) => void;
  onOpenGlobalSearch: () => void;
}

const FEATURED_DUELS = [
  {
    key: 'ruby',
    index: '01',
    name: '루비 · 난향자 · 노노(2돌)',
    tag: '12/09 파괴 메타 최정상',
    summary:
      '노노 2돌 무예열 그로기 + 맹렬한 추격 6중첩으로 단일 보스 화력 1위를 기록한 0티어 파괴덱',
    members: ['루비 (메인딜)', '난향자 (증폭)', '노노 2돌 (파괴)'],
    charId: 'ruby',
  },
  {
    key: 'dosansook',
    index: '02',
    name: '도산소옥 · 메이플 · 멧사',
    tag: '범용 · 다수전 0티어 국룰',
    summary:
      '바람3+빛3 각인 동시 소모와 광역 몹몰이·방깎·회복을 모두 갖춘 가장 안정적인 초월 0티어 조합',
    members: ['도산소옥 (메인딜)', '메이플 (증폭)', '멧사 (부여)'],
    charId: 'dosansook',
  },
] as const;

export function HomeView({
  media,
  siteContent,
  latestNews,
  onNavigate,
  onOpenNewsPost,
  onQuickStartMeta,
  onOpenGlobalSearch,
}: HomeViewProps) {
  const featuredMetaChars = CHARACTERS.filter((c) => c.baseTier === '0티어').slice(0, 5);
  const [activeDuelIdx, setActiveDuelIdx] = useState(0);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  const activeDuel = FEATURED_DUELS[activeDuelIdx] || FEATURED_DUELS[0];
  const activeFeaturedChar = featuredMetaChars[spotlightIdx] || featuredMetaChars[0];

  const officialNews = latestNews.filter((p) => p.category !== '유튜브 이슈').slice(0, 4);
  const youtubeNews = latestNews.filter((p) => p.category === '유튜브 이슈').slice(0, 6);
  const leadYoutube = youtubeNews[0] || null;
  const secondaryYoutube = youtubeNews.slice(1, 6);

  const bentoHub: {
    idx: 0 | 1 | 2 | 3;
    view: AppView;
    span: string;
    height: string;
    code: string;
    title: string;
    desc: string;
    meta: string;
    accentClass: string;
    icon: React.ReactNode;
  }[] = [
    {
      idx: 0,
      view: 'evaluator',
      span: 'lg:col-span-7',
      height: 'min-h-[268px] sm:min-h-[296px]',
      code: '01 · PARTY ENGINE',
      title: '파티 조합 측정기',
      desc: '메인딜러는 1슬롯, 서포터·증폭·격파는 2·3슬롯으로 역할에 맞게 자동 세팅하고 키보 각인·인자 시너지를 실시간 진단합니다.',
      meta: '역할별 슬롯 자동 배치 · 영리한 두뇌 중복 검증',
      accentClass: 'text-[#F4C474]',
      icon: <Compass className="w-3.5 h-3.5" />,
    },
    {
      idx: 1,
      view: 'chars',
      span: 'lg:col-span-5',
      height: 'min-h-[268px] sm:min-h-[296px]',
      code: '02 · TIER & ROSTER',
      title: '캐릭터 티어표 · 도감',
      desc: '12월 실전 메타 0티어~2.5티어 매트릭스와 24인 캐릭터 스킬 연계, 추천 키보를 한눈에 비교합니다.',
      meta: '24인 티어 매트릭스 · 10속성 스킬 도감',
      accentClass: 'text-[#F2917D]',
      icon: <Users className="w-3.5 h-3.5" />,
    },
    {
      idx: 2,
      view: 'dex',
      span: 'lg:col-span-5',
      height: 'min-h-[260px] sm:min-h-[286px]',
      code: '03 · KIBO & GENE',
      title: '216종 키보 도감 · 인자 세팅',
      desc: 'No.001~200A 키보의 검증된 스탯·각인과 선천/반짝/후천 인자 조합을 직접 설계합니다.',
      meta: '5대 포지션 · 반짝런 인자 규칙',
      accentClass: 'text-[#8AD1A8]',
      icon: <Layers className="w-3.5 h-3.5" />,
    },
    {
      idx: 3,
      view: 'solver',
      span: 'lg:col-span-7',
      height: 'min-h-[260px] sm:min-h-[286px]',
      code: '04 · AUTO SOLVER',
      title: '1~5파티 자동 편성',
      desc: '내가 보유한 캐릭터만으로 전역 중복 없이 1~5개 실전 파티를 자동 완성하고 1슬롯 메인딜러를 핀 고정합니다.',
      meta: '보유 풀 최적화 · 메인딜러 핀 고정 지원',
      accentClass: 'text-[#D9B8F8]',
      icon: <Sparkles className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="w-full">
      {/* =====================================================================
          BAND 1: FULL-BLEED 2026 WARM SUBCULTURE STARLIGHT HERO BANNER
         ===================================================================== */}
      <section className="relative w-full overflow-hidden border-b border-[#F4D6B2]/14">
        <HeroObservatoryArtwork customUrl={media.banners[0]?.url} />

        {/* Clean Warm Dusk Scrim — Lets Uploaded Anime Art & Fireflies Glow Clearly */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: media.banners[0]?.url
              ? 'linear-gradient(96deg, rgba(20, 17, 18, 0.90) 0%, rgba(22, 18, 20, 0.72) 44%, rgba(20, 17, 18, 0.28) 78%, rgba(20, 17, 18, 0.48) 100%), linear-gradient(to top, #141112 0%, rgba(20, 17, 18, 0.45) 26%, transparent 65%)'
              : 'linear-gradient(to top, #141112 0%, rgba(20, 17, 18, 0.22) 28%, transparent 72%)',
          }}
        />

        {/* Signature Warm Starlight Firefly Field */}
        <FireflyField variant="hero" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-14 lg:pt-20 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            {/* Left Modern Subculture Masthead (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs font-bold text-[#F4C474]">
                <span className="font-celestial tracking-[0.14em] sm:tracking-[0.2em] truncate">
                  {siteContent.heroEyebrow}
                </span>
                <span className="h-px w-5 sm:w-8 bg-[#F4C474]/45 shrink-0" aria-hidden="true" />
                <span className="font-mono text-[#D6C8BE] whitespace-nowrap shrink-0">
                  DEC 2026
                </span>
              </div>

              <h1 className="font-fantasy text-[32px] sm:text-[42px] lg:text-[48px] font-extrabold text-[#FAF4EE] leading-[1.18] tracking-[-0.03em] break-keep text-balance">
                {siteContent.heroTitle}
              </h1>

              <p className="text-[15px] sm:text-base text-[#D6C8BE] leading-[1.75] max-w-xl break-keep">
                {siteContent.heroSubtitle}
              </p>

              {/* Primary CTA + 2026 Quick-Search Bar */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('chars')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#F4C474] to-[#F2A679] hover:from-[#FFD388] hover:to-[#F7B58C] text-[#171213] text-sm font-extrabold transition-all shadow-[0_12px_28px_-10px_rgba(244,196,116,0.52)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  12월 메타 티어표
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenGlobalSearch}
                  className="flex-1 sm:max-w-xs inline-flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#1E181B]/86 hover:bg-[#292125] border border-[#F4D6B2]/22 hover:border-[#F4C474]/55 text-left transition-colors cursor-pointer group backdrop-blur-sm"
                >
                  <span className="inline-flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-[#D6C8BE] group-hover:text-[#FAF4EE] truncate">
                    <Search className="w-4 h-4 text-[#F4C474] shrink-0" />
                    <span className="truncate">캐릭터 · 키보 · 이슈 빠른 검색</span>
                  </span>
                  <kbd className="hidden sm:inline-block font-mono text-[10.5px] font-bold text-[#BAABA2] bg-[#141112] border border-[#F4D6B2]/18 px-1.5 py-0.5 rounded-md shrink-0">
                    ⌘K
                  </kbd>
                </button>
              </div>

              {/* Quiet Secondary Links */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-bold text-[#D6C8BE]">
                <button
                  type="button"
                  onClick={() => onNavigate('evaluator')}
                  className="inline-flex items-center gap-1.5 hover:text-[#F4C474] transition-colors cursor-pointer"
                >
                  파티 조합 측정기 열기
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <span className="text-[#56484E]" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="inline-flex items-center gap-1.5 hover:text-[#F4C474] transition-colors cursor-pointer"
                >
                  <PlaySquare className="w-3.5 h-3.5 text-[#F2917D]" />
                  유튜브 이슈 · 공식 패치 브리핑
                </button>
              </div>
            </div>

            {/* Right Interactive Meta Duel Switcher (5 cols) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#1B1618]/86 backdrop-blur-md border border-[#F4D6B2]/20 overflow-hidden shadow-[0_24px_56px_-24px_rgba(0,0,0,0.80)]">
                {/* Switcher Tabs */}
                <div className="grid grid-cols-2 border-b border-[#F4D6B2]/13">
                  {FEATURED_DUELS.map((duel, idx) => {
                    const isActive = idx === activeDuelIdx;
                    return (
                      <button
                        key={duel.key}
                        type="button"
                        onClick={() => setActiveDuelIdx(idx)}
                        className={`px-4 py-3 text-left transition-colors cursor-pointer relative ${
                          isActive
                            ? 'bg-[#261F22] text-[#FAF4EE]'
                            : 'text-[#A6978D] hover:text-[#EAE0D7] hover:bg-[#201A1D]'
                        }`}
                      >
                        <div className="font-mono text-[10px] font-bold text-[#F4C474]">
                          META {duel.index}
                        </div>
                        <div className="text-xs font-extrabold truncate mt-0.5">
                          {duel.key === 'ruby' ? '루비 파괴덱' : '도산소옥 초월덱'}
                        </div>
                        {isActive && (
                          <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-gradient-to-r from-[#F4C474] to-[#F2917D]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Active Duel Detail */}
                <div className="p-5 space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold text-[#F2917D]">{activeDuel.tag}</div>
                    <h2 className="font-fantasy text-lg font-extrabold text-[#FAF4EE]">
                      {activeDuel.name}
                    </h2>
                    <p className="text-xs text-[#CFC0B6] leading-relaxed">{activeDuel.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#F0E4DC] pt-2 border-t border-[#F4D6B2]/12">
                    {activeDuel.members.map((m, i) => (
                      <React.Fragment key={m}>
                        {i > 0 && <span className="text-[#5E5056]">·</span>}
                        <span>{m}</span>
                      </React.Fragment>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#F4D6B2]/12">
                    <div className="flex items-center gap-4 text-[11px] text-[#B3A49A] tabular-nums">
                      <span>
                        티어 검증 <strong className="font-mono text-[#FAF4EE]">24인</strong>
                      </span>
                      <span>
                        키보 도감 <strong className="font-mono text-[#FAF4EE]">216종</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickStartMeta(activeDuel.charId)}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#F4C474] hover:text-[#FFE7B3] whitespace-nowrap cursor-pointer"
                    >
                      조합 측정
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Integrated Horizon Notice Ticker along the Hero Base */}
        {siteContent.noticeEnabled && siteContent.noticeText && (
          <div className="relative z-10 border-t border-[#F4D6B2]/13 bg-[#171315]/84 backdrop-blur-sm">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
              <button
                type="button"
                onClick={() => onNavigate(noticeTabToView(siteContent.noticeLinkTab))}
                className="w-full py-3 flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Bell className="w-3.5 h-3.5 text-[#F4C474] shrink-0" />
                  <span className="font-mono text-[11px] font-extrabold text-[#F4C474] whitespace-nowrap shrink-0">
                    {siteContent.noticeTag}
                  </span>
                  <span className="text-[#56484E] shrink-0" aria-hidden="true">
                    |
                  </span>
                  <span className="text-xs sm:text-[13px] font-semibold text-[#F0E4DC] group-hover:text-white truncate">
                    {siteContent.noticeText}
                  </span>
                </div>
                <span className="text-xs font-extrabold text-[#F4C474] group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
                  자세히 →
                </span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* =====================================================================
          MAIN EDITORIAL CANVAS (max-w-1440px, Clean Modern Pacing)
         ===================================================================== */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16 sm:space-y-20">
        {/* ===================================================================
            BAND 2: ASYMMETRIC META PICK SPOTLIGHT (5 / 7 SPLIT)
           =================================================================== */}
        <section aria-labelledby="meta-roster-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#F4D6B2]/13">
            <div>
              <div className="font-celestial text-[11px] font-bold text-[#F4C474] tracking-[0.18em]">
                DEC 2026 META PICK · TOP 5
              </div>
              <h2
                id="meta-roster-heading"
                className="font-fantasy text-2xl sm:text-[30px] font-extrabold text-[#FAF4EE] mt-1"
              >
                12월 최상위 0티어 핵심 캐릭터 TOP 5
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('chars')}
              className="text-xs font-extrabold text-[#F4C474] hover:text-[#FFE7B3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              전체 24인 티어표 매트릭스 보기 →
            </button>
          </div>

          <div
            data-testid="home-top5-roster"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            {/* Left (5 cols): Interactive Featured Character Showcase */}
            {activeFeaturedChar && (
              <SpotlightCard className="lg:col-span-5 rounded-2xl flex flex-col justify-between">
                <div className="relative h-60 sm:h-68 w-full overflow-hidden border-b border-[#F4D6B2]/13 bg-[#171315]">
                  <ArchivalPortrait
                    type="char"
                    item={activeFeaturedChar}
                    imageUrl={media.images[`char:${activeFeaturedChar.id}`]}
                    variant="hero"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
                    style={{
                      background: 'linear-gradient(to top, rgba(28, 23, 25, 0.96), transparent)',
                    }}
                  />
                  <span className="absolute top-3.5 left-4 font-mono text-[11px] font-bold tracking-[0.1em] text-[#F4C474] bg-[#171315]/86 border border-[#F4D6B2]/24 px-2.5 py-0.5 rounded-lg">
                    NO. 0{spotlightIdx + 1}
                  </span>
                  <span
                    className={`absolute top-3.5 right-4 px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold ${
                      TIER_STYLE_CLASSES[tierByLabel(activeFeaturedChar.baseTier).tone]
                    }`}
                  >
                    {activeFeaturedChar.baseTier}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-fantasy text-2xl font-extrabold text-[#FAF4EE]">
                        {activeFeaturedChar.name}
                      </h3>
                      <span className="text-xs font-bold text-[#E6C18E]">
                        {activeFeaturedChar.role} ·{' '}
                        {isMainRole(activeFeaturedChar) ? '1슬롯 메인딜' : '2·3슬롯 보조'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#CFC0B6]">
                      <ElementLabel attr={activeFeaturedChar.mainAttr} showHanja />
                      {activeFeaturedChar.subAttr && (
                        <>
                          <span className="text-[#5E5056]">/</span>
                          <ElementLabel attr={activeFeaturedChar.subAttr} />
                        </>
                      )}
                      <span className="text-[#5E5056]">·</span>
                      <span>{activeFeaturedChar.dmgType}</span>
                    </div>

                    <p className="text-sm text-[#D6C8BE] leading-[1.7]">
                      {activeFeaturedChar.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onQuickStartMeta(activeFeaturedChar.id)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#292125] hover:bg-gradient-to-r hover:from-[#F4C474] hover:to-[#F2A679] border border-[#F4C474]/38 text-[#FAF4EE] hover:text-[#171213] text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    {activeFeaturedChar.name} 기준 최적 조합 자동 세팅
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </SpotlightCard>
            )}

            {/* Right (7 cols): Interactive Numbered Character Index (01 ~ 05) */}
            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#F4D6B2]/13 bg-[#1A1517]/84 flex flex-col divide-y divide-[#F4D6B2]/11">
              {featuredMetaChars.map((c, idx) => {
                const isSelected = idx === spotlightIdx;
                const isMain = isMainRole(c);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onMouseEnter={() => setSpotlightIdx(idx)}
                    onFocus={() => setSpotlightIdx(idx)}
                    onClick={() => onQuickStartMeta(c.id)}
                    className={`w-full flex-1 py-4 px-4 sm:px-5 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer group ${
                      isSelected ? 'bg-[#261F23]' : 'hover:bg-[#201A1D]'
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <span
                        className={`font-mono text-xs font-extrabold tabular-nums w-6 shrink-0 transition-colors ${
                          isSelected ? 'text-[#F4C474]' : 'text-[#84756F]'
                        }`}
                      >
                        0{idx + 1}
                      </span>

                      <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#F4D6B2]/18 bg-[#171315] shrink-0">
                        <ArchivalPortrait
                          type="char"
                          item={c}
                          imageUrl={media.images[`char:${c.id}`]}
                          variant="thumb"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <span
                            className={`text-[15px] font-extrabold transition-colors ${
                              isSelected
                                ? 'text-[#FAF4EE]'
                                : 'text-[#E5DAD2] group-hover:text-[#FAF4EE]'
                            }`}
                          >
                            {c.name}
                          </span>
                          <ElementLabel attr={c.mainAttr} />
                          <span className="text-[#5E5056]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs font-semibold text-[#CFC0B6]">
                            {c.role} ({isMain ? '1슬롯' : '2·3슬롯'})
                          </span>
                        </div>
                        <p className="text-xs text-[#AA9B92] truncate mt-1">{c.desc}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="hidden sm:inline text-xs font-bold text-[#F4C474] opacity-85 group-hover:opacity-100">
                        조합 세팅
                      </span>
                      <ArrowRight
                        className={`w-4 h-4 transition-transform ${
                          isSelected
                            ? 'text-[#F4C474] translate-x-0.5'
                            : 'text-[#84756F] group-hover:text-[#F4C474]'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===================================================================
            BAND 3: ASYMMETRIC 2026 BENTO HUB (EMPTY-READY ILLUSTRATION SLOTS)
           =================================================================== */}
        <section aria-labelledby="portals-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#F4D6B2]/13">
            <div>
              <div className="font-celestial text-[11px] font-bold text-[#F4C474] tracking-[0.18em]">
                PROMILIA HUB · CORE TOOLS
              </div>
              <h2
                id="portals-heading"
                className="font-fantasy text-2xl sm:text-[30px] font-extrabold text-[#FAF4EE] mt-1"
              >
                아주르 프로밀리아 핵심 도구
              </h2>
            </div>
            <p className="text-xs text-[#B3A49A]">
              각 도구를 선택하면 보유 캐릭터·키보·인자 데이터와 즉시 연동됩니다.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {bentoHub.map((tile) => {
              const hasCustomBanner = Boolean(media.banners[tile.idx + 1]?.url);
              return (
                <SpotlightCard
                  key={tile.view}
                  as="button"
                  type="button"
                  onClick={() => onNavigate(tile.view)}
                  className={`${tile.span} ${tile.height} group rounded-2xl text-left flex flex-col justify-end cursor-pointer`}
                >
                  {/* Clean Empty-Ready Backdrop (Full-Bleed When User Uploads Azur Promilia Art) */}
                  <div className="absolute inset-0 bg-[#181315]">
                    <PortalArtwork
                      variant={tile.idx}
                      customUrl={media.banners[tile.idx + 1]?.url}
                      alt={tile.title}
                    />
                    <div
                      className="absolute inset-0 transition-opacity duration-300"
                      style={{
                        background: hasCustomBanner
                          ? 'linear-gradient(to top, rgba(20, 17, 18, 0.94) 0%, rgba(22, 18, 20, 0.72) 44%, rgba(20, 17, 18, 0.16) 100%)'
                          : 'linear-gradient(to top, rgba(20, 17, 18, 0.72) 0%, rgba(20, 17, 18, 0.18) 55%, transparent 100%)',
                      }}
                    />
                  </div>

                  {/* Modern Subculture Card Content */}
                  <div className="relative z-10 p-6 sm:p-7 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`font-celestial text-[11px] font-extrabold tracking-[0.16em] ${tile.accentClass}`}
                      >
                        {tile.code}
                      </span>
                      <span className="w-9 h-9 rounded-full bg-[#1C1719]/84 border border-[#F4C474]/38 text-[#F4C474] flex items-center justify-center group-hover:bg-[#F4C474] group-hover:text-[#171213] transition-colors shrink-0">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>

                    <h3 className="font-fantasy text-2xl font-extrabold text-[#FAF4EE] group-hover:text-[#FFE4AD] transition-colors">
                      {tile.title}
                    </h3>

                    <p className="text-sm text-[#D6C8BE] leading-relaxed max-w-xl">{tile.desc}</p>

                    <div
                      className={`pt-2 flex items-center gap-2 text-xs font-bold ${tile.accentClass}`}
                    >
                      {tile.icon}
                      <span>{tile.meta}</span>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </section>

        {/* ===================================================================
            BAND 4: YOUTUBE META ISSUES + OFFICIAL PATCH & COMMUNITY NEWS
           =================================================================== */}
        {(officialNews.length > 0 || youtubeNews.length > 0) && (
          <section
            aria-labelledby="home-youtube-heading"
            className="border-y border-[#F4D6B2]/14 py-10 sm:py-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
              {/* Left (7 cols): YouTube Spotlight */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F4D6B2]/13">
                  <div className="flex items-center gap-2.5">
                    <PlaySquare className="w-4 h-4 text-[#F2917D]" />
                    <h2
                      id="home-youtube-heading"
                      className="font-fantasy text-xl font-extrabold text-[#FAF4EE]"
                    >
                      유튜브 주요 이슈 · 메타 분석
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('news')}
                    className="text-xs font-extrabold text-[#F4C474] hover:text-[#FFE7B3] whitespace-nowrap cursor-pointer"
                  >
                    전체 이슈 →
                  </button>
                </div>

                {/* Lead Analysis Feature */}
                {leadYoutube && (
                  <div className="p-5 sm:p-6 rounded-2xl bg-[#1D171A] border border-[#F4D6B2]/15 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span className="text-[#F2917D]">주요 분석</span>
                        <span className="text-[#5E5056]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#F0E4DC]">{leadYoutube.sourceName}</span>
                        <span className="text-[#5E5056]" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-[#A6978D] tabular-nums">
                          {leadYoutube.publishedDate}
                        </span>
                      </div>

                      {leadYoutube.sourceUrl && (
                        <a
                          href={leadYoutube.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#F2917D] hover:text-[#FFB7A6] whitespace-nowrap"
                        >
                          유튜브 보기
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenNewsPost(leadYoutube.id)}
                      className="block w-full text-left group cursor-pointer space-y-2"
                    >
                      <h3 className="font-fantasy text-lg sm:text-xl font-extrabold text-[#FAF4EE] group-hover:text-[#F4C474] transition-colors leading-snug">
                        {leadYoutube.title.replace(/^\[유튜브 이슈\]\s*/, '')}
                      </h3>
                      <p className="text-sm text-[#CFC0B6] leading-relaxed line-clamp-2">
                        {leadYoutube.summary}
                      </p>
                    </button>
                  </div>
                )}

                {/* Creator Rows */}
                <div className="divide-y divide-[#F4D6B2]/11">
                  {secondaryYoutube.map((item) => {
                    const creator = item.sourceName.replace(/^유튜브\s*/, '').trim();
                    const rawHeadline = item.title.replace(/^\[유튜브 이슈\]\s*/, '').trim();
                    const cleanHeadline = rawHeadline.startsWith(creator)
                      ? rawHeadline.slice(creator.length).trim()
                      : rawHeadline;
                    return (
                      <div
                        key={item.id}
                        className="py-3 flex items-center justify-between gap-4 hover:bg-[#1E181B]/75 px-2.5 -mx-2.5 rounded-xl transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenNewsPost(item.id)}
                          className="text-left min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 cursor-pointer group"
                        >
                          <span className="text-xs font-extrabold text-[#F2917D] whitespace-nowrap shrink-0">
                            {creator}
                          </span>
                          <span className="text-sm font-semibold text-[#F0E4DC] group-hover:text-[#F4C474] transition-colors truncate">
                            {cleanHeadline}
                          </span>
                        </button>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="hidden md:inline font-mono text-[11px] text-[#A6978D] tabular-nums">
                            {item.publishedDate.slice(5)}
                          </span>
                          {item.sourceUrl && (
                            <a
                              href={item.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#D6C8BE] hover:text-[#F4C474] whitespace-nowrap"
                            >
                              영상
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right (5 cols): Official Patch & Community News */}
              <div className="lg:col-span-5 space-y-6 lg:border-l lg:border-[#F4D6B2]/13 lg:pl-10">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F4D6B2]/13">
                  <div className="flex items-center gap-2.5">
                    <Newspaper className="w-4 h-4 text-[#F4C474]" />
                    <h2 className="font-fantasy text-xl font-extrabold text-[#FAF4EE]">
                      공식 패치 · 커뮤니티 소식
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('news')}
                    className="text-xs font-extrabold text-[#F4C474] hover:text-[#FFE7B3] whitespace-nowrap cursor-pointer"
                  >
                    전체 보기 →
                  </button>
                </div>

                <div className="relative pl-5 space-y-6 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-[#F4D6B2]/20">
                  {officialNews.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenNewsPost(item.id)}
                      className="relative w-full text-left block group cursor-pointer"
                    >
                      <span
                        className="absolute -left-[20px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#1C1719] border-2 border-[#F4C474] group-hover:bg-[#F4C474] transition-colors"
                        aria-hidden="true"
                      />
                      <div className="flex items-center justify-between gap-2 text-[11.5px] font-bold">
                        <span className="text-[#F4C474]">{item.category}</span>
                        <span className="font-mono text-[#A6978D] tabular-nums">
                          {item.publishedDate}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-[#FAF4EE] group-hover:text-[#F4C474] transition-colors leading-snug mt-1 line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#B3A49A] line-clamp-2 mt-1 leading-relaxed">
                        {item.summary}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            BAND 5: 3-COLUMN META GUIDE STRIP
           =================================================================== */}
        <section
          aria-labelledby="meta-guide-heading"
          className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-0 lg:divide-x divide-[#F4D6B2]/13"
        >
          <div className="lg:pr-8 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#F4C474]">
              <span>01. 0티어 메타 기준</span>
              <span className="truncate text-[#BAABA2] font-semibold">
                루비 · 도산소옥 · 샬레 · 성림자
              </span>
            </div>
            <h3
              id="meta-guide-heading"
              className="font-fantasy text-lg font-extrabold text-[#FAF4EE]"
            >
              {siteContent.metaCard1Title}
            </h3>
            <p className="text-sm text-[#CFC0B6] leading-[1.7]">{siteContent.metaCard1Body}</p>
          </div>

          <div className="lg:px-8 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#F2917D]">
              <span>02. 상시 선택권 · 미래시</span>
              <span className="inline-flex items-center gap-1 shrink-0 text-[#BAABA2]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8AD1A8]" /> 12월 검증
              </span>
            </div>
            <h3 className="font-fantasy text-lg font-extrabold text-[#FAF4EE]">
              {siteContent.metaCard2Title}
            </h3>
            <p className="text-sm text-[#CFC0B6] leading-[1.7]">{siteContent.metaCard2Body}</p>
          </div>

          <div className="lg:pl-8 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#D9B8F8]">
              <span>03. 키보 · 반짝 인자 원칙</span>
              <span className="shrink-0 text-[#BAABA2]">영리한 두뇌 1기</span>
            </div>
            <h3 className="font-fantasy text-lg font-extrabold text-[#FAF4EE]">
              {siteContent.metaCard3Title}
            </h3>
            <p className="text-sm text-[#CFC0B6] leading-[1.7]">{siteContent.metaCard3Body}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
