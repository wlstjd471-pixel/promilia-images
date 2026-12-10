import React, { useMemo } from 'react';
import { ArrowRight, Check, Pin, Sparkles } from 'lucide-react';
import { CHARACTERS, DEFAULT_OWNED, getChar, isMainRole } from '../data/characters';
import {
  KIBO_CAT_MAP,
  ROLE_COLORS,
  SHINY_TEXT_COLORS,
  TIER_STYLE_CLASSES,
  tierByLabel,
} from '../data/elements';
import { getKibo } from '../data/kibos';
import type { EvalSlot, MediaStore } from '../types/promilia';
import { buildSolverParties } from '../utils/partyEngine';
import { ArchivalPortrait, ElementLabel } from './PromiliaArtwork';

interface SolverViewProps {
  ownedChars: string[];
  solverCount: number;
  solverPins: (string | null)[];
  media: MediaStore;
  onToggleOwned: (charId: string) => void;
  onSetOwnedPreset: (ids: string[]) => void;
  onSetSolverCount: (n: number) => void;
  onSetPin: (partyIdx: number, charId: string | null) => void;
  onClearPins: () => void;
  onSendPartyToEvaluator: (slots: [EvalSlot, EvalSlot, EvalSlot], partyTitle: string) => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'error' | 'warn') => void;
}

