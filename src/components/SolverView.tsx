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
    <div className="space-y-6">
      {/* Owned Roster Selection & Solver Config */}
      <section className="rpg-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="font-celestial text-[11px] font-bold text-[#855D14] tracking-[0.16em]">
              GRAND FORMATION OBSERVATORY
            </div>
            <h1 className="font-fantasy text-2xl sm:text-[28px] font-bold text-[#111D36] mt-0.5">
              1~5파티 자동 편성 (메인딜러 핀 지원)
            </h1>
            <p className="text-sm text-[#40516E] mt-1">
              보유 캐릭터(<strong>{ownedSet.size}명</strong>)만으로 전역 중복 없이 최적 파티와 검증
              키보를 자동 매칭합니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSetOwnedPreset([...DEFAULT_OWNED])}
              className="px-3 py-1.5 rounded-lg bg-[#F1F5FB] hover:bg-[#E2ECF9] text-xs font-bold text-[#324663] cursor-pointer"
            >
              추천 보유 세팅
            </button>
            <button
              type="button"
              onClick={() => onSetOwnedPreset(CHARACTERS.map((c) => c.id))}
              className="px-3 py-1.5 rounded-lg bg-[#F1F5FB] hover:bg-[#E2ECF9] text-xs font-bold text-[#324663] cursor-pointer"
            >
              전체 선택
            </button>
            <button
              type="button"
              onClick={() => {
                onSetOwnedPreset([]);
                onClearPins();
              }}
              className="px-3 py-1.5 rounded-lg border border-[#E6B8B8] bg-[#FFF5F5] text-xs font-bold text-[#B91C1C] cursor-pointer"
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
                className={`text-left rounded-lg border overflow-hidden transition-colors cursor-pointer ${
                  on
                    ? 'border-[#1D63E8] bg-[#EDF4FF] ring-1 ring-[#1D63E8]'
                    : 'border-[#DCE5F2] bg-white hover:border-[#9EBBE0] opacity-75 hover:opacity-100'
                }`}
              >
                <div className="relative h-24 w-full bg-[#F3F7FC] overflow-hidden border-b border-[#E3ECF7]">
                  <ArchivalPortrait
                    type="char"
                    item={c}
                    imageUrl={media.images[`char:${c.id}`]}
                    variant="thumb"
                  />
                  <span
                    className={`absolute top-1.5 right-1.5 w-5 h-5 rounded flex items-center justify-center text-white ${
                      on ? 'bg-[#1D63E8]' : 'bg-white/85 border border-[#B8CBE3]'
                    }`}
                  >
                    {on && <Check className="w-3.5 h-3.5" />}
                  </span>
                </div>
                <div className="p-2">
                  <div className="text-xs font-extrabold text-[#0F1E38] truncate">{c.name}</div>
                  <div className="flex items-center gap-1 text-[11px] mt-0.5">
                    <span className="font-bold" style={{ color: ROLE_COLORS[c.role].text }}>
                      {c.role}
                    </span>
                    <span className="text-[#B8CBE3]">·</span>
                    <span className="text-[#546885]">{c.mainAttr}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Party Count & Slot-1 Pin Bar */}
        <div className="pt-4 border-t border-[#E3ECF7] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-[#0F1E38] mr-1">목표 파티 수</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EDF3FB]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onSetSolverCount(n)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer ${
                      solverCount === n
                        ? 'bg-[#1D63E8] text-white'
                        : 'text-[#425573] hover:text-[#0F1E38]'
                    }`}
                  >
                    {n}파티
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-[#667999] tabular-nums ml-1">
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D63E8] hover:bg-[#154EC2] text-white text-xs font-bold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              편성 결과 확인
            </button>
          </div>

          <div className="rounded-lg bg-[#F5F9FF] border border-[#DCE5F2] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#154EC2]">
                <Pin className="w-3.5 h-3.5" />
                <span>파티별 1슬롯 메인딜러 고정(핀) — 변경 즉시 2·3슬롯과 키보 재편성</span>
              </div>
              <button
                type="button"
                onClick={onClearPins}
                className="text-xs font-bold text-[#546885] hover:text-[#0F1E38] cursor-pointer"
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
                    className={`rounded-lg bg-white border p-2.5 space-y-1.5 ${
                      curPin ? 'border-[#1D63E8]' : 'border-[#DCE5F2]'
                    }`}
                  >
                    <label
                      htmlFor={`solver-pin-${pi}`}
                      className="block font-mono text-[11px] font-bold text-[#546885]"
                    >
                      PARTY 0{pi + 1} · 1슬롯
                    </label>
                    <select
                      id={`solver-pin-${pi}`}
                      value={curPin}
                      onChange={(e) => onSetPin(pi, e.target.value || null)}
                      className="w-full h-9 px-2 rounded-md border border-[#C7D6EA] bg-[#F8FAFE] text-xs font-bold text-[#0F1E38]"
                    >
                      <option value="">자동 추천 메인딜러</option>
                      {ownedSorted.map((c) => (
                        <option
                          key={c.id}
                          value={c.id}
                          disabled={otherPins.has(c.id)}
                        >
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
        <div className="rounded-xl bg-white border border-[#D6E2F1] p-12 text-center text-sm font-bold text-[#B91C1C]">
          보유 캐릭터를 1명 이상 선택해 주세요.
        </div>
      ) : (
        <div className="space-y-5">
          {parties.map((p) => {
            const tierMeta = tierByLabel(p.ev.tier.label);
            return (
              <article
                key={p.num}
                className={`rpg-card rounded-2xl overflow-hidden ${
                  p.pinned ? 'border-[#C6973C]' : ''
                }`}
              >
                <div
                  className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 ${
                    p.pinned
                      ? 'bg-[#FBF4E1] border-[#E5D3A7]'
                      : 'bg-[#FAF6EC] border-[#E6DEC9]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded bg-[#0A152E] text-[#F5DC93]">
                      PARTY 0{p.num}
                    </span>
                    <h2 className="font-fantasy text-lg font-bold text-[#111D36]">
                      {p.mainName} 중심 파티
                    </h2>
                    {p.pinned && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8C6416]">
                        <Pin className="w-3 h-3" /> 1슬롯 고정
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded text-xs font-extrabold ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
                    >
                      {tierMeta.label}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#154EC2] tabular-nums">
                      시너지 {p.ev.score}점
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSendPartyToEvaluator(p.slots, `PARTY ${p.num} (${p.mainName} 파티)`)
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1D63E8] hover:bg-[#154EC2] text-white text-xs font-bold transition-colors cursor-pointer"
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
                          className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3.5 ${
                            si === 0
                              ? 'border-[#EAD9B0] bg-[#FFFDF8]'
                              : 'border-[#E3ECF7] bg-[#FAFBFD]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className={si === 0 ? 'text-[#8C6416]' : 'text-[#154EC2]'}>
                              {si === 0 ? 'SLOT 01 · 메인 딜러' : `SLOT 0${si + 1} · 서포터`}
                            </span>
                            {c && <span className="text-[#546885]">{c.baseTier}</span>}
                          </div>

                          {c ? (
                            <>
                              <div className="flex items-center gap-3">
                                <div className="w-20 h-24 rounded-lg overflow-hidden border border-[#D6E2F1] shrink-0">
                                  <ArchivalPortrait
                                    type="char"
                                    item={c}
                                    imageUrl={media.images[`char:${c.id}`]}
                                    variant="thumb"
                                  />
                                </div>
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="text-base font-extrabold text-[#0F1E38] truncate">
                                    {c.name}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-1.5 text-xs">
                                    <span
                                      className="font-bold"
                                      style={{ color: ROLE_COLORS[c.role].text }}
                                    >
                                      {c.role}
                                    </span>
                                    <span className="text-[#B8CBE3]">·</span>
                                    <ElementLabel attr={c.mainAttr} />
                                    {c.subAttr && (
                                      <>
                                        <span className="text-[#B8CBE3]">/</span>
                                        <ElementLabel attr={c.subAttr} />
                                      </>
                                    )}
                                  </div>
                                  <p className="text-xs text-[#546885] line-clamp-2">{c.desc}</p>
                                </div>
                              </div>

                              <div className="pt-3 border-t border-[#E6EEF8] flex items-center gap-3">
                                <div className="w-[60px] aspect-[11/12] rounded-lg overflow-hidden border border-[#D5E1F2] bg-[#EFF5FD] shrink-0">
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
                                  <div className="text-xs font-extrabold text-[#0F1E38] truncate">
                                    {k ? `No.${k.code} ${k.name}` : '키보 미장착'}
                                  </div>
                                  {k && (
                                    <div className="flex flex-wrap items-center gap-x-1.5 text-[11px]">
                                      <ElementLabel attr={k.mainAttr} />
                                      {catInfo && (
                                        <>
                                          <span className="text-[#B8CBE3]">·</span>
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
                                      style={{ color: SHINY_TEXT_COLORS[s.shiny] || '#425573' }}
                                    >
                                      반짝: {s.shiny}
                                    </span>
                                    {k && k.markEffect !== '없음' && (
                                      <span className="text-[#8C6416]">· {k.markEffect}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </>
                          ) : (
                            <div className="py-12 text-center text-xs font-semibold text-[#7D91B0]">
                              남은 보유 캐릭터 없음 (빈 슬롯)
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-lg bg-[#F6F9FE] border border-[#E3ECF7] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-[#324663]">{p.explain}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[#0F766E]">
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
