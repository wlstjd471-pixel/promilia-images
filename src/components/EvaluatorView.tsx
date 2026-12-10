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
import { ArchivalPortrait, ElementLabel } from './PromiliaArtwork';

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
    <div className="space-y-6">
      {/* Main-Dealer Quick Bar & Auto-Best Control */}
      <section className="rpg-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="font-celestial text-[11px] font-bold text-[#855D14] tracking-[0.16em]">
              STARLIGHT SYNERGY ARENA
            </div>
            <h1 className="font-fantasy text-2xl sm:text-[28px] font-bold text-[#111D36] mt-0.5">
              파티 조합 측정기
            </h1>
            <p className="text-sm text-[#40516E] mt-0.5">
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
                  ? 'bg-[#FBF4E1] border-[#D8B467] text-[#855D14]'
                  : 'bg-[#F8F5EC] border-[#DDD2B8] text-[#546885]'
              }`}
            >
              <span>1슬롯 변경 시 베스트 자동 세팅</span>
              <span
                className={`w-8 h-4 rounded-full relative transition-colors ${
                  autoBestOnSlot1 ? 'bg-[#B88628]' : 'bg-[#C4BEAE]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                    autoBestOnSlot1 ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onApplyBestForCurrent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A152E] hover:bg-[#19356B] text-[#F5DC93] text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              베스트 자동 세팅
            </button>

            <button
              type="button"
              onClick={onClearSlots}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6B8B8] bg-[#FFF5F5] hover:bg-[#FEE8E8] text-[#B91C1C] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              초기화
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[#ECE4D2]">
          <span className="text-xs font-bold text-[#647592] mr-1">메인딜러 빠른 선택</span>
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
                    ? 'bg-[#0A152E] text-[#F5DC93]'
                    : 'bg-[#F3EFE4] text-[#324663] hover:bg-[#E7E0CE]'
                }`}
              >
                {c.name} <span className="opacity-75 font-medium">({c.baseTier})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3-Column Party Stage */}
      <section aria-label="파티 3슬롯 편성" className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {slots.map((slot, idx) => {
          const c = getChar(slot.charId);
          const k = getKibo(slot.kiboNo);
          const catInfo = k ? KIBO_CAT_MAP[k.tacticalRole] : null;
          const charTier = c ? tierByLabel(c.baseTier) : null;
          const kiboTier = k ? tierByLabel(k.tier) : null;
          const isMainSlot = idx === 0;

          return (
            <div
              key={idx}
              className={`rpg-card rounded-2xl overflow-hidden flex flex-col ${
                isMainSlot ? 'border-[#C6973C]' : ''
              }`}
            >
              {/* Slot Header */}
              <div
                className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
                  isMainSlot
                    ? 'bg-[#0A152E] border-[#C6973C]/45 text-white'
                    : 'bg-[#FAF6EC] border-[#E6DEC9] text-[#111D36]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded whitespace-nowrap ${
                      isMainSlot ? 'bg-[#C9952D] text-[#0A152E]' : 'bg-[#0A152E] text-[#F5DC93]'
                    }`}
                  >
                    {slotMeta[idx].label}
                  </span>
                  <span className="text-xs font-bold truncate">
                    {slotMeta[idx].roleTitle}
                  </span>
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
                className="group relative h-64 sm:h-72 w-full bg-[#EDF3FB] border-b border-[#E3ECF7] overflow-hidden text-left cursor-pointer"
              >
                {c ? (
                  <>
                    <ArchivalPortrait
                      type="char"
                      item={c}
                      imageUrl={media.images[`char:${c.id}`]}
                      variant="stage"
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 p-4 pt-12 text-white"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(9, 20, 42, 0.92) 0%, rgba(9, 20, 42, 0.54) 62%, transparent 100%)',
                      }}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="text-xl font-extrabold truncate">{c.name}</span>
                          <span className="text-xs font-semibold text-[#F4D382] shrink-0">
                            {c.rarity}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-[#DCE8FA] group-hover:text-white whitespace-nowrap shrink-0">
                          변경 ▾
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#E4EEFC]">
                        <span className="font-bold">{c.role}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {c.mainAttr}
                          {c.subAttr ? ` / ${c.subAttr}` : ' (단일)'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#B8D0F4]">{c.dmgType}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#CBDBF4] truncate">{c.desc}</p>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#154EC2] hover:bg-[#E4EEFC] transition-colors">
                    <UserPlus className="w-7 h-7" />
                    <span className="text-sm font-bold">24인 캐릭터 선택</span>
                    <span className="text-xs text-[#667999]">{slotMeta[idx].desc}</span>
                  </div>
                )}
              </button>

              {/* Attached Kibo & Shiny Section */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4 bg-white">
                <div className="flex gap-3.5 items-start">
                  <button
                    type="button"
                    onClick={() => onOpenKiboPicker(idx)}
                    aria-label={`${slotMeta[idx].label} 키보 변경`}
                    className="group w-[88px] aspect-[11/12] rounded-xl border border-[#D5E1F2] hover:border-[#1D63E8] bg-[#EFF5FD] overflow-hidden shrink-0 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {k ? (
                      <ArchivalPortrait
                        type="kibo"
                        item={k}
                        imageUrl={media.images[`kibo:${k.code}`]}
                        variant="thumb"
                      />
                    ) : (
                      <span className="text-xs font-bold text-[#154EC2]">+ 키보</span>
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#667999]">장착 키보</span>
                      {kiboTier && (
                        <span className="font-mono text-[11px] font-bold text-[#154EC2]">
                          {kiboTier.label}
                        </span>
                      )}
                    </div>

                    <div className="text-[15px] font-extrabold text-[#0F1E38] truncate">
                      {k ? `No.${k.code} ${k.name}` : '키보 미장착'}
                    </div>

                    {k && (
                      <>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                          {k.attrs.map((a, ai) => (
                            <React.Fragment key={a}>
                              {ai > 0 && <span className="text-[#B8CBE3]">/</span>}
                              <ElementLabel attr={a} />
                            </React.Fragment>
                          ))}
                          <span className="text-[#B8CBE3]">·</span>
                          <span
                            className="font-bold"
                            style={{ color: KIBO_ROLE_COLORS[k.officialRole].text }}
                          >
                            {k.officialRole}
                          </span>
                          {catInfo && (
                            <>
                              <span className="text-[#B8CBE3]">·</span>
                              <span className="font-semibold" style={{ color: catInfo.color }}>
                                {catInfo.label}
                              </span>
                            </>
                          )}
                        </div>
                        {k.markEffect !== '없음' && (
                          <div className="text-xs font-bold text-[#8C6416]">{k.markEffect}</div>
                        )}
                      </>
                    )}

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenKiboPicker(idx)}
                        className="px-2.5 py-1 rounded-md bg-[#EDF4FF] hover:bg-[#1D63E8] text-[#154EC2] hover:text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        키보 변경
                      </button>
                      {k && (
                        <button
                          type="button"
                          onClick={() => onOpenKiboDetail(k.code)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F3F6FB] hover:bg-[#E4EDF9] text-[#324663] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3 h-3" />
                          인자 커스텀
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Shiny Selector */}
                <div className="pt-3 border-t border-[#E6EEF8] flex items-center gap-3">
                  <label
                    htmlFor={`shiny-select-${idx}`}
                    className="text-xs font-bold text-[#546885] whitespace-nowrap shrink-0"
                  >
                    반짝 인자
                  </label>
                  <select
                    id={`shiny-select-${idx}`}
                    value={slot.shiny}
                    onChange={(e) => onChangeShiny(idx, e.target.value)}
                    className="flex-1 h-9 px-2.5 rounded-lg border border-[#C7D6EA] bg-[#F8FAFE] text-xs font-bold text-[#0F1E38]"
                  >
                    {SHINY_DEFS.map((sh) => (
                      <option key={sh.id} value={sh.id}>
                        {sh.id}
                      </option>
                    ))}
                  </select>
                  <span
                    className="text-xs font-extrabold whitespace-nowrap shrink-0"
                    style={{ color: SHINY_TEXT_COLORS[slot.shiny] || '#425573' }}
                  >
                    {slot.shiny}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Synergy Verdict & Coverage Panel */}
      <section className="rpg-card rounded-2xl p-5 sm:p-6 space-y-4">
        {ev.cleverDup && (
          <div className="rounded-lg bg-[#FFF5F5] border border-[#F3BDBD] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#B91C1C]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                영리한 두뇌 중복 경고: 동일 파티에 2기 이상 배치되어 있습니다. 서포터 1기만 유지하세요.
              </span>
            </div>
            <button
              type="button"
              onClick={onFixCleverDup}
              className="px-3 py-1.5 rounded-md bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              자동 교정
            </button>
          </div>
        )}

        {ev.mechWarnings.map((w, i) => (
          <div
            key={i}
            className="rounded-lg bg-[#FFFBEB] border border-[#F3D892] p-3.5 flex items-center gap-2 text-sm font-semibold text-[#92400E]"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{w}</span>
          </div>
        ))}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Score & Tier Anchor */}
          <div className="lg:col-span-4 flex items-center gap-5 lg:border-r lg:border-[#E3ECF7] lg:pr-6">
            <div
              className={`min-w-[96px] py-3.5 px-4 rounded-xl text-center shrink-0 ${
                ev.empty ? 'bg-[#E2EAF4] text-[#425573]' : TIER_STYLE_CLASSES[ev.tier.tone]
              }`}
            >
              <div className="text-[11px] font-semibold opacity-90">파티 티어</div>
              <div className="text-2xl font-extrabold tabular-nums mt-0.5">
                {ev.empty ? '-' : ev.tier.label}
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-extrabold text-[#0F1E38] tabular-nums">
                  {ev.score}
                </span>
                <span className="text-sm font-semibold text-[#667999]">/ 100점</span>
              </div>
              <div className="h-2 rounded-full bg-[#E6EEF8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1D63E8] transition-all duration-300"
                  style={{ width: `${ev.score}%` }}
                />
              </div>
              <div className="text-xs font-bold text-[#154EC2] pt-0.5">{ev.tier.desc}</div>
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
                      item.on ? 'text-[#0F766E]' : 'text-[#8FA2BF]'
                    }`}
                  >
                    <Check className={`w-3.5 h-3.5 ${item.on ? 'opacity-100' : 'opacity-25'}`} />
                    {item.label}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-4 text-xs font-semibold text-[#425573] tabular-nums">
                <span>
                  평균 공격 <strong className="text-[#0F1E38]">{ev.statsSummary.avgAtk}</strong>
                </span>
                <span>
                  최고 초월 <strong className="text-[#8C6416]">{ev.statsSummary.maxTrans}</strong>
                </span>
                <span>
                  합산 파괴 <strong className="text-[#0F1E38]">{ev.statsSummary.sumBreak}</strong>
                </span>
              </div>
            </div>

            <ul className="space-y-1 pt-2 border-t border-[#E6EEF8] text-[13px] text-[#324663]">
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
      <section className="rpg-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#ECE4D2]">
          <div>
            <h2 className="font-fantasy text-xl font-bold text-[#111D36]">
              {mainChar
                ? `${mainChar.name} 기준 실시간 2·3슬롯 & 키보 추천`
                : '1슬롯 메인딜러 기준 추천 표'}
            </h2>
            <p className="text-xs text-[#40516E] mt-0.5">
              검증된 베스트 듀오, 개별 서포터 티어, 파티 맞춤 최종 진화 키보를 바로 적용할 수 있습니다.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EDF3FB] self-start">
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
                    ? 'bg-white text-[#0F1E38] shadow-xs'
                    : 'text-[#546885] hover:text-[#0F1E38]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {!mainChar ? (
          <div className="py-10 text-center text-sm text-[#667999]">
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
                  className={`rounded-lg border p-4 flex flex-col justify-between gap-4 ${
                    i === 0 ? 'border-[#D6B46C] bg-[#FFFDF8]' : 'border-[#DCE5F2] bg-[#F9FBFE]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-base font-extrabold text-[#0F1E38]">
                        {c2?.name} + {c3?.name}
                      </strong>
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-extrabold whitespace-nowrap ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
                      >
                        {tierMeta.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#425573] leading-relaxed">{d.note}</p>
                    <div className="pt-2 border-t border-[#E6EEF8] text-xs font-semibold text-[#154EC2]">
                      키보: {kStr}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyDuo(i)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#1D63E8] hover:bg-[#154EC2] text-white text-xs font-bold transition-colors cursor-pointer"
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
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#E3ECF7]">
                    <h3 className="text-sm font-extrabold text-[#0F1E38]">{g.title}</h3>
                    <span className="text-xs font-semibold text-[#667999] tabular-nums">
                      {items.length}명
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {items.map(({ c, rank }) => {
                      const tMeta = tierByLabel(rank.tier);
                      return (
                        <div
                          key={c.id}
                          className="rounded-lg border border-[#DCE5F2] bg-[#F9FBFE] p-3.5 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#D6E2F1] shrink-0">
                                <ArchivalPortrait
                                  type="char"
                                  item={c}
                                  imageUrl={media.images[`char:${c.id}`]}
                                  variant="thumb"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <strong className="text-sm font-extrabold text-[#0F1E38] truncate">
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
                                  <span className="text-[#B8CBE3]">·</span>
                                  <ElementLabel attr={c.mainAttr} />
                                </div>
                              </div>
                            </div>
                            <p className="text-xs text-[#425573] leading-relaxed">{rank.reason}</p>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => onPlaceSupport(1, c.id)}
                              className="flex-1 py-1.5 rounded-md bg-white border border-[#C7D6EA] hover:border-[#1D63E8] hover:text-[#154EC2] text-xs font-bold text-[#324663] transition-colors cursor-pointer"
                            >
                              2슬롯 배치
                            </button>
                            <button
                              type="button"
                              onClick={() => onPlaceSupport(2, c.id)}
                              className="flex-1 py-1.5 rounded-md bg-white border border-[#C7D6EA] hover:border-[#1D63E8] hover:text-[#154EC2] text-xs font-bold text-[#324663] transition-colors cursor-pointer"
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
            <p className="text-xs font-semibold text-[#0F766E]">
              한 파티 내 동일 최종 진화체 키보 중복 장착이 가능합니다 (단, 영리한 두뇌 반짝 인자는 1기만 유지).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {rankedKibos.map(({ k }) => {
                const catInfo = KIBO_CAT_MAP[k.tacticalRole];
                return (
                  <div
                    key={k.code}
                    className="rounded-lg border border-[#DCE5F2] bg-[#F9FBFE] p-3.5 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 aspect-[11/12] rounded-lg overflow-hidden border border-[#D5E1F2] bg-[#EFF5FD] shrink-0">
                        <ArchivalPortrait
                          type="kibo"
                          item={k}
                          imageUrl={media.images[`kibo:${k.code}`]}
                          variant="thumb"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-extrabold text-[#0F1E38] truncate">
                          No.{k.code} {k.name}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-1.5 text-xs mt-0.5">
                          <ElementLabel attr={k.mainAttr} />
                          <span className="text-[#B8CBE3]">·</span>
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
                          className="flex-1 py-1.5 rounded-md bg-white border border-[#C7D6EA] hover:border-[#1D63E8] hover:text-[#154EC2] text-xs font-bold text-[#324663] transition-colors cursor-pointer"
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
