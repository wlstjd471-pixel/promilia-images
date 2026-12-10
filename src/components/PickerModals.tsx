import React, { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CHARACTERS, getChar } from '../data/characters';
import {
  ALL_ATTRS,
  KIBO_CAT_MAP,
  KIBO_ROLE_CATEGORIES,
  KIBO_ROLE_COLORS,
  ROLE_COLORS,
  ROLES,
  TIER_GROUP_META,
  TIER_STYLE_CLASSES,
  tierByLabel,
} from '../data/elements';
import { KIBOS } from '../data/kibos';
import type {
  CharRole,
  ElementAttr,
  EvalSlot,
  Kibo,
  KiboSlotRec,
  KiboTacticalRole,
  MediaStore,
} from '../types/promilia';
import {
  evaluateMainDealerRank,
  evaluateSupportForMainDealer,
  recommendKiboForSlot,
} from '../utils/partyEngine';
import { ArchivalPortrait, ElementLabel } from './PromiliaArtwork';

interface CharPickerModalProps {
  slotIdx: number;
  evalSlots: [EvalSlot, EvalSlot, EvalSlot];
  media: MediaStore;
  onSelect: (charId: string) => void;
  onClose: () => void;
}

export function CharPickerModal({
  slotIdx,
  evalSlots,
  media,
  onSelect,
  onClose,
}: CharPickerModalProps) {
  const [quickFilter, setQuickFilter] = useState<'ALL' | 'TOP'>('ALL');
  const [roleFilter, setRoleFilter] = useState<'ALL' | CharRole>('ALL');
  const [attrFilter, setAttrFilter] = useState<'ALL' | ElementAttr>('ALL');

  const mainChar = getChar(evalSlots[0].charId);
  const isSupportSlot = slotIdx === 1 || slotIdx === 2;
  const otherSlotIdx = slotIdx === 1 ? 2 : slotIdx === 2 ? 1 : -1;
  const otherSlotCharId = otherSlotIdx !== -1 ? evalSlots[otherSlotIdx].charId : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const evaluated = useMemo(() => {
    return CHARACTERS.map((c) => ({
      c,
      ev:
        isSupportSlot && mainChar
          ? evaluateSupportForMainDealer(mainChar.id, c.id, otherSlotCharId)
          : evaluateMainDealerRank(c),
    }))
      .filter(({ c, ev }) => {
        if (isSupportSlot && mainChar && c.id === mainChar.id && quickFilter === 'TOP') return false;
        if (quickFilter === 'TOP' && !['0티어', '0.5티어', '1티어'].includes(ev.tier)) return false;
        if (roleFilter !== 'ALL' && c.role !== roleFilter) return false;
        if (attrFilter !== 'ALL' && c.mainAttr !== attrFilter && c.subAttr !== attrFilter) return false;
        return true;
      })
      .sort((a, b) => b.ev.score - a.ev.score || b.c.score - a.c.score);
  }, [isSupportSlot, mainChar, otherSlotCharId, quickFilter, roleFilter, attrFilter]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0907]/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="char-picker-title"
        className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-[#181411] border border-[#DEBD8A]/25 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-[#13100D] border-b border-[#DEBD8A]/14 text-[#F7F1E8] flex items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] font-semibold text-[#E5B969]">
              SLOT 0{slotIdx + 1} · SYNERGY PICKER
            </div>
            <h2 id="char-picker-title" className="text-base font-extrabold text-[#F7F1E8] mt-0.5">
              {isSupportSlot
                ? `슬롯 ${slotIdx + 1} 서포터 선택 ${mainChar ? `(${mainChar.name} 기준 실시간 정렬)` : ''}`
                : '슬롯 1 메인딜러 선택'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="캐릭터 선택 창 닫기"
            className="p-1.5 rounded-lg text-[#B5A594] hover:text-[#F7F1E8] hover:bg-[#27201A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 bg-[#15110E] border-b border-[#DEBD8A]/14 space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setQuickFilter('ALL')}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                quickFilter === 'ALL'
                  ? 'bg-[#E5B969] text-[#14100C]'
                  : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE] hover:text-[#F7F1E8]'
              }`}
            >
              전체 보기
            </button>
            <button
              type="button"
              onClick={() => setQuickFilter('TOP')}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                quickFilter === 'TOP'
                  ? 'bg-[#E5B969] text-[#14100C]'
                  : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE] hover:text-[#F7F1E8]'
              }`}
            >
              추천 상위 (0~1티어)
            </button>
            <span className="text-[#574A3E] mx-1">|</span>
            <button
              type="button"
              onClick={() => setRoleFilter('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                roleFilter === 'ALL'
                  ? 'bg-[#D98E45] text-[#14100C]'
                  : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE] hover:text-[#F7F1E8]'
              }`}
            >
              전체 직업
            </button>
            {ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                  roleFilter === r
                    ? 'bg-[#D98E45] text-[#14100C]'
                    : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE] hover:text-[#F7F1E8]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAttrFilter('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                attrFilter === 'ALL'
                  ? 'bg-[#D98E45] text-[#14100C]'
                  : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE] hover:text-[#F7F1E8]'
              }`}
            >
              전체 속성
            </button>
            {ALL_ATTRS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAttrFilter(a)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                  attrFilter === a
                    ? 'bg-[#D98E45] text-[#14100C]'
                    : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE] hover:text-[#F7F1E8]'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-[#120F0C] space-y-5">
          {evaluated.length === 0 ? (
            <div className="rounded-xl bg-[#1C1713] border border-[#DEBD8A]/14 p-10 text-center text-sm text-[#A89886]">
              선택한 필터 조건에 맞는 캐릭터가 없습니다.
            </div>
          ) : (
            TIER_GROUP_META.map((g) => {
              const items = evaluated.filter((x) => x.ev.group === g.key);
              if (!items.length) return null;
              return (
                <div key={g.key} className="space-y-2.5">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#DEBD8A]/14">
                    <h3 className="text-xs font-extrabold text-[#E5B969]">{g.title}</h3>
                    <span className="text-xs font-semibold text-[#9E8D7B]">{items.length}명</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {items.map(({ c, ev }) => {
                      const placedIdx = evalSlots.findIndex((s) => s.charId === c.id);
                      const tierMeta = tierByLabel(ev.tier);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            onSelect(c.id);
                            onClose();
                          }}
                          className={`text-left rounded-xl bg-[#1C1713] hover:bg-[#261F19] border p-3 flex flex-col gap-2 hover:border-[#E5B969]/55 transition-colors cursor-pointer ${
                            placedIdx === slotIdx
                              ? 'border-[#E5B969] ring-1 ring-[#E5B969]/55'
                              : 'border-[#DEBD8A]/16'
                          }`}
                        >
                          <div className="flex items-center gap-3 w-full">
                            <div className="w-16 h-20 rounded-md overflow-hidden border border-[#DEBD8A]/20 bg-[#120F0C] shrink-0">
                              <ArchivalPortrait
                                type="char"
                                item={c}
                                imageUrl={media.images[`char:${c.id}`]}
                                variant="thumb"
                              />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <strong className="text-sm font-extrabold text-[#F5EFE6] truncate">
                                  {c.name}
                                </strong>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[11px] font-extrabold whitespace-nowrap ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
                                >
                                  {tierMeta.label}
                                </span>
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
                              <p className="text-xs text-[#C7B8A6] line-clamp-2 leading-snug">
                                {ev.reason}
                              </p>
                            </div>
                          </div>
                          {placedIdx !== -1 && (
                            <div className="text-[11px] font-bold text-[#E5B969] text-right">
                              {placedIdx === slotIdx
                                ? '현재 슬롯 배치 중'
                                : `슬롯 ${placedIdx + 1} 배치 중 (클릭 시 맞교환)`}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

interface KiboPickerModalProps {
  slotIdx: number;
  evalSlots: [EvalSlot, EvalSlot, EvalSlot];
  media: MediaStore;
  onSelect: (kiboCode: string | null) => void;
  onClose: () => void;
}

export function KiboPickerModal({
  slotIdx,
  evalSlots,
  media,
  onSelect,
  onClose,
}: KiboPickerModalProps) {
  const [activeCat, setActiveCat] = useState<'ALL' | KiboTacticalRole>('ALL');
  const [showAll216, setShowAll216] = useState(false);
  const [query, setQuery] = useState('');

  const mainChar = getChar(evalSlots[0].charId);
  const slotChar = getChar(evalSlots[slotIdx].charId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const allEvaluated = useMemo(
    () => KIBOS.map((k) => ({ k, ev: recommendKiboForSlot(slotChar, mainChar, slotIdx, k) })),
    [slotChar, mainChar, slotIdx]
  );

  const matchesCat = (k: Kibo, catKey: 'ALL' | KiboTacticalRole) => {
    if (catKey === 'ALL') return true;
    return k.tacticalRole === catKey || k.subRoles.includes(catKey);
  };

  const renderCard = (k: Kibo, ev: KiboSlotRec) => {
    const isCur = String(evalSlots[slotIdx].kiboNo) === k.code;
    const catInfo = KIBO_CAT_MAP[k.tacticalRole];
    const tierMeta = tierByLabel(ev.tier);
    return (
      <button
        key={k.code}
        type="button"
        onClick={() => {
          onSelect(k.code);
          onClose();
        }}
        className={`text-left rounded-xl bg-[#1C1713] hover:bg-[#261F19] border p-3 flex items-center gap-3 hover:border-[#E5B969]/55 transition-colors cursor-pointer ${
          isCur ? 'border-[#E5B969] ring-1 ring-[#E5B969]/55' : 'border-[#DEBD8A]/16'
        }`}
      >
        <div className="w-16 aspect-[11/12] rounded-lg overflow-hidden border border-[#DEBD8A]/20 bg-[#120F0C] shrink-0">
          <ArchivalPortrait
            type="kibo"
            item={k}
            imageUrl={media.images[`kibo:${k.code}`]}
            variant="thumb"
          />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <strong className="text-sm font-extrabold text-[#F5EFE6] truncate">
              No.{k.code} {k.name}
            </strong>
            <span
              className={`px-1.5 py-0.5 rounded text-[11px] font-extrabold whitespace-nowrap ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
            >
              {tierMeta.label}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-1.5 text-xs">
            <ElementLabel attr={k.mainAttr} />
            <span className="text-[#574A3E]">·</span>
            <span
              className="font-bold"
              style={{ color: KIBO_ROLE_COLORS[k.officialRole].text }}
            >
              {k.officialRole}
            </span>
            <span className="text-[#574A3E]">·</span>
            <span className="font-semibold" style={{ color: catInfo.color }}>
              {catInfo.shortLabel}
            </span>
          </div>
          <p className="text-xs text-[#C7B8A6] line-clamp-2 leading-snug">{ev.reason}</p>
        </div>
      </button>
    );
  };

  const q = query.trim().toLowerCase();
  const orderedCats =
    slotIdx === 0
      ? [
          KIBO_CAT_MAP.mark_partner,
          KIBO_CAT_MAP.buff_partner,
          KIBO_CAT_MAP.deal,
          KIBO_CAT_MAP.mark_sup,
          KIBO_CAT_MAP.buff_sup,
        ]
      : [
          KIBO_CAT_MAP.mark_sup,
          KIBO_CAT_MAP.buff_sup,
          KIBO_CAT_MAP.deal,
          KIBO_CAT_MAP.mark_partner,
          KIBO_CAT_MAP.buff_partner,
        ];

  const searchedList = useMemo(() => {
    if (!q) return [];
    return allEvaluated
      .filter(({ k }) => {
        const catLabel = KIBO_CAT_MAP[k.tacticalRole]?.label || '';
        const hay =
          `no.${k.code} ${k.code} ${k.name} ${k.attrs.join(' ')} ${k.officialRole} ${catLabel} ${k.markEffect} ${k.keywords.join(' ')} ${(k.skills || []).join(' ')}`.toLowerCase();
        return hay.includes(q) && matchesCat(k, activeCat);
      })
      .sort((a, b) => b.ev.score - a.ev.score || a.k.numOrder - b.k.numOrder);
  }, [q, allEvaluated, activeCat]);

  const dexList = useMemo(() => {
    if (!showAll216 || q) return [];
    return allEvaluated
      .filter(({ k }) => matchesCat(k, activeCat))
      .sort((a, b) => a.k.numOrder - b.k.numOrder);
  }, [showAll216, q, allEvaluated, activeCat]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0907]/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kibo-picker-title"
        className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-[#181411] border border-[#DEBD8A]/25 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-[#13100D] border-b border-[#DEBD8A]/14 text-[#F7F1E8] flex items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] font-semibold text-[#E5B969]">
              5-ROLE KIBO PICKER · SLOT 0{slotIdx + 1}
            </div>
            <h2 id="kibo-picker-title" className="text-base font-extrabold text-[#F7F1E8] mt-0.5">
              슬롯 {slotIdx + 1} 키보 선택 {slotChar ? `(${slotChar.name} 기준 맞춤 추천)` : ''}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="키보 선택 창 닫기"
            className="p-1.5 rounded-lg text-[#B5A594] hover:text-[#F7F1E8] hover:bg-[#27201A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 bg-[#15110E] border-b border-[#DEBD8A]/14 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#9E8D7B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="키보 모달 검색"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="키보 이름, 도감 번호(001~200A), 속성, 각인 검색..."
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#DEBD8A]/22 bg-[#120F0C] text-sm text-[#F5EFE6] placeholder:text-[#8A7B6B]"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowAll216((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                showAll216
                  ? 'bg-[#D98E45] text-[#14100C]'
                  : 'bg-[#211B16] border border-[#DEBD8A]/20 text-[#E6DBD0]'
              }`}
            >
              {showAll216 ? '5대 포지션 분류 보기' : '전체 216종 도감순 보기'}
            </button>

            <button
              type="button"
              onClick={() => {
                onSelect(null);
                onClose();
              }}
              className="px-3 py-1.5 rounded-lg border border-[#DF866C]/35 bg-[#311A16] hover:bg-[#43231D] text-xs font-bold text-[#F4A090] whitespace-nowrap cursor-pointer"
            >
              장착 해제
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCat('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                activeCat === 'ALL'
                  ? 'bg-[#E5B969] text-[#14100C]'
                  : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE] hover:text-[#F7F1E8]'
              }`}
            >
              전체 포지션
            </button>
            {KIBO_ROLE_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCat(cat.key)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                  activeCat === cat.key
                    ? 'bg-[#E5B969] text-[#14100C]'
                    : 'bg-[#211B16] border border-[#DEBD8A]/18 text-[#CFC0AE] hover:text-[#F7F1E8]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-[#120F0C] space-y-5">
          {q ? (
            searchedList.length === 0 ? (
              <div className="rounded-xl bg-[#1C1713] border border-[#DEBD8A]/14 p-10 text-center text-sm text-[#A89886]">
                &ldquo;{query}&rdquo;에 해당하는 키보가 없습니다.
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between pb-1.5 border-b border-[#DEBD8A]/14">
                  <h3 className="text-xs font-extrabold text-[#E5B969]">전체 216종 검색 결과</h3>
                  <span className="text-xs font-semibold text-[#9E8D7B]">
                    {searchedList.length}종
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {searchedList.map(({ k, ev }) => renderCard(k, ev))}
                </div>
              </div>
            )
          ) : showAll216 ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-[#DEBD8A]/14">
                <h3 className="text-xs font-extrabold text-[#E5B969]">
                  전체 216종 키보 도감순 (No.001 ~ No.200A)
                </h3>
                <span className="text-xs font-semibold text-[#9E8D7B]">{dexList.length}종</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {dexList.map(({ k, ev }) => renderCard(k, ev))}
              </div>
            </div>
          ) : (
            (activeCat === 'ALL' ? orderedCats : [KIBO_CAT_MAP[activeCat]]).map((cat) => {
              const list = allEvaluated
                .filter(({ k }) =>
                  activeCat === 'ALL' ? k.tacticalRole === cat.key && k.isCore : matchesCat(k, cat.key)
                )
                .sort(
                  (a, b) =>
                    b.ev.score - a.ev.score ||
                    (b.k.isCore ? 1 : 0) - (a.k.isCore ? 1 : 0) ||
                    a.k.numOrder - b.k.numOrder
                );
              const sliced = activeCat === 'ALL' ? list.slice(0, 9) : list;
              if (!sliced.length) return null;
              return (
                <div key={cat.key} className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#DEBD8A]/14">
                    <div className="flex items-center gap-2">
                      <strong className="text-xs font-extrabold" style={{ color: cat.color }}>
                        {cat.label}
                      </strong>
                      <span className="text-xs text-[#A89886]">{cat.desc}</span>
                    </div>
                    <span className="text-xs font-semibold text-[#9E8D7B]">{sliced.length}종</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {sliced.map(({ k, ev }) => renderCard(k, ev))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
