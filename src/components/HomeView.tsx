import React from 'react';
import {
  ArrowRight,
  Compass,
  Crown,
  ExternalLink,
  Layers,
  Newspaper,
  PlaySquare,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { CHARACTERS, isMainRole } from '../data/characters';
import { TIER_STYLE_CLASSES, tierByLabel } from '../data/elements';
import type { AppView, MediaStore, NewsPost, SiteContent } from '../types/promilia';
import {
  ArchivalPortrait,
  ElementLabel,
  HeroObservatoryArtwork,
  PortalArtwork,
  RpgSectionDivider,
} from './PromiliaArtwork';

interface HomeViewProps {
  media: MediaStore;
  siteContent: SiteContent;
  latestNews: NewsPost[];
  onNavigate: (view: AppView) => void;
  onOpenNewsPost: (postId: string) => void;
  onQuickStartMeta: (mainCharId: string) => void;
}

export function HomeView({
  media,
  siteContent,
  latestNews,
  onNavigate,
  onOpenNewsPost,
  onQuickStartMeta,
}: HomeViewProps) {
  const portals: {
    idx: 0 | 1 | 2 | 3;
    view: AppView;
    roman: string;
    title: string;
    desc: string;
    meta: string;
    icon: React.ReactNode;
  }[] = [
    {
      idx: 0,
      view: 'evaluator',
      roman: 'CHAPTER I',
      title: '파티 조합 측정기',
      desc: '메인딜러는 1슬롯, 서포터·증폭·격파는 2·3슬롯으로 역할에 맞게 자동 세팅하고 키보 각인·인자 시너지를 진단합니다.',
      meta: '역할별 슬롯 자동 배치 · 영리한 두뇌 중복 체크',
      icon: <Compass className="w-4 h-4" />,
    },
    {
      idx: 1,
      view: 'chars',
      roman: 'CHAPTER II',
      title: '24인 티어표 · 캐릭터 서고',
      desc: '12월 실전 메타 0티어~2.5티어 매트릭스와 공식 스킬 연계, 추천 키보를 한눈에 비교하고 측정기에 즉시 배치합니다.',
      meta: '티어표 매트릭스 · 공식 스킬 & 10속성 필터',
      icon: <Users className="w-4 h-4" />,
    },
    {
      idx: 2,
      view: 'dex',
      roman: 'CHAPTER III',
      title: '216종 키보 도감 · 인자 공방',
      desc: 'No.001~200A 키보의 검증된 속성·스킬·각인·Lv.70/100 SSS 스탯과 선천/반짝/후천 인자 조합을 설계합니다.',
      meta: '5대 실전 포지션 · 반짝런 인자 규칙 검증',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      idx: 3,
      view: 'solver',
      roman: 'CHAPTER IV',
      title: '1~5파티 자동 편성 관측소',
      desc: '내가 보유한 캐릭터만으로 전역 중복 없이 1~5개 실전 파티를 자동 완성하고 1슬롯 메인딜러를 자유롭게 고정합니다.',
      meta: '보유 풀 최적화 · 메인딜러 핀 고정 지원',
      icon: <Sparkles className="w-4 h-4" />,
    },
  ];

  // Top 5 undisputed 0-tier Sovereigns on Home (도산소옥, 샬레, 성림자, 루루카, 멧사)
  const featuredMetaChars = CHARACTERS.filter((c) => c.baseTier === '0티어').slice(0, 5);

  const officialNews = latestNews
    .filter((p) => p.category !== '유튜브 이슈')
    .slice(0, 4);

  const youtubeNews = latestNews
    .filter((p) => p.category === '유튜브 이슈')
    .slice(0, 6);

  const leadYoutube = youtubeNews[0] || null;
  const secondaryYoutube = youtubeNews.slice(1, 6);

  return (
    <div className="space-y-8">
      {/* Radiant Azur Promilia Sky-Sea Sanctuary Hero Vista */}
      <section className="relative overflow-hidden rounded-2xl rpg-panel-dark min-h-[370px] md:min-h-[420px] flex items-end">
        <HeroObservatoryArtwork customUrl={media.banners[0]?.url} />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(100deg, rgba(8, 28, 72, 0.88) 0%, rgba(12, 42, 102, 0.64) 48%, rgba(18, 66, 152, 0.14) 100%), linear-gradient(to top, rgba(8, 28, 72, 0.82) 0%, transparent 54%)',
          }}
        />

        <div className="relative z-10 w-full p-6 sm:p-10 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-7 items-end">
          <div className="lg:col-span-8 max-w-2xl">
            <p className="font-celestial text-xs font-semibold text-[#F7E099] tracking-[0.18em] mb-3">
              {siteContent.heroEyebrow}
            </p>
            <h1 className="font-fantasy text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.24] text-balance drop-shadow-xs">
              {siteContent.heroTitle}
            </h1>
            <p className="mt-4 text-[15px] text-[#E6F1FF] leading-relaxed max-w-xl">
              {siteContent.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('chars')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#C89632] via-[#E8C268] to-[#C89632] hover:from-[#D6A43D] hover:to-[#D6A43D] text-[#091E46] text-sm font-extrabold transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Crown className="w-4 h-4" />
                12월 메타 티어표 보기
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('evaluator')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/14 hover:bg-white/22 text-white border border-white/30 backdrop-blur-xs text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                파티 조합 측정기
              </button>
              <button
                type="button"
                onClick={() => onNavigate('news')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#081F4D]/55 hover:bg-[#081F4D]/80 text-[#F7E099] border border-[#F4DA8E]/38 backdrop-blur-xs text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PlaySquare className="w-4 h-4" />
                유튜브 이슈 · 공략
              </button>
            </div>
          </div>

          {/* Frosted Celestial Glass Starborn Almanac Card */}
          <div className="lg:col-span-4 sky-glass-card rounded-xl p-5 text-white space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/18">
              <span className="font-celestial text-[11px] font-bold tracking-[0.16em] text-[#F7E099]">
                STARBORN ALMANAC
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#CBE5FF]">
                DEC 2026
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[#C7E0FF]">실전 메타 티어표</div>
                <div className="font-mono text-base font-extrabold text-white mt-0.5 tabular-nums">
                  24인 검증
                </div>
              </div>
              <div>
                <div className="text-[#C7E0FF]">키보 · 인자 도감</div>
                <div className="font-mono text-base font-extrabold text-white mt-0.5 tabular-nums">
                  216종 수록
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/18 space-y-1.5">
              <div className="text-[11px] font-semibold text-[#CBE5FF]">
                12/09 화제 0티어 조합 바로 비교
              </div>
              <button
                type="button"
                onClick={() => onQuickStartMeta('ruby')}
                className="w-full flex items-center justify-between gap-2 text-left text-xs font-extrabold text-[#F9E3A0] hover:text-white transition-colors cursor-pointer"
              >
                <span>루비 · 난향자 · 노노(2돌) 측정</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onQuickStartMeta('dosansook')}
                className="w-full flex items-center justify-between gap-2 text-left text-xs font-bold text-[#D4E8FF] hover:text-white transition-colors cursor-pointer"
              >
                <span>도산소옥 · 메이플 · 멧사 측정</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Top 5 Meta Sovereigns Strip (0티어 핵심 5인) */}
      <section aria-labelledby="meta-roster-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="font-celestial text-[11px] font-bold text-[#8A6114] tracking-[0.16em]">
              DEC 2026 META SOVEREIGNS · TOP 5
            </div>
            <h2 id="meta-roster-heading" className="font-fantasy text-2xl sm:text-[26px] font-bold text-[#0F1F3D] mt-0.5">
              12월 최상위 0티어 핵심 캐릭터 TOP 5
            </h2>
            <p className="text-xs text-[#4C6082] mt-1">
              캐릭터를 선택하면 딜러(맹공·폭발)는 1슬롯, 서포터·격파(증폭·부여·파괴)는 2·3슬롯으로 최적 조합이 자동 세팅됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('chars')}
            className="text-xs font-extrabold text-[#1350BE] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            전체 24인 티어표 매트릭스 보기 →
          </button>
        </div>

        <div
          data-testid="home-top5-roster"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5"
        >
          {featuredMetaChars.map((c, idx) => {
            const tierMeta = tierByLabel(c.baseTier);
            const isMain = isMainRole(c);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onQuickStartMeta(c.id)}
                className="group rpg-card-interactive rounded-2xl overflow-hidden text-left flex flex-col cursor-pointer"
              >
                <div className="relative h-32 w-full overflow-hidden border-b border-[#DCE6F5]">
                  <ArchivalPortrait
                    type="char"
                    item={c}
                    imageUrl={media.images[`char:${c.id}`]}
                    variant="card"
                    hideSubtitle
                  />
                  <span className="absolute top-2 left-2 font-celestial text-[10px] font-bold text-[#F7E099] bg-[#09204D]/75 backdrop-blur-xs px-1.5 py-0.5 rounded">
                    0{idx + 1}
                  </span>
                  <span
                    className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-extrabold shadow-xs ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
                  >
                    {tierMeta.label}
                  </span>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[15px] font-extrabold text-[#0F1F3D] group-hover:text-[#1350BE] truncate">
                        {c.name}
                      </span>
                      <span className="text-[11px] font-bold text-[#657998] shrink-0">
                        {c.role}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs">
                      <ElementLabel attr={c.mainAttr} />
                      <span className="text-[#C4D3E8]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-semibold text-[#405475] truncate">
                        {isMain ? '1슬롯 메인딜' : '2·3슬롯 보조'}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11.5px] text-[#5B6F8F] leading-snug line-clamp-2 pt-2 border-t border-[#EDF2FA]">
                    {c.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact Asymmetric Dual-Track Chronicle: Trending YouTube & Official Patches */}
      {(officialNews.length > 0 || youtubeNews.length > 0) && (
        <section aria-labelledby="home-youtube-heading" className="space-y-3">
          <RpgSectionDivider label="CHRONICLE & YOUTUBE SPOTLIGHT" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left (7 cols): Compact Trending YouTube Issues */}
            <div className="lg:col-span-7 rpg-card rounded-2xl overflow-hidden flex flex-col">
              <div className="px-4 py-2.5 bg-gradient-to-r from-[#0C275E] via-[#17469E] to-[#235DC2] text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <PlaySquare className="w-4 h-4 text-[#F7E099] shrink-0" />
                  <h2 id="home-youtube-heading" className="font-sans text-[13.5px] font-extrabold truncate">
                    유튜브 아주르 프로밀리아 주요 이슈 · 화제 영상
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="text-xs font-bold text-[#F7E099] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  전체 이슈 →
                </button>
              </div>

              {/* Compact Lead Featured Analysis */}
              {leadYoutube && (
                <div className="px-4 py-3 bg-gradient-to-r from-[#F4F8FF] via-white to-[#FCF9F0] border-b border-[#DCE6F5] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenNewsPost(leadYoutube.id)}
                    className="text-left min-w-0 flex-1 space-y-0.5 cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      <span className="text-[#C2183C] font-extrabold">주요 분석</span>
                      <span className="text-[#C2D0E4]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#0F1F3D] truncate">{leadYoutube.sourceName}</span>
                      <span className="text-[#C2D0E4]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-[#657998] tabular-nums shrink-0">
                        {leadYoutube.publishedDate}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#0F1F3D] group-hover:text-[#1350BE] leading-snug line-clamp-1">
                      {leadYoutube.title.replace(/^\[유튜브 이슈\]\s*/, '')}
                    </h3>
                    <p className="text-xs text-[#4C6082] line-clamp-1">
                      {leadYoutube.summary}
                    </p>
                  </button>

                  {leadYoutube.sourceUrl && (
                    <a
                      href={leadYoutube.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[11px] font-extrabold whitespace-nowrap shrink-0 self-start sm:self-center transition-colors"
                    >
                      유튜브 보기
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              {/* Sleek Single-Line Secondary YouTube Rows */}
              <div className="divide-y divide-[#E6EEF9] flex-1">
                {secondaryYoutube.map((item) => {
                  const creator = item.sourceName.replace(/^유튜브\s*/, '').trim();
                  const rawHeadline = item.title.replace(/^\[유튜브 이슈\]\s*/, '').trim();
                  const cleanHeadline = rawHeadline.startsWith(creator)
                    ? rawHeadline.slice(creator.length).trim()
                    : rawHeadline;
                  return (
                    <div
                      key={item.id}
                      className="px-4 py-2.5 hover:bg-[#F5F9FF] transition-colors flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenNewsPost(item.id)}
                        className="text-left min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2.5 cursor-pointer group"
                      >
                        <span className="text-[11px] font-extrabold text-[#B91C1C] whitespace-nowrap shrink-0">
                          {creator}
                        </span>
                        <span className="text-[13px] font-bold text-[#0F1F3D] group-hover:text-[#1350BE] truncate">
                          {cleanHeadline}
                        </span>
                      </button>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="hidden md:inline font-mono text-[11px] text-[#657998] tabular-nums">
                          {item.publishedDate.slice(5)}
                        </span>
                        {item.sourceUrl && (
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#B91C1C] hover:underline whitespace-nowrap"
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

            {/* Right (5 cols): Compact Official Patch & Developer Letter Chronicle */}
            <div className="lg:col-span-5 rpg-card rounded-2xl overflow-hidden flex flex-col">
              <div className="px-4 py-2.5 bg-[#0B2354] text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Newspaper className="w-4 h-4 text-[#F7E099] shrink-0" />
                  <h2 className="font-sans text-[13.5px] font-extrabold truncate">
                    커뮤니티 이슈 · 공식 패치 · 픽업 일정
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="text-xs font-bold text-[#F7E099] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  전체 보기 →
                </button>
              </div>
              <div className="divide-y divide-[#E6EEF9] flex-1">
                {officialNews.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenNewsPost(item.id)}
                    className="w-full px-4 py-2.5 text-left hover:bg-[#F5F9FF] transition-colors flex flex-col gap-0.5 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="text-[#1350BE]">{item.category}</span>
                      <span className="font-mono text-[#657998] tabular-nums">
                        {item.publishedDate}
                      </span>
                    </div>
                    <h3 className="text-[13px] font-extrabold text-[#0F1F3D] group-hover:text-[#1350BE] leading-snug line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-[11.5px] text-[#546885] line-clamp-1">
                      {item.summary}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4 Azur Promilia Sky Sanctuary Portals */}
      <section aria-labelledby="portals-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="font-celestial text-[11px] font-bold text-[#8A6114] tracking-[0.16em]">
              SANCTUARY PORTALS
            </div>
            <h2 id="portals-heading" className="font-fantasy text-2xl sm:text-[26px] font-bold text-[#0F1F3D] mt-0.5">
              성림자 전략 서고 · 주요 도구
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {portals.map((p) => (
            <button
              key={p.view}
              type="button"
              onClick={() => onNavigate(p.view)}
              className="group text-left rounded-2xl rpg-card-interactive overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-[#0C275E]">
                <PortalArtwork
                  variant={p.idx}
                  customUrl={media.banners[p.idx + 1]?.url}
                  alt={p.title}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(9, 28, 70, 0.88) 0%, rgba(12, 39, 94, 0.28) 62%, rgba(12, 39, 94, 0.06) 100%)',
                  }}
                />
                <div className="absolute bottom-3.5 left-5 right-5 flex items-end justify-between gap-3">
                  <div>
                    <div className="font-celestial text-[11px] font-bold text-[#F7E099] tracking-[0.14em]">
                      {p.roman}
                    </div>
                    <div className="font-fantasy text-xl font-bold text-white mt-0.5">{p.title}</div>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-white/18 border border-[#F7E099]/50 text-[#F7E099] flex items-center justify-center group-hover:bg-[#E8C268] group-hover:text-[#091E46] transition-colors shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <p className="text-sm text-[#405475] leading-relaxed">{p.desc}</p>
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#1350BE]">
                  {p.icon}
                  <span>{p.meta}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Editorial Grimoire Meta Reference Strip (Live Editable via Admin CMS) */}
      <section
        aria-labelledby="meta-guide-heading"
        className="rpg-card rounded-2xl divide-y lg:divide-y-0 lg:divide-x divide-[#E2EAF6] grid grid-cols-1 lg:grid-cols-3 overflow-hidden"
      >
        <div className="p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#8A6114]">
            <span>01. 0티어 메타 기준</span>
            <span>루비 · 도산소옥 · 샬레 · 성림자 · 루루카 · 멧사</span>
          </div>
          <h3 id="meta-guide-heading" className="text-base font-extrabold text-[#0F1F3D]">
            {siteContent.metaCard1Title}
          </h3>
          <p className="text-sm text-[#405475] leading-relaxed">{siteContent.metaCard1Body}</p>
        </div>

        <div className="p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#1350BE]">
            <span>02. 상시 선택권 · 미래시</span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> 12월 검증
            </span>
          </div>
          <h3 className="text-base font-extrabold text-[#0F1F3D]">{siteContent.metaCard2Title}</h3>
          <p className="text-sm text-[#405475] leading-relaxed">{siteContent.metaCard2Body}</p>
        </div>

        <div className="p-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#5B3CC4]">
            <span>03. 키보 · 반짝 인자 원칙</span>
            <span>영리한 두뇌 1기</span>
          </div>
          <h3 className="text-base font-extrabold text-[#0F1F3D]">{siteContent.metaCard3Title}</h3>
          <p className="text-sm text-[#405475] leading-relaxed">{siteContent.metaCard3Body}</p>
        </div>
      </section>
    </div>
  );
}