export function SolverView({
  ownedChars,
  solverCount,
  solverPins,
  media,
  onToggleOwned,
  onSetOwnedPreset,
  onSetSolverCount,
  onSetPin,
  onClearPins,
  onSendPartyToEvaluator,
  onNotify,
}: SolverViewProps) {
  const ownedSet = useMemo(() => new Set(ownedChars), [ownedChars]);

  const ownedSorted = useMemo(
    () =>
      CHARACTERS.filter((c) => ownedSet.has(c.id)).sort(
        (a, b) => (isMainRole(a) ? 0 : 1) - (isMainRole(b) ? 0 : 1) || b.score - a.score
      ),
    [ownedSet]
  );

  const { parties, sanitizedPins } = useMemo(
    () => buildSolverParties(ownedChars, solverCount, solverPins),
    [ownedChars, solverCount, solverPins]
  );

  return (
    <div className="space-y-7">
      {/* Unboxed 2026 Editorial Masthead + Owned Character Pool */}
      <section className="pb-6 border-b border-[#DEBD8A]/16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="font-celestial text-[11px] font-bold text-[#F4C474] tracking-[0.18em]">
              AUTO FORMATION · 1~5 PARTY SOLVER
            </div>
            <h1 className="font-fantasy text-3xl sm:text-[34px] font-extrabold text-[#FAF4EE] mt-1">
              1~5파티 자동 편성 (메인딜러 핀 지원)
            </h1>
            <p className="text-sm text-[#CFC0B6] mt-1.5">
              보유 캐릭터(<strong className="text-[#F4C474]">{ownedSet.size}명</strong>)만으로 전역 중복 없이 최적 파티와 검증 키보를 자동 매칭합니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSetOwnedPreset([...DEFAULT_OWNED])}
              className="px-3 py-1.5 rounded-lg bg-[#1E1915] hover:bg-[#29211B] border border-[#DEBD8A]/20 text-xs font-bold text-[#EFE5D8] cursor-pointer transition-colors"
            >
              추천 보유 세팅
            </button>
            <button
              type="button"
              onClick={() => onSetOwnedPreset(CHARACTERS.map((c) => c.id))}
              className="px-3 py-1.5 rounded-lg bg-[#1E1915] hover:bg-[#29211B] border border-[#DEBD8A]/20 text-xs font-bold text-[#EFE5D8] cursor-pointer transition-colors"
            >
              전체 선택
            </button>
            <button
              type="button"
              onClick={() => {
                onSetOwnedPreset([]);
                onClearPins();
              }}
              className="px-3 py-1.5 rounded-lg border border-[#DF866C]/35 bg-[#311A16] hover:bg-[#43231D] text-xs font-bold text-[#F4A090] cursor-pointer transition-colors"
            >
              초기화
            </button>
          </div>
        </div>

        {/* Owned Character Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
          {CHARACTERS.map((c) => {
            const on = ownedSet.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => onToggleOwned(c.id)}
                className={`text-left rounded-xl border overflow-hidden transition-all cursor-pointer ${
                  on
                    ? 'border-[#E5B969] bg-[#241D17] ring-1 ring-[#E5B969]/55 opacity-100'
                    : 'border-[#DEBD8A]/14 bg-[#16120F] hover:border-[#DEBD8A]/40 opacity-70 hover:opacity-95'
                }`}
              >
                <div className="relative h-24 w-full bg-[#120F0D] overflow-hidden border-b border-[#DEBD8A]/12">
                  <ArchivalPortrait
                    type="char"
                    item={c}
                    imageUrl={media.images[`char:${c.id}`]}
                    variant="thumb"
                  />
                  <span
                    className={`absolute top-1.5 right-1.5 w-5 h-5 rounded flex items-center justify-center ${
                      on
                        ? 'bg-[#E5B969] text-[#14100C]'
                        : 'bg-[#120F0D]/85 border border-[#DEBD8A]/28 text-transparent'
                    }`}
                  >
                    {on && <Check className="w-3.5 h-3.5 stroke-[2.8]" />}
                  </span>
                </div>
                <div className="p-2">
                  <div className="text-xs font-extrabold text-[#F5EFE6] truncate">{c.name}</div>
                  <div className="flex items-center gap-1 text-[11px] mt-0.5">
                    <span className="font-bold" style={{ color: ROLE_COLORS[c.role].text }}>
                      {c.role}
                    </span>
                    <span className="text-[#574A3E]">·</span>
                    <span className="text-[#B5A594]">{c.mainAttr}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Party Count & Slot-1 Pin Bar */}
        <div className="pt-4 border-t border-[#DEBD8A]/12 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-sm font-extrabold text-[#F5EFE6] mr-1">목표 파티 수</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#15110E] border border-[#DEBD8A]/18">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onSetSolverCount(n)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer ${
                      solverCount === n
                        ? 'bg-[#E5B969] text-[#14100C]'
                        : 'text-[#B5A594] hover:text-[#F5EFE6]'
                    }`}
                  >
                    {n}파티
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-[#9E8D7B] tabular-nums ml-1">
                필요 {solverCount * 3}명 / 보유 {ownedSet.size}명
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                onNotify(
                  `보유 캐릭터 기준 ${parties.length}개 최적 파티가 편성되어 있습니다.`,
                  'success'
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#C8943C] via-[#E8BF71] to-[#C8943C] hover:from-[#D5A147] hover:to-[#D5A147] text-[#14100C] text-xs font-extrabold cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              편성 결과 확인
            </button>
          </div>

          <div className="rounded-xl bg-[#181411] border border-[#DEBD8A]/18 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#E5B969]">
                <Pin className="w-3.5 h-3.5" />
                <span>파티별 1슬롯 메인딜러 고정(핀) — 변경 즉시 2·3슬롯과 키보 재편성</span>
              </div>
              <button
                type="button"
                onClick={onClearPins}
                className="text-xs font-bold text-[#B5A594] hover:text-[#E5B969] cursor-pointer"
              >
                핀 모두 해제
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {Array.from({ length: solverCount }, (_, pi) => {
                const curPin = sanitizedPins[pi] || '';
                const otherPins = new Set(
                  sanitizedPins.filter((v, idx) => idx < solverCount && idx !== pi && v)
                );
                return (
                  <div
                    key={pi}
                    className={`rounded-lg bg-[#201A15] border p-2.5 space-y-1.5 ${
                      curPin ? 'border-[#E5B969]/60' : 'border-[#DEBD8A]/12'
                    }`}
                  >
                    <label
                      htmlFor={`solver-pin-${pi}`}
                      className="block font-mono text-[11px] font-bold text-[#B5A594]"
                    >
                      PARTY 0{pi + 1} · 1슬롯
                    </label>
                    <select
                      id={`solver-pin-${pi}`}
                      value={curPin}
                      onChange={(e) => onSetPin(pi, e.target.value || null)}
                      className="w-full h-9 px-2 rounded-md border border-[#DEBD8A]/22 bg-[#14100D] text-xs font-bold text-[#F5EFE6]"
                    >
                      <option value="">자동 추천 메인딜러</option>
                      {ownedSorted.map((c) => (
                        <option key={c.id} value={c.id} disabled={otherPins.has(c.id)}>
                          {c.name} ({c.role} · {c.baseTier})
                          {otherPins.has(c.id) ? ' [타 파티 고정]' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 3-Column Party Results */}
      {parties.length === 0 ? (
        <div className="warm-surface rounded-2xl p-12 text-center text-sm font-bold text-[#F4A090]">
          보유 캐릭터를 1명 이상 선택해 주세요.
        </div>
      ) : (
        <div className="space-y-5">
          {parties.map((p) => {
            const tierMeta = tierByLabel(p.ev.tier.label);
            return (
              <article
                key={p.num}
                className={`warm-surface rounded-2xl overflow-hidden ${
                  p.pinned ? 'border-[#E5B969]/55' : ''
                }`}
              >
                <div
                  className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 ${
                    p.pinned
                      ? 'bg-[#251D14] border-[#E5B969]/35'
                      : 'bg-[#16120F] border-[#DEBD8A]/12'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded bg-[#E5B969] text-[#14100C]">
                      PARTY 0{p.num}
                    </span>
                    <h2 className="font-fantasy text-lg font-bold text-[#F5EFE6]">
                      {p.mainName} 중심 파티
                    </h2>
                    {p.pinned && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#E5B969]">
                        <Pin className="w-3 h-3" /> 1슬롯 고정
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded text-xs font-extrabold ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
                    >
                      {tierMeta.label}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#E5B969] tabular-nums">
                      시너지 {p.ev.score}점
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSendPartyToEvaluator(p.slots, `PARTY ${p.num} (${p.mainName} 파티)`)
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#282019] hover:bg-[#E5B969] border border-[#E5B969]/40 text-[#F5EFE6] hover:text-[#14100C] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    측정기로 보내기
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {p.slots.map((s, si) => {
                      const c = getChar(s.charId);
                      const k = getKibo(s.kiboNo);
                      const catInfo = k ? KIBO_CAT_MAP[k.tacticalRole] : null;
                      return (
                        <div
                          key={si}
                          className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3.5 ${
                            si === 0
                              ? 'border-[#E5B969]/38 bg-[#221B15]'
                              : 'border-[#DEBD8A]/14 bg-[#1B1612]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className={si === 0 ? 'text-[#E5B969]' : 'text-[#C8B9A6]'}>
                              {si === 0 ? 'SLOT 01 · 메인 딜러' : `SLOT 0${si + 1} · 서포터`}
                            </span>
                            {c && <span className="text-[#9E8D7B]">{c.baseTier}</span>}
                          </div>

                          {c ? (
                            <>
                              <div className="flex items-center gap-3">
                                <div className="w-20 h-24 rounded-lg overflow-hidden border border-[#DEBD8A]/18 bg-[#14100D] shrink-0">
                                  <ArchivalPortrait
                                    type="char"
                                    item={c}
                                    imageUrl={media.images[`char:${c.id}`]}
                                    variant="thumb"
                                  />
                                </div>
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="text-base font-extrabold text-[#F5EFE6] truncate">
                                    {c.name}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-1.5 text-xs">
                                    <span
                                      className="font-bold"
                                      style={{ color: ROLE_COLORS[c.role].text }}
                                    >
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
                                  <p className="text-xs text-[#C7B8A6] line-clamp-2">{c.desc}</p>
                                </div>
                              </div>

                              <div className="pt-3 border-t border-[#DEBD8A]/12 flex items-center gap-3">
                                <div className="w-[60px] aspect-[11/12] rounded-lg overflow-hidden border border-[#DEBD8A]/18 bg-[#14100D] shrink-0">
                                  {k && (
                                    <ArchivalPortrait
                                      type="kibo"
                                      item={k}
                                      imageUrl={media.images[`kibo:${k.code}`]}
                                      variant="thumb"
                                    />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="text-xs font-extrabold text-[#F5EFE6] truncate">
                                    {k ? `No.${k.code} ${k.name}` : '키보 미장착'}
                                  </div>
                                  {k && (
                                    <div className="flex flex-wrap items-center gap-x-1.5 text-[11px]">
                                      <ElementLabel attr={k.mainAttr} />
                                      {catInfo && (
                                        <>
                                          <span className="text-[#574A3E]">·</span>
                                          <span
                                            className="font-semibold"
                                            style={{ color: catInfo.color }}
                                          >
                                            {catInfo.shortLabel}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  )}
                                  <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-bold">
                                    <span
                                      style={{ color: SHINY_TEXT_COLORS[s.shiny] || '#CFC0AE' }}
                                    >
                                      반짝: {s.shiny}
                                    </span>
                                    {k && k.markEffect !== '없음' && (
                                      <span className="text-[#E5B969]">· {k.markEffect}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </>
                          ) : (
                            <div className="py-12 text-center text-xs font-semibold text-[#8A7A69]">
                              남은 보유 캐릭터 없음 (빈 슬롯)
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-xl bg-[#15110E] border border-[#DEBD8A]/12 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-[#D3C5B5]">{p.explain}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[#8CC49E]">
                      {p.ev.coverage
                        .filter((x) => x.on)
                        .map((x) => (
                          <span key={x.label} className="inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            {x.label}
                          </span>
                        ))}
                    </div>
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
