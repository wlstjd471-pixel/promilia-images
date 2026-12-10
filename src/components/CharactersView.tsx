import React, { useMemo, useState } from 'react';
import { ArrowRight, Crown, LayoutGrid, Search, Sparkles, TableProperties } from 'lucide-react';
import { CHARACTERS, isMainRole } from '../data/characters';
import { ALL_ATTRS, ROLE_COLORS, ROLES, TIER_STYLE_CLASSES, tierByLabel } from '../data/elements';
import { getKibo } from '../data/kibos';
import type { CharRole, Character, ElementAttr, MediaStore } from '../types/promilia';
import { ArchivalPortrait, ElementLabel } from './PromiliaArtwork';

interface CharactersViewProps {
  media: MediaStore;
  onApplyMainDealer: (charId: string) => void;
}

const TIER_ROWS = [
  {
    tier: '0티어',
    sub: '메타 최정상 · 필수 핵심',
    tone: 'gold' as const,
  },
  {
    tier: '0.5티어',
    sub: '최상위 주력 · 상시 선택권 1순위',
    tone: 'amber' as const,
  },
  {
    tier: '1티어',
    sub: '속성 주력 딜러 · 핵심 격파/힐러',
    tone: 'azure' as const,
  },
  {
    tier: '1.5티어',
    sub: '속성·기믹 특화 파츠',
    tone: 'indigo' as const,
  },
  {
    tier: '2티어',
    sub: '초반 배포 · 대체 운용',
    tone: 'teal' as const,
  },
  {
    tier: '2.5티어',
    sub: '입문·저투자 구간',
    tone: 'slate' as const,
  },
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
    <div className="space-y-6">
      {/* Header & Fantasy Filter Console */}
      <section className="rpg-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="font-celestial text-[11px] font-bold text-[#855D14] tracking-[0.16em]">
              HALL OF STARBORN HEROES · DEC 2026 META
            </div>
            <h1 className="font-fantasy text-2xl sm:text-[28px] font-bold text-[#111D36] mt-0.5">
              24인 캐릭터 티어표 · 공식 스킬 도감
            </h1>
            <p className="text-sm text-[#40516E] mt-1">
              2026년 11월 말~12월 초 실전 메타(직접 피해 vs 초월 피해)와 공식 스킬·각인 시너지를 객관적으로 반영했습니다. 서포터·격파 캐릭터를 선택하면 1슬롯이 아닌 2·3슬롯에 자동 배치됩니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* View Mode Switcher: Tier Matrix vs Card Codex */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFE9DA] border border-[#DDD2B8]">
              <button
                type="button"
                onClick={() => setDisplayMode('tier')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                  displayMode === 'tier'
                    ? 'bg-[#0A152E] text-[#F5DC93] shadow-xs'
                    : 'text-[#4C5E7A] hover:text-[#111D36]'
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
                    ? 'bg-[#0A152E] text-[#F5DC93] shadow-xs'
                    : 'text-[#4C5E7A] hover:text-[#111D36]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                상세 카드 도감
              </button>
            </div>

            <div className="text-sm font-semibold text-[#40516E] tabular-nums whitespace-nowrap">
              표시 중 <strong className="text-[#111D36]">{filtered.length}</strong> / 24명
            </div>
          </div>
        </div>

        {/* Meta Revision Summary Banner */}
        <div className="rounded-xl bg-[#FBF6E8] border border-[#E5D3A7] px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs text-[#3C2F16]">
          <div className="flex items-start sm:items-center gap-2">
            <Crown className="w-4 h-4 text-[#B88628] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong className="text-[#855D14]">12/09 파괴덱 이슈 반영:</strong> 노노(2돌)의 원사이클 그로기·「맹렬한 추격」 6중첩을 앞세운 루비·난향자·노노(2돌) 파괴덱이 도산소옥 국룰 딜량을 추월하며 <strong>루비 0티어</strong> 및 <strong>노노(2돌)·난향자 0.5티어</strong> 승격 · 파란타는 5★ 파괴 대체재(1티어)
            </span>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#855D14] whitespace-nowrap shrink-0">
            노노 2돌 파괴덱(루노난) 반영
          </span>
        </div>

        <div className="flex flex-col md:flex-row gap-3 pt-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#647592] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="캐릭터 이름, 세력, 스킬 검색"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="캐릭터 이름, 스킬, 각인, 세력 검색..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#D4C8AD] bg-[#FAF7F0] focus:bg-white text-sm text-[#111D36] placeholder:text-[#7D8AA1]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EFE9DA]">
            {(['ALL', 'SINGLE', 'DUAL'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  modeFilter === m
                    ? 'bg-white text-[#111D36] shadow-xs'
                    : 'text-[#4C5E7A] hover:text-[#111D36]'
                }`}
              >
                {m === 'ALL' ? '전체 구성' : m === 'SINGLE' ? '단일 속성' : '듀얼 속성'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#ECE4D2]">
          <span className="text-xs font-bold text-[#647592] mr-1">역할군</span>
          <button
            type="button"
            onClick={() => setRoleFilter('ALL')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              roleFilter === 'ALL'
                ? 'bg-[#0A152E] text-[#F5DC93]'
                : 'bg-[#F3EFE4] text-[#40516E] hover:bg-[#E7E0CE]'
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
                  ? 'bg-[#0A152E] text-[#F5DC93]'
                  : 'bg-[#F3EFE4] text-[#40516E] hover:bg-[#E7E0CE]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#ECE4D2]">
          <span className="text-xs font-bold text-[#647592] mr-1">속성</span>
          <button
            type="button"
            onClick={() => setAttrFilter('ALL')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              attrFilter === 'ALL'
                ? 'bg-[#154EC2] text-white'
                : 'bg-[#F3EFE4] text-[#40516E] hover:bg-[#E7E0CE]'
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
                  ? 'bg-[#154EC2] text-white'
                  : 'bg-[#F3EFE4] text-[#40516E] hover:bg-[#E7E0CE]'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rpg-card rounded-2xl p-12 text-center space-y-3">
          <p className="text-base font-bold text-[#111D36]">조건에 맞는 캐릭터가 없습니다.</p>
          <p className="text-sm text-[#4C5E7A]">검색어나 속성·역할 필터를 초기화해 다시 확인해 보세요.</p>
          <button
            type="button"
            onClick={() => {
              setRoleFilter('ALL');
              setAttrFilter('ALL');
              setModeFilter('ALL');
              setSearch('');
            }}
            className="px-4 py-2 rounded-lg bg-[#0A152E] text-[#F5DC93] text-sm font-bold cursor-pointer"
          >
            필터 초기화
          </button>
        </div>
      ) : displayMode === 'tier' ? (
        /* Authentic RPG Role-Matrix Tier Chart View */
        <section aria-label="실전 메타 티어표 매트릭스" className="space-y-4">
          {/* Desktop Column Legend */}
          <div className="hidden lg:grid lg:grid-cols-[148px_1fr_1fr_1fr] gap-3 px-4 py-2.5 rounded-xl bg-[#0A152E] text-[#F5DC93] text-xs font-extrabold tracking-wide">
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
                  className="group w-full text-left rounded-xl border border-[#E2D9C5] bg-[#FFFEFA] hover:border-[#C6973C] hover:bg-[#FFFBF0] p-3 transition-all flex items-start gap-3 cursor-pointer"
                >
                  <div className="w-14 h-16 rounded-lg overflow-hidden border border-[#D8CBAF] shrink-0">
                    <ArchivalPortrait
                      type="char"
                      item={c}
                      imageUrl={media.images[`char:${c.id}`]}
                      variant="thumb"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-baseline justify-between gap-1.5">
                      <strong className="text-sm font-extrabold text-[#111D36] group-hover:text-[#154EC2] truncate">
                        {c.name}
                      </strong>
                      <span className="text-[11px] font-bold text-[#855D14] whitespace-nowrap shrink-0">
                        {c.rarity}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-1.5 text-[11px]">
                      <span className="font-bold" style={{ color: ROLE_COLORS[c.role].text }}>
                        {c.role}
                      </span>
                      <span className="text-[#C5B99E]">·</span>
                      <ElementLabel attr={c.mainAttr} />
                      {c.subAttr && (
                        <>
                          <span className="text-[#C5B99E]">/</span>
                          <ElementLabel attr={c.subAttr} />
                        </>
                      )}
                    </div>
                    <p className="text-[11.5px] text-[#40516E] leading-snug line-clamp-2">
                      {c.skillSummary || c.desc}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
                      <span className="text-[#647592] truncate">
                        키보 <strong className="text-[#111D36]">{bestKiboName}</strong>
                      </span>
                      <span className="font-extrabold text-[#154EC2] opacity-80 group-hover:opacity-100 whitespace-nowrap shrink-0">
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
                className="rpg-card rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-[148px_1fr_1fr_1fr]"
              >
                {/* Tier Crest Spine */}
                <div className="p-4 lg:p-5 bg-[#FAF6EC] border-b lg:border-b-0 lg:border-r border-[#E6DEC9] flex lg:flex-col items-center lg:items-start justify-between lg:justify-center gap-2">
                  <span
                    className={`inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg text-base font-extrabold tracking-tight ${TIER_STYLE_CLASSES[row.tone]}`}
                  >
                    {row.tier}
                  </span>
                  <p className="text-xs font-bold text-[#5E4B26] lg:mt-1">{row.sub}</p>
                </div>

                {/* Column 1: Main DPS */}
                <div className="p-3.5 space-y-2.5 border-b lg:border-b-0 lg:border-r border-[#EFE8D8]">
                  <div className="lg:hidden text-[11px] font-extrabold text-[#855D14]">
                    메인 딜러 · 맹공 / 폭발
                  </div>
                  {dpsList.length > 0 ? (
                    dpsList.map(renderMiniCard)
                  ) : (
                    <div className="h-full min-h-[60px] flex items-center justify-center text-xs text-[#9AA6B8]">
                      —
                    </div>
                  )}
                </div>

                {/* Column 2: Breaker */}
                <div className="p-3.5 space-y-2.5 border-b lg:border-b-0 lg:border-r border-[#EFE8D8]">
                  <div className="lg:hidden text-[11px] font-extrabold text-[#855D14]">
                    아머 격파 · 파괴
                  </div>
                  {breakList.length > 0 ? (
                    breakList.map(renderMiniCard)
                  ) : (
                    <div className="h-full min-h-[60px] flex items-center justify-center text-xs text-[#9AA6B8]">
                      —
                    </div>
                  )}
                </div>

                {/* Column 3: Support */}
                <div className="p-3.5 space-y-2.5">
                  <div className="lg:hidden text-[11px] font-extrabold text-[#855D14]">
                    핵심 서포터 · 증폭 / 부여
                  </div>
                  {supList.length > 0 ? (
                    supList.map(renderMiniCard)
                  ) : (
                    <div className="h-full min-h-[60px] flex items-center justify-center text-xs text-[#9AA6B8]">
                      —
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      ) : (
        /* Detailed Subculture Tarot Card Codex Grid */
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
              <article
                key={c.id}
                className="rpg-card-interactive rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="relative h-56 w-full overflow-hidden border-b border-[#E5DEC9]">
                  <ArchivalPortrait
                    type="char"
                    item={c}
                    imageUrl={media.images[`char:${c.id}`]}
                    variant="stage"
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
                      <h2 className="font-fantasy text-lg font-bold text-[#111D36] truncate">
                        {c.name}
                      </h2>
                      <span className="text-xs font-extrabold text-[#855D14] whitespace-nowrap shrink-0">
                        {c.rarity}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#40516E]">
                      <span className="font-bold" style={{ color: roleCol.text }}>
                        {c.role}
                      </span>
                      <span aria-hidden="true" className="text-[#C5B99E]">
                        ·
                      </span>
                      <ElementLabel attr={c.mainAttr} showHanja />
                      {c.subAttr ? (
                        <>
                          <span aria-hidden="true" className="text-[#C5B99E]">
                            /
                          </span>
                          <ElementLabel attr={c.subAttr} showHanja />
                        </>
                      ) : (
                        <span className="text-[#647592]">(단일)</span>
                      )}
                    </div>

                    <div className="text-xs text-[#647592]">
                      {c.faction} · {c.race}
                    </div>

                    {c.skillSummary && (
                      <div className="rounded-lg bg-[#FAF6EC] border border-[#EAE0C8] px-3 py-2 text-xs text-[#3C2F16] leading-relaxed">
                        <span className="inline-flex items-center gap-1 font-extrabold text-[#855D14] mr-1">
                          <Sparkles className="w-3 h-3" /> 스킬
                        </span>
                        {c.skillSummary}
                      </div>
                    )}

                    <p className="text-xs text-[#40516E] leading-relaxed">
                      {c.metaNote || c.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#ECE4D2] space-y-2.5">
                    <div className="text-xs text-[#546885] truncate">
                      추천 키보 <strong className="text-[#111D36] ml-1">{bestKiboNames}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => onApplyMainDealer(c.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#0A152E] hover:bg-[#19356B] text-[#F5DC93] text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      {isMainRole(c) ? '1슬롯 메인딜 조합 적용' : '2·3슬롯 최적 파티 적용'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
