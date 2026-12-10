import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { CHARACTERS, QUICK_MAIN_IDS, getChar } from '../data/characters';
import {
  KIBO_CAT_MAP,
  KIBO_ROLE_COLORS,
  ROLE_COLORS,
  SHINY_TEXT_COLORS,
  TIER_GROUP_META,
  TIER_STYLE_CLASSES,
  tierByLabel,
} from '../data/elements';
import { KIBOS, SHINY_DEFS, getKibo } from '../data/kibos';
import type { EvalSlot, MediaStore } from '../types/promilia';
import {
  evaluateParty,
  evaluateSupportForMainDealer,
  getDynamicDuos,
} from '../utils/partyEngine';
import { ArchivalPortrait, ElementLabel, SpotlightCard } from './PromiliaArtwork';

interface EvaluatorViewProps {
  slots: [EvalSlot, EvalSlot, EvalSlot];
  autoBestOnSlot1: boolean;
  media: MediaStore;
  onToggleAutoBest: () => void;
  onApplyBestForCurrent: () => void;
  onClearSlots: () => void;
  onQuickMainSelect: (charId: string) => void;
  onOpenCharPicker: (slotIdx: number) => void;
  onOpenKiboPicker: (slotIdx: number) => void;
  onChangeShiny: (slotIdx: number, shiny: string) => void;
  onFixCleverDup: () => void;
  onApplyDuo: (duoIdx: number) => void;
  onPlaceSupport: (slotIdx: number, charId: string) => void;
  onEquipKibo: (slotIdx: number, kiboCode: string) => void;
  onOpenKiboDetail: (kiboCode: string) => void;
}

