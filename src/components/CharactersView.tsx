import React, { useMemo, useState } from 'react';
import { ArrowRight, Crown, LayoutGrid, Search, Sparkles, TableProperties } from 'lucide-react';
import { CHARACTERS, isMainRole } from '../data/characters';
import { ALL_ATTRS, ROLE_COLORS, ROLES, TIER_STYLE_CLASSES, tierByLabel } from '../data/elements';
import { getKibo } from '../data/kibos';
import type { CharRole, Character, ElementAttr, MediaStore } from '../types/promilia';
import { ArchivalPortrait, ElementLabel, SpotlightCard } from './PromiliaArtwork';

interface CharactersViewProps {
  media: MediaStore;
  onApplyMainDealer: (charId: string) => void;
}

const TIER_ROWS = [
  { tier: '0티어', sub: '메타 최정상 · 필수 핵심', tone: 'gold' as const },
  { tier: '0.5티어', sub: '최상위 주력 · 상시 선택권 1순위', tone: 'amber' as const },
  { tier: '1티어', sub: '속성 주력 딜러 · 핵심 격파/힐러', tone: 'azure' as const },
  { tier: '1.5티어', sub: '속성·기믹 특화 파츠', tone: 'indigo' as const },
  { tier: '2티어', sub: '초반 배포 · 대체 운용', tone: 'teal' as const },
  { tier: '2.5티어', sub: '입문·저투자 구간', tone: 'slate' as const },
];

function getRoleColumn(c: Character): 'dps' | 'break' | 'support' {
  if (c.role === '맹공' || c.role === '폭발') return 'dps';
  if (c.role === '파괴') return 'break';
  return 'support';
}