export function EvaluatorView({
  slots,
  autoBestOnSlot1,
  media,
  onToggleAutoBest,
  onApplyBestForCurrent,
  onClearSlots,
  onQuickMainSelect,
  onOpenCharPicker,
  onOpenKiboPicker,
  onChangeShiny,
  onFixCleverDup,
  onApplyDuo,
  onPlaceSupport,
  onEquipKibo,
  onOpenKiboDetail,
}: EvaluatorViewProps) {
  const [recTab, setRecTab] = useState<'duos' | 'supports' | 'kibos'>('duos');

  const ev = useMemo(() => evaluateParty(slots), [slots]);
  const mainChar = getChar(slots[0].charId);
  const duos = useMemo(() => getDynamicDuos(mainChar), [mainChar]);

  const rankedSupports = useMemo(() => {
    if (!mainChar) return [];
    return CHARACTERS.filter((c) => c.id !== mainChar.id)
      .map((c) => ({ c, rank: evaluateSupportForMainDealer(mainChar.id, c.id, null) }))
      .sort((a, b) => b.rank.score - a.rank.score || b.c.score - a.c.score);
  }, [mainChar]);

  const rankedKibos = useMemo(() => {
    const partyChars = slots.map((s) => getChar(s.charId)).filter(Boolean);
    const partyAttrs = new Set<string>();
    partyChars.forEach((c) => {
      if (!c) return;
      partyAttrs.add(c.mainAttr);
      if (c.subAttr) partyAttrs.add(c.subAttr);
    });
    return KIBOS.filter((k) => k.isCore && k.isFinal)
      .map((k) => {
        let sc = 50;
        if (partyChars.some((c) => c && c.bestKibos.includes(k.code))) sc += 45;
        if (k.attrs.some((a) => partyAttrs.has(a))) sc += 20;
        return { k, sc };
      })
      .sort((a, b) => b.sc - a.sc)
      .slice(0, 12);
  }, [slots]);

  const slotMeta = [
    { label: 'SLOT 01', roleTitle: '메인 딜러', desc: '화력 핵심 · 추천 기준' },
    { label: 'SLOT 02', roleTitle: '서포터 · 증폭', desc: '각인 공급 · 버프 시너지' },
    { label: 'SLOT 03', roleTitle: '서포터 · 부여/파괴', desc: '방깎 · 회복 · 아머 격파' },
  ];

  return (
    <div className="space-y-8">
      {/* Unboxed 2026 Editorial Masthead & Quick Control Strip */}
      <header className="pb-6 border-b border-[#DEBD8A]/18 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="font-celestial text-[11px] font-bold text-[#F4C474] tracking-[0.18em]">
              PARTY BUILDER · REAL-TIME ENGINE
            </div>
            <h1 className="font-fantasy text-3xl sm:text-[36px] font-extrabold text-[#FAF4EE] tracking-tight">
              파티 조합 측정기
            </h1>
            <p className="text-sm text-[#CFC0B6] leading-relaxed">
              1슬롯 메인딜러를 기준으로 각인 수급, 반짝 인자 중복, 키보 시너지를 실시간으로 진단합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={autoBestOnSlot1}
              onClick={onToggleAutoBest}
              className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoBestOnSlot1
                  ? 'bg-[#2A2014] border-[#E5B969]/55 text-[#F5DC9C]'
                  : 'bg-[#1A1512] border-[#DEBD8A]/20 text-[#C7B8A6]'
              }`}
            >
              <span>1슬롯 변경 시 베스트 자동 세팅</span>
              <span
                className={`w-8 h-4 rounded-full relative transition-colors ${
                  autoBestOnSlot1 ? 'bg-[#E5B969]' : 'bg-[#3D3228]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full transition-transform ${
                    autoBestOnSlot1 ? 'translate-x-4 bg-[#14100C]' : 'translate-x-0 bg-[#CFC0AE]'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onApplyBestForCurrent}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#D49744] via-[#E5B969] to-[#D49744] hover:brightness-110 text-[#14100C] text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              베스트 자동 세팅
            </button>

            <button
              type="button"
              onClick={onClearSlots}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DF866C]/35 bg-[#311A16] hover:bg-[#43231D] text-[#F4A090] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              초기화
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-4 border-t border-[#DEBD8A]/12">
          <span className="text-xs font-bold text-[#9E8D7B] mr-1.5">메인딜러 빠른 선택</span>
          {QUICK_MAIN_IDS.map((cid) => {
            const c = getChar(cid);
            if (!c) return null;
            const active = mainChar?.id === cid;
            return (
              <button
                key={cid}
                type="button"
                onClick={() => onQuickMainSelect(cid)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#E5B969] text-[#14100C]'
                    : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:bg-[#2A221B] hover:text-[#F7F1E8]'
                }`}
              >
                {c.name} <span className="opacity-80 font-medium">({c.baseTier})</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* 3-Column Party Atelier Stage */}
      <section aria-label="파티 3슬롯 편성" className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {slots.map((slot, idx) => {
          const c = getChar(slot.charId);
          const k = getKibo(slot.kiboNo);
          const catInfo = k ? KIBO_CAT_MAP[k.tacticalRole] : null;
          const charTier = c ? tierByLabel(c.baseTier) : null;
          const kiboTier = k ? tierByLabel(k.tier) : null;
          const isMainSlot = idx === 0;

          return (
            <SpotlightCard
              key={idx}
              className={`rounded-2xl overflow-hidden flex flex-col ${
                isMainSlot ? 'border-[#E5B969]/48' : ''
              }`}
            >
              {/* Slot Header */}
              <div
                className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
                  isMainSlot
                    ? 'bg-[#211A13] border-[#E5B969]/30 text-[#F7F1E8]'
                    : 'bg-[#15110E] border-[#DEBD8A]/14 text-[#EDE3D6]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`font-mono text-[11px] font-extrabold px-2 py-0.5 rounded whitespace-nowrap ${
                      isMainSlot
                        ? 'bg-[#E5B969] text-[#14100C]'
                        : 'bg-[#251E17] text-[#E5B969] border border-[#DEBD8A]/25'
                    }`}
                  >
                    {slotMeta[idx].label}
                  </span>
                  <span className="text-xs font-bold truncate">{slotMeta[idx].roleTitle}</span>
                </div>
                {charTier && (
                  <span
                    className={`text-xs font-extrabold px-2 py-0.5 rounded whitespace-nowrap ${TIER_STYLE_CLASSES[charTier.tone]}`}
                  >
                    {charTier.label}
                  </span>
                )}
              </div>

              {/* Character Portrait Stage */}
              <button
                type="button"
                onClick={() => onOpenCharPicker(idx)}
                aria-label={`${slotMeta[idx].label} 캐릭터 변경 (${c ? c.name : '비어 있음'})`}
                className="group relative h-64 sm:h-72 w-full bg-[#120F0C] border-b border-[#DEBD8A]/14 overflow-hidden text-left cursor-pointer"
              >
                {c ? (
                  <>
                    <ArchivalPortrait
                      type="char"
                      item={c}
                      imageUrl={media.images[`char:${c.id}`]}
                      variant="hero"
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 p-4 pt-16 text-[#F7F1E8]"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(17, 14, 12, 0.96) 0%, rgba(17, 14, 12, 0.72) 60%, transparent 100%)',
                      }}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="font-fantasy text-xl font-bold text-[#F7F1E8] truncate">
                            {c.name}
                          </span>
                          <span className="text-xs font-semibold text-[#E5B969] shrink-0">
                            {c.rarity}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[#E5B969] group-hover:text-[#F5DC9C] whitespace-nowrap shrink-0 transition-colors">
                          변경 ▾
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#E8DDD0]">
                        <span className="font-bold" style={{ color: ROLE_COLORS[c.role].text }}>
                          {c.role}
                        </span>
                        <span aria-hidden="true" className="text-[#DEBD8A]/35">
                          ·
                        </span>
                        <span>
                          {c.mainAttr}
                          {c.subAttr ? ` / ${c.subAttr}` : ' (단일)'}
                        </span>
                        <span aria-hidden="true" className="text-[#DEBD8A]/35">
                          ·
                        </span>
                        <span className="text-[#CFC0AE]">{c.dmgType}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#C7B8A6] truncate">{c.desc}</p>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#E5B969] hover:bg-[#1E1915] transition-colors">
                    <UserPlus className="w-7 h-7" />
                    <span className="text-sm font-bold text-[#F5EFE6]">24인 캐릭터 선택</span>
                    <span className="text-xs text-[#A89886]">{slotMeta[idx].desc}</span>
                  </div>
                )}
              </button>

              {/* Attached Kibo & Shiny Section */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4 bg-[#16120F]">
                <div className="flex gap-3.5 items-start">
                  <button
                    type="button"
                    onClick={() => onOpenKiboPicker(idx)}
                    aria-label={`${slotMeta[idx].label} 키보 변경`}
                    className="group w-[88px] aspect-[11/12] rounded-xl border border-[#DEBD8A]/22 hover:border-[#E5B969] bg-[#120F0C] overflow-hidden shrink-0 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {k ? (
                      <ArchivalPortrait
                        type="kibo"
                        item={k}
                        imageUrl={media.images[`kibo:${k.code}`]}
                        variant="thumb"
                      />
                    ) : (
                      <span className="text-xs font-bold text-[#E5B969]">+ 키보</span>
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#9E8D7B]">장착 키보</span>
                      {kiboTier && (
                        <span className="font-mono text-[11px] font-bold text-[#E5B969]">
                          {kiboTier.label}
                        </span>
                      )}
                    </div>

                    <div className="text-[15px] font-extrabold text-[#F5EFE6] truncate">
                      {k ? `No.${k.code} ${k.name}` : '키보 미장착'}
                    </div>

                    {k && (
                      <>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                          {k.attrs.map((a, ai) => (
                            <React.Fragment key={a}>
                              {ai > 0 && <span className="text-[#574A3E]">/</span>}
                              <ElementLabel attr={a} />
                            </React.Fragment>
                          ))}
                          <span className="text-[#574A3E]">·</span>
                          <span
                            className="font-bold"
                            style={{ color: KIBO_ROLE_COLORS[k.officialRole].text }}
                          >
                            {k.officialRole}
                          </span>
                          {catInfo && (
                            <>
                              <span className="text-[#574A3E]">·</span>
                              <span className="font-semibold" style={{ color: catInfo.color }}>
                                {catInfo.label}
                              </span>
                            </>
                          )}
                        </div>
                        {k.markEffect !== '없음' && (
                          <div className="text-xs font-bold text-[#E5B969]">{k.markEffect}</div>
                        )}
                      </>
                    )}

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenKiboPicker(idx)}
                        className="px-2.5 py-1 rounded-md bg-[#2A2014] hover:bg-[#E5B969] text-[#F5DC9C] hover:text-[#14100C] border border-[#E5B969]/35 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        키보 변경
                      </button>
                      {k && (
                        <button
                          type="button"
                          onClick={() => onOpenKiboDetail(k.code)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#211B16] hover:bg-[#2C241D] border border-[#DEBD8A]/16 text-[#CFC0AE] hover:text-[#F7F1E8] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3 h-3" />
                          인자 커스텀
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Shiny Selector */}
                <div className="pt-3 border-t border-[#DEBD8A]/12 flex items-center gap-3">
                  <label
                    htmlFor={`shiny-select-${idx}`}
                    className="text-xs font-bold text-[#A89886] whitespace-nowrap shrink-0"
                  >
                    반짝 인자
                  </label>
                  <select
                    id={`shiny-select-${idx}`}
                    value={slot.shiny}
                    onChange={(e) => onChangeShiny(idx, e.target.value)}
                    className="flex-1 h-9 px-2.5 rounded-lg border border-[#DEBD8A]/22 bg-[#120F0C] text-xs font-bold text-[#F5EFE6]"
                  >
                    {SHINY_DEFS.map((sh) => (
                      <option key={sh.id} value={sh.id}>
                        {sh.id}
                      </option>
                    ))}
                  </select>
                  <span
                    className="text-xs font-extrabold whitespace-nowrap shrink-0"
                    style={{ color: SHINY_TEXT_COLORS[slot.shiny] || '#C7B8A6' }}
                  >
                    {slot.shiny}
                  </span>
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </section>

      {/* Synergy Verdict & Coverage Panel */}
      <section className="warm-surface rounded-2xl p-5 sm:p-6 space-y-4">
        {ev.cleverDup && (
          <div className="rounded-xl bg-[#311A16] border border-[#DF866C]/40 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#FBD5CB]">
              <AlertTriangle className="w-4 h-4 text-[#F4A090] shrink-0" />
              <span>
                영리한 두뇌 중복 경고: 동일 파티에 2기 이상 배치되어 있습니다. 서포터 1기만 유지하세요.
              </span>
            </div>
            <button
              type="button"
              onClick={onFixCleverDup}
              className="px-3 py-1.5 rounded-md bg-[#C4563F] hover:bg-[#A94631] text-[#FFF9F2] text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              자동 교정
            </button>
          </div>
        )}

        {ev.mechWarnings.map((w, i) => (
          <div
            key={i}
            className="rounded-xl bg-[#2B2012] border border-[#E5B969]/38 p-3.5 flex items-center gap-2 text-sm font-semibold text-[#F5DC9C]"
          >
            <AlertTriangle className="w-4 h-4 text-[#E5B969] shrink-0" />
            <span>{w}</span>
          </div>
        ))}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Score & Tier Anchor */}
          <div className="lg:col-span-4 flex items-center gap-5 lg:border-r lg:border-[#DEBD8A]/14 lg:pr-6">
            <div
              className={`min-w-[100px] py-3.5 px-4 rounded-xl text-center shrink-0 ${
                ev.empty
                  ? 'bg-[#211B16] text-[#A89886] border border-[#DEBD8A]/14'
                  : TIER_STYLE_CLASSES[ev.tier.tone]
              }`}
            >
              <div className="text-[11px] font-bold opacity-90">파티 티어</div>
              <div className="text-2xl font-extrabold tabular-nums mt-0.5">
                {ev.empty ? '-' : ev.tier.label}
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-extrabold text-[#F7F1E8] tabular-nums">
                  {ev.score}
                </span>
                <span className="text-sm font-semibold text-[#9E8D7B]">/ 100점</span>
              </div>
              <div className="h-2 rounded-full bg-[#120F0C] overflow-hidden border border-[#DEBD8A]/14">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B97035] via-[#D98E45] to-[#E5B969] transition-all duration-300"
                  style={{ width: `${ev.score}%` }}
                />
              </div>
              <div className="text-xs font-bold text-[#E5B969] pt-0.5">{ev.tier.desc}</div>
            </div>
          </div>

          {/* Coverage & Diagnostic Notes */}
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                {ev.coverage.map((item) => (
                  <span
                    key={item.label}
                    className={`inline-flex items-center gap-1 font-bold ${
                      item.on ? 'text-[#8CC49E]' : 'text-[#6E5F50]'
                    }`}
                  >
                    <Check className={`w-3.5 h-3.5 ${item.on ? 'opacity-100' : 'opacity-30'}`} />
                    {item.label}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-4 text-xs font-semibold text-[#A89886] tabular-nums">
                <span>
                  평균 공격 <strong className="text-[#F5EFE6]">{ev.statsSummary.avgAtk}</strong>
                </span>
                <span>
                  최고 초월 <strong className="text-[#E5B969]">{ev.statsSummary.maxTrans}</strong>
                </span>
                <span>
                  합산 파괴 <strong className="text-[#F5EFE6]">{ev.statsSummary.sumBreak}</strong>
                </span>
              </div>
            </div>

            <ul className="space-y-1.5 pt-2.5 border-t border-[#DEBD8A]/12 text-[13.5px] text-[#CFC0AE]">
              {ev.notes.map((n, i) => (
                <li key={i} className="leading-relaxed">
                  · {n}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Real-Time Recommendations Section */}
      <section className="warm-surface rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#DEBD8A]/14">
          <div>
            <h2 className="font-fantasy text-xl font-bold text-[#F7F1E8]">
              {mainChar
                ? `${mainChar.name} 기준 실시간 2·3슬롯 & 키보 추천`
                : '1슬롯 메인딜러 기준 추천 표'}
            </h2>
            <p className="text-xs text-[#A89886] mt-0.5">
              검증된 베스트 듀오, 개별 서포터 티어, 파티 맞춤 최종 진화 키보를 바로 적용할 수 있습니다.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#120F0C] border border-[#DEBD8A]/18 self-start">
            {(
              [
                ['duos', '베스트 듀오'],
                ['supports', '2·3슬롯 개별 추천'],
                ['kibos', '맞춤 최종 키보'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRecTab(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  recTab === key
                    ? 'bg-[#E5B969] text-[#14100C] shadow-xs'
                    : 'text-[#B5A594] hover:text-[#F7F1E8]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {!mainChar ? (
          <div className="py-10 text-center text-sm text-[#9E8D7B]">
            1슬롯에 메인 딜러를 선택하면 실시간 추천 조합과 키보가 표시됩니다.
          </div>
        ) : recTab === 'duos' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {duos.map((d, i) => {
              const c2 = getChar(d.s2);
              const c3 = getChar(d.s3);
              const tierMeta = tierByLabel(d.tier);
              const kStr = d.kibos
                .map((code, ki) => `${getKibo(code)?.name || ''}(${d.shinys[ki]})`)
                .join(' · ');
              return (
                <div
                  key={`${d.s2}-${d.s3}-${i}`}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-4 ${
                    i === 0
                      ? 'border-[#E5B969]/48 bg-[#221B14]'
                      : 'border-[#DEBD8A]/16 bg-[#1C1713]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-base font-extrabold text-[#F5EFE6]">
                        {c2?.name} + {c3?.name}
                      </strong>
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-extrabold whitespace-nowrap ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
                      >
                        {tierMeta.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#CFC0AE] leading-relaxed">{d.note}</p>
                    <div className="pt-2 border-t border-[#DEBD8A]/12 text-xs font-semibold text-[#E5B969]">
                      키보: {kStr}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyDuo(i)}
                    className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                      i === 0
                        ? 'bg-[#E5B969] hover:bg-[#F1CA7E] text-[#14100C]'
                        : 'bg-[#2B2219] hover:bg-[#D98E45] text-[#F5DC9C] hover:text-[#14100C] border border-[#E5B969]/28'
                    }`}
                  >
                    이 조합 + 키보 일괄 적용
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : recTab === 'supports' ? (
          <div className="space-y-5">
            {TIER_GROUP_META.map((g) => {
              const items = rankedSupports.filter((x) => x.rank.group === g.key);
              if (!items.length) return null;
              return (
                <div key={g.key} className="space-y-2.5">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#DEBD8A]/14">
                    <h3 className="text-sm font-extrabold text-[#E5B969]">{g.title}</h3>
                    <span className="text-xs font-semibold text-[#9E8D7B] tabular-nums">
                      {items.length}명
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {items.map(({ c, rank }) => {
                      const tMeta = tierByLabel(rank.tier);
                      return (
                        <div
                          key={c.id}
                          className="rounded-xl border border-[#DEBD8A]/16 bg-[#1C1713] p-3.5 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#DEBD8A]/20 bg-[#120F0C] shrink-0">
                                <ArchivalPortrait
                                  type="char"
                                  item={c}
                                  imageUrl={media.images[`char:${c.id}`]}
                                  variant="thumb"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <strong className="text-sm font-extrabold text-[#F5EFE6] truncate">
                                    {c.name}
                                  </strong>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[11px] font-extrabold whitespace-nowrap ${TIER_STYLE_CLASSES[tMeta.tone]}`}
                                  >
                                    {tMeta.label}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 text-xs mt-0.5">
                                  <span
                                    className="font-bold"
                                    style={{ color: ROLE_COLORS[c.role].text }}
                                  >
                                    {c.role}
                                  </span>
                                  <span className="text-[#574A3E]">·</span>
                                  <ElementLabel attr={c.mainAttr} />
                                </div>
                              </div>
                            </div>
                            <p className="text-xs text-[#C7B8A6] leading-relaxed">{rank.reason}</p>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => onPlaceSupport(1, c.id)}
                              className="flex-1 py-1.5 rounded-md bg-[#251E18] border border-[#DEBD8A]/20 hover:border-[#E5B969] hover:text-[#F5DC9C] text-xs font-bold text-[#E6DBD0] transition-colors cursor-pointer"
                            >
                              2슬롯 배치
                            </button>
                            <button
                              type="button"
                              onClick={() => onPlaceSupport(2, c.id)}
                              className="flex-1 py-1.5 rounded-md bg-[#251E18] border border-[#DEBD8A]/20 hover:border-[#E5B969] hover:text-[#F5DC9C] text-xs font-bold text-[#E6DBD0] transition-colors cursor-pointer"
                            >
                              3슬롯 배치
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#8CC49E]">
              한 파티 내 동일 최종 진화체 키보 중복 장착이 가능합니다 (단, 영리한 두뇌 반짝 인자는 1기만 유지).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {rankedKibos.map(({ k }) => {
                const catInfo = KIBO_CAT_MAP[k.tacticalRole];
                return (
                  <div
                    key={k.code}
                    className="rounded-xl border border-[#DEBD8A]/16 bg-[#1C1713] p-3.5 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 aspect-[11/12] rounded-lg overflow-hidden border border-[#DEBD8A]/20 bg-[#120F0C] shrink-0">
                        <ArchivalPortrait
                          type="kibo"
                          item={k}
                          imageUrl={media.images[`kibo:${k.code}`]}
                          variant="thumb"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-extrabold text-[#F5EFE6] truncate">
                          No.{k.code} {k.name}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-1.5 text-xs mt-0.5">
                          <ElementLabel attr={k.mainAttr} />
                          <span className="text-[#574A3E]">·</span>
                          <span className="font-semibold" style={{ color: catInfo.color }}>
                            {catInfo.shortLabel}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map((si) => (
                        <button
                          key={si}
                          type="button"
                          onClick={() => onEquipKibo(si, k.code)}
                          className="flex-1 py-1.5 rounded-md bg-[#251E18] border border-[#DEBD8A]/20 hover:border-[#E5B969] hover:text-[#F5DC9C] text-xs font-bold text-[#E6DBD0] transition-colors cursor-pointer"
                        >
                          {si + 1}슬롯
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