export function CharactersView({ media, onApplyMainDealer }: CharactersViewProps) {
  const [displayMode, setDisplayMode] = useState<'tier' | 'cards'>('tier');
  const [roleFilter, setRoleFilter] = useState<'ALL' | CharRole>('ALL');
  const [attrFilter, setAttrFilter] = useState<'ALL' | ElementAttr>('ALL');
  const [modeFilter, setModeFilter] = useState<'ALL' | 'SINGLE' | 'DUAL'>('ALL');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHARACTERS.filter((c) => {
      if (roleFilter !== 'ALL' && c.role !== roleFilter) return false;
      if (attrFilter !== 'ALL' && c.mainAttr !== attrFilter && c.subAttr !== attrFilter) return false;
      if (modeFilter === 'SINGLE' && c.subAttr) return false;
      if (modeFilter === 'DUAL' && !c.subAttr) return false;
      if (q) {
        const hay = `${c.name} ${c.role} ${c.mainAttr} ${c.subAttr || ''} ${c.faction} ${c.race} ${c.desc} ${c.skillSummary || ''} ${c.metaNote || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [roleFilter, attrFilter, modeFilter, search]);

  return (
    <div className="space-y-7">
      {/* Unboxed 2026 Warm Editorial Masthead & Filter Console */}
      <section className="pb-6 border-b border-[#DEBD8A]/16 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="font-celestial text-[11px] font-bold text-[#F4C474] tracking-[0.18em]">
              CHARACTER TIER LIST · DEC 2026 META
            </div>
            <h1 className="font-fantasy text-3xl sm:text-[34px] font-extrabold text-[#FAF4EE] mt-1">
              캐릭터 티어표 · 24인 스킬 도감
            </h1>
            <p className="text-sm text-[#CFC0B6] mt-1.5 max-w-3xl">
              2026년 11월 말~12월 초 실전 메타(직접 피해 vs 초월 피해)와 공식 스킬·각인 시너지를 객관적으로 반영했습니다. 서포터·격파 캐릭터를 선택하면 1슬롯이 아닌 2·3슬롯에 자동 배치됩니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#16120F] border border-[#DEBD8A]/20">
              <button
                type="button"
                onClick={() => setDisplayMode('tier')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                  displayMode === 'tier'
                    ? 'bg-[#E5B969] text-[#14100C] shadow-xs'
                    : 'text-[#C8B9A6] hover:text-[#F5EFE6]'
                }`}
              >
                <TableProperties className="w-3.5 h-3.5" />
                티어표 한눈에 보기
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('cards')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                  displayMode === 'cards'
                    ? 'bg-[#E5B969] text-[#14100C] shadow-xs'
                    : 'text-[#C8B9A6] hover:text-[#F5EFE6]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                상세 카드 도감
              </button>
            </div>

            <div className="text-sm font-semibold text-[#B5A594] tabular-nums whitespace-nowrap">
              표시 중 <strong className="text-[#F5EFE6]">{filtered.length}</strong> / 24명
            </div>
          </div>
        </div>

        {/* Warm Antique Gold Meta Revision Briefing Strip */}
        <div className="rounded-xl bg-[#221A12]/90 border border-[#E5B969]/32 px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs text-[#EFE2CE]">
          <div className="flex items-start sm:items-center gap-2 leading-relaxed">
            <Crown className="w-4 h-4 text-[#E5B969] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong className="text-[#F3D284]">12/09 파괴덱 이슈 반영:</strong> 노노(2돌)의 원사이클 그로기·「맹렬한 추격」 6중첩을 앞세운 루비·난향자·노노(2돌) 파괴덱이 도산소옥 국룰 딜량을 추월하며 <strong className="text-white">루비 0티어</strong> 및 <strong className="text-white">노노(2돌)·난향자 0.5티어</strong> 승격 · 파란타는 5★ 파괴 대체재(1티어)
            </span>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#E5B969] whitespace-nowrap shrink-0">
            노노 2돌 파괴덱(루노난) 반영
          </span>
        </div>

        {/* Filter Controls */}
        <div className="space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#9E8D7B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="캐릭터 이름, 세력, 스킬 검색"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="캐릭터 이름, 스킬, 각인, 세력 검색..."
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#DEBD8A]/20 bg-[#15110E] focus:bg-[#1B1612] text-sm text-[#F5EFE6] placeholder:text-[#8A7A69]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#15110E] border border-[#DEBD8A]/18">
              {(['ALL', 'SINGLE', 'DUAL'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModeFilter(m)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    modeFilter === m
                      ? 'bg-[#2A221B] text-[#F5EFE6] shadow-xs'
                      : 'text-[#A89886] hover:text-[#F5EFE6]'
                  }`}
                >
                  {m === 'ALL' ? '전체 구성' : m === 'SINGLE' ? '단일 속성' : '듀얼 속성'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 pt-2 border-t border-[#DEBD8A]/10">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[#9E8D7B] mr-1">역할군</span>
              <button
                type="button"
                onClick={() => setRoleFilter('ALL')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  roleFilter === 'ALL'
                    ? 'bg-[#E5B969] text-[#14100C]'
                    : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:border-[#E5B969]/45 hover:text-[#F5EFE6]'
                }`}
              >
                전체
              </button>
              {ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    roleFilter === r
                      ? 'bg-[#E5B969] text-[#14100C]'
                      : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:border-[#E5B969]/45 hover:text-[#F5EFE6]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[#9E8D7B] mr-1">속성</span>
              <button
                type="button"
                onClick={() => setAttrFilter('ALL')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  attrFilter === 'ALL'
                    ? 'bg-[#D98E45] text-[#14100C]'
                    : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:border-[#E5B969]/45 hover:text-[#F5EFE6]'
                }`}
              >
                전체 속성
              </button>
              {ALL_ATTRS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAttrFilter(a)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    attrFilter === a
                      ? 'bg-[#D98E45] text-[#14100C]'
                      : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:border-[#E5B969]/45 hover:text-[#F5EFE6]'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="warm-surface rounded-2xl p-12 text-center space-y-3">
          <p className="text-base font-bold text-[#F5EFE6]">조건에 맞는 캐릭터가 없습니다.</p>
          <p className="text-sm text-[#B5A594]">검색어나 속성·역할 필터를 초기화해 다시 확인해 보세요.</p>
          <button
            type="button"
            onClick={() => {
              setRoleFilter('ALL');
              setAttrFilter('ALL');
              setModeFilter('ALL');
              setSearch('');
            }}
            className="px-4 py-2 rounded-lg bg-[#E5B969] text-[#14100C] text-sm font-extrabold cursor-pointer"
          >
            필터 초기화
          </button>
        </div>
      ) : displayMode === 'tier' ? (
        /* Warm Obsidian Architectural Role-Matrix Tier Chart */
        <section aria-label="실전 메타 티어표 매트릭스" className="space-y-4">
          <div className="hidden lg:grid lg:grid-cols-[156px_1fr_1fr_1fr] gap-3 px-4 py-3 rounded-xl bg-[#16120F] border border-[#DEBD8A]/18 text-[#E5B969] text-xs font-extrabold tracking-wide">
            <div>티어 등급</div>
            <div>메인 딜러 · 맹공 / 폭발</div>
            <div>아머 격파 · 파괴</div>
            <div>핵심 서포터 · 증폭 / 부여</div>
          </div>

          {TIER_ROWS.map((row) => {
            const rowChars = filtered.filter((c) => c.baseTier === row.tier);
            if (rowChars.length === 0) return null;

            const dpsList = rowChars.filter((c) => getRoleColumn(c) === 'dps');
            const breakList = rowChars.filter((c) => getRoleColumn(c) === 'break');
            const supList = rowChars.filter((c) => getRoleColumn(c) === 'support');

            const renderMiniCard = (c: Character) => {
              const bestKiboName = getKibo(c.bestKibos[0])?.name || '';
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onApplyMainDealer(c.id)}
                  className="group w-full text-left rounded-xl border border-[#DEBD8A]/14 bg-[#1E1915]/90 hover:border-[#E5B969]/55 hover:bg-[#27201A] p-3 transition-all flex items-start gap-3 cursor-pointer"
                >
                  <div className="w-14 h-16 rounded-lg overflow-hidden border border-[#DEBD8A]/20 bg-[#14100D] shrink-0">
                    <ArchivalPortrait
                      type="char"
                      item={c}
                      imageUrl={media.images[`char:${c.id}`]}
                      variant="thumb"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-baseline justify-between gap-1.5">
                      <strong className="text-sm font-extrabold text-[#F5EFE6] group-hover:text-[#E5B969] transition-colors truncate">
                        {c.name}
                      </strong>
                      <span className="text-[11px] font-bold text-[#E5B969] whitespace-nowrap shrink-0">
                        {c.rarity}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-1.5 text-[11.5px]">
                      <span className="font-bold" style={{ color: ROLE_COLORS[c.role].text }}>
                        {c.role}
                      </span>
                      <span className="text-[#574A3E]">·</span>
                      <ElementLabel attr={c.mainAttr} />
                      {c.subAttr && (
                        <>
                          <span className="text-[#574A3E]">/</span>
                          <ElementLabel attr={c.subAttr} />
                        </>
                      )}
                    </div>
                    <p className="text-[12px] text-[#CFC0AE] leading-snug line-clamp-2">
                      {c.skillSummary || c.desc}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
                      <span className="text-[#A89886] truncate">
                        키보 <strong className="text-[#EFE5D8]">{bestKiboName}</strong>
                      </span>
                      <span className="font-extrabold text-[#E5B969] group-hover:text-[#FBF0D9] whitespace-nowrap shrink-0 transition-colors">
                        {isMainRole(c) ? '1슬롯 조합 →' : '2·3슬롯 조합 →'}
                      </span>
                    </div>
                  </div>
                </button>
              );
            };

            return (
              <div
                key={row.tier}
                className="warm-surface rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-[156px_1fr_1fr_1fr]"
              >
                <div className="p-4 lg:p-5 bg-[#15110E] border-b lg:border-b-0 lg:border-r border-[#DEBD8A]/12 flex lg:flex-col items-center lg:items-start justify-between lg:justify-center gap-2">
                  <span
                    className={`inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg text-base font-extrabold tracking-tight ${TIER_STYLE_CLASSES[row.tone]}`}
                  >
                    {row.tier}
                  </span>
                  <p className="text-xs font-semibold text-[#B5A594] lg:mt-1">{row.sub}</p>
                </div>

                <div className="p-3.5 space-y-2.5 border-b lg:border-b-0 lg:border-r border-[#DEBD8A]/10">
                  <div className="lg:hidden text-[11px] font-extrabold text-[#E5B969]">
                    메인 딜러 · 맹공 / 폭발
                  </div>
                  {dpsList.length > 0 ? (
                    dpsList.map(renderMiniCard)
                  ) : (
                    <div className="h-full min-h-[60px] flex items-center justify-center text-xs text-[#6B5D50]">
                      —
                    </div>
                  )}
                </div>

                <div className="p-3.5 space-y-2.5 border-b lg:border-b-0 lg:border-r border-[#DEBD8A]/10">
                  <div className="lg:hidden text-[11px] font-extrabold text-[#E5B969]">
                    아머 격파 · 파괴
                  </div>
                  {breakList.length > 0 ? (
                    breakList.map(renderMiniCard)
                  ) : (
                    <div className="h-full min-h-[60px] flex items-center justify-center text-xs text-[#6B5D50]">
                      —
                    </div>
                  )}
                </div>

                <div className="p-3.5 space-y-2.5">
                  <div className="lg:hidden text-[11px] font-extrabold text-[#E5B969]">
                    핵심 서포터 · 증폭 / 부여
                  </div>
                  {supList.length > 0 ? (
                    supList.map(renderMiniCard)
                  ) : (
                    <div className="h-full min-h-[60px] flex items-center justify-center text-xs text-[#6B5D50]">
                      —
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      ) : (
        /* Detailed Warm Obsidian Tarot Card Codex */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((c) => {
            const tierMeta = tierByLabel(c.baseTier);
            const roleCol = ROLE_COLORS[c.role];
            const bestKiboNames = c.bestKibos
              .slice(0, 2)
              .map((code) => getKibo(code)?.name)
              .filter(Boolean)
              .join(', ');

            return (
              <SpotlightCard
                key={c.id}
                as="article"
                className="rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="relative h-56 w-full overflow-hidden border-b border-[#DEBD8A]/14 bg-[#14100D]">
                  <ArchivalPortrait
                    type="char"
                    item={c}
                    imageUrl={media.images[`char:${c.id}`]}
                    variant="hero"
                  />
                  <div className="absolute top-3 right-3">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-extrabold ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
                    >
                      {tierMeta.label}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-fantasy text-lg font-bold text-[#F5EFE6] truncate">
                        {c.name}
                      </h2>
                      <span className="text-xs font-extrabold text-[#E5B969] whitespace-nowrap shrink-0">
                        {c.rarity}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#CFC0AE]">
                      <span className="font-bold" style={{ color: roleCol.text }}>
                        {c.role}
                      </span>
                      <span aria-hidden="true" className="text-[#574A3E]">
                        ·
                      </span>
                      <ElementLabel attr={c.mainAttr} showHanja />
                      {c.subAttr ? (
                        <>
                          <span aria-hidden="true" className="text-[#574A3E]">
                            /
                          </span>
                          <ElementLabel attr={c.subAttr} showHanja />
                        </>
                      ) : (
                        <span className="text-[#9E8D7B]">(단일)</span>
                      )}
                    </div>

                    <div className="text-xs text-[#A89886]">
                      {c.faction} · {c.race}
                    </div>

                    {c.skillSummary && (
                      <div className="rounded-lg bg-[#221B15] border border-[#E5B969]/24 px-3 py-2 text-xs text-[#EDE2D5] leading-relaxed">
                        <span className="inline-flex items-center gap-1 font-extrabold text-[#E5B969] mr-1">
                          <Sparkles className="w-3 h-3" /> 스킬
                        </span>
                        {c.skillSummary}
                      </div>
                    )}

                    <p className="text-xs text-[#C7B8A6] leading-relaxed">
                      {c.metaNote || c.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#DEBD8A]/12 space-y-2.5">
                    <div className="text-xs text-[#A89886] truncate">
                      추천 키보 <strong className="text-[#F5EFE6] ml-1">{bestKiboNames}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => onApplyMainDealer(c.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#261E18] hover:bg-[#E5B969] text-[#E5B969] hover:text-[#14100C] border border-[#E5B969]/35 text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      {isMainRole(c) ? '1슬롯 메인딜 조합 적용' : '2·3슬롯 최적 파티 적용'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
