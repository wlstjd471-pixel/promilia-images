import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  GRADES,
  KIBO_ATTRS,
  KIBO_CAT_MAP,
  KIBO_OFFICIAL_ROLES,
  KIBO_ROLE_CATEGORIES,
  KIBO_ROLE_COLORS,
  SHINY_TEXT_COLORS,
  TIER_STYLE_CLASSES,
  tierByLabel,
} from '../data/elements';
import {
  ACQ_MAP,
  ACQUIRED_DEFS,
  COMMON_INNATE_LIST,
  INNATE_MAP,
  KIBOS,
  ROLE_SHINY_MATRIX,
  SHINY_DEFS,
  SHINY_MAP,
  getKibo,
} from '../data/kibos';
import type {
  AcqGeneGrade,
  ElementAttr,
  GeneGrade,
  KiboGeneBuild,
  KiboOfficialRole,
  KiboTacticalRole,
  MediaStore,
} from '../types/promilia';
import {
  getRecommendedBuild,
  pickAutoGradeForTrait,
  validateAcquiredGeneSlot,
} from '../utils/partyEngine';
import { ArchivalPortrait, ElementLabel } from './PromiliaArtwork';

interface KiboDexViewProps {
  selectedNo: string | null;
  kiboBuilds: Record<string, KiboGeneBuild>;
  media: MediaStore;
  onSelectKibo: (code: string | null) => void;
  onUpdateBuild: (code: string, build: KiboGeneBuild) => void;
  onEquipToEvaluator: (slotIdx: number, kiboCode: string, shiny: string) => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'error' | 'warn') => void;
}

export function KiboDexView({
  selectedNo,
  kiboBuilds,
  media,
  onSelectKibo,
  onUpdateBuild,
  onEquipToEvaluator,
  onNotify,
}: KiboDexViewProps) {
  const [subtab, setSubtab] = useState<'list' | 'genes'>('list');
  const [lv, setLv] = useState<70 | 100>(70);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'ALL' | 'CORE' | 'MARK'>('ALL');
  const [trole, setTrole] = useState<'ALL' | KiboTacticalRole>('ALL');
  const [role, setRole] = useState<'ALL' | KiboOfficialRole>('ALL');
  const [attr, setAttr] = useState<'ALL' | ElementAttr>('ALL');
  const [sort, setSort] = useState<'no' | 'atk' | 'crit' | 'trans' | 'brk' | 'hp' | 'def'>('no');
  const [geneError, setGeneError] = useState('');

  const selectedKibo = selectedNo ? getKibo(selectedNo) : null;

  const filteredKibos = useMemo(() => {
    const q = query.trim().toLowerCase();
    const isLv100 = lv === 100;
    const list = KIBOS.filter((k) => {
      if (scope === 'CORE' && !k.isCore) return false;
      if (scope === 'MARK' && !k.markEffect.includes('부여')) return false;
      if (role !== 'ALL' && k.officialRole !== role) return false;
      if (trole !== 'ALL' && k.tacticalRole !== trole && !k.subRoles.includes(trole)) return false;
      if (attr !== 'ALL' && !k.attrs.includes(attr)) return false;
      if (q) {
        const catLabel = KIBO_CAT_MAP[k.tacticalRole]?.label || '';
        const hay =
          `no.${k.code} ${k.code} ${k.name} ${k.attrs.join(' ')} ${k.officialRole} ${catLabel} ${k.markEffect} ${k.keywords.join(' ')} ${(k.skills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const statIdxMap: Record<string, number> = {
      hp: 0,
      atk: 1,
      crit: 2,
      brk: 4,
      trans: 5,
      def: 6,
    };
    if (sort !== 'no' && statIdxMap[sort] !== undefined) {
      const si = statIdxMap[sort];
      return [...list].sort(
        (a, b) => (isLv100 ? b.stats100[si] : b.stats70[si]) - (isLv100 ? a.stats100[si] : a.stats70[si])
      );
    }
    return [...list].sort((a, b) => a.numOrder - b.numOrder);
  }, [query, scope, trole, role, attr, sort, lv]);

  // Detail & 4-Layer Gene Workbench View
  if (selectedKibo) {
    const build = kiboBuilds[selectedKibo.code] || getRecommendedBuild(selectedKibo);
    const is100 = lv === 100;
    const st = is100 ? selectedKibo.stats100 : selectedKibo.stats70;
    const maxS = is100
      ? [21600, 1330, 65, 150, 528, 950, 780]
      : [16205, 854, 65, 150, 528, 694, 592];
    const statRows = [
      { label: 'HP', val: st[0], max: maxS[0], color: '#8CC49E', txt: st[0].toLocaleString() },
      { label: '공격력', val: st[1], max: maxS[1], color: '#E57A63', txt: st[1].toLocaleString() },
      { label: '치명타 확률', val: st[2], max: maxS[2], color: '#E5B969', txt: `${st[2]}%` },
      { label: '치명타 피해', val: 150, max: 150, color: '#D98E45', txt: '150.0%' },
      { label: '강인성 파괴', val: st[4], max: maxS[4], color: '#D4A056', txt: String(st[4]) },
      { label: '초월 강도', val: st[5], max: maxS[5], color: '#C99BD9', txt: String(st[5]) },
      { label: '방어력', val: st[6], max: maxS[6], color: '#A3B8B2', txt: String(st[6]) },
    ];

    const nameCounts: Record<string, number> = {};
    build.acquired.forEach((s) => {
      if (s.trait) nameCounts[s.trait] = (nameCounts[s.trait] || 0) + 1;
    });
    const activeAcq = build.acquired.filter((s) => Boolean(s.trait));
    const catInfo = KIBO_CAT_MAP[selectedKibo.tacticalRole];
    const tierMeta = tierByLabel(selectedKibo.tier);
    const innateOptions = COMMON_INNATE_LIST.filter(
      (d) => !d.uniqueOnly || d.id === selectedKibo.innate
    );
    const allowedShinys = ROLE_SHINY_MATRIX[selectedKibo.officialRole] || [
      '비범',
      '만능',
      '영리한 두뇌',
      '조바심',
    ];
    const allowedShinyDefs = SHINY_DEFS.filter(
      (s) => s.id === '없음' || allowedShinys.includes(s.id)
    );

    const handleAcqUpdate = (idx: number, newTrait: string, newGrade: AcqGeneGrade) => {
      const res = validateAcquiredGeneSlot(build.acquired, idx, newTrait, newGrade);
      if (!res.ok) {
        setGeneError(res.error);
        onNotify(res.error, 'error');
        return;
      }
      setGeneError('');
      onUpdateBuild(selectedKibo.code, { ...build, acquired: res.next });
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setGeneError('');
              onSelectKibo(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg warm-surface hover:border-[#E5B969]/55 text-sm font-bold text-[#F5EFE6] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#E5B969]" />
            키보 도감 목록으로
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLv(lv === 70 ? 100 : 70)}
              className="px-3.5 py-2 rounded-lg bg-[#2A2014] border border-[#E5B969]/45 text-xs font-extrabold text-[#F5DC9C] cursor-pointer"
            >
              Lv.{lv} 올 SSS 기준
            </button>
            <span className="text-xs font-bold text-[#9E8D7B] ml-1">측정기 바로 장착</span>
            {[0, 1, 2].map((si) => (
              <button
                key={si}
                type="button"
                onClick={() => onEquipToEvaluator(si, selectedKibo.code, build.shiny)}
                className={`px-3 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  si === 2
                    ? 'bg-[#E5B969] hover:bg-[#F1CA7E] text-[#14100C]'
                    : 'bg-[#211B16] border border-[#DEBD8A]/22 hover:border-[#E5B969] text-[#F5EFE6]'
                }`}
              >
                {si + 1}슬롯
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Full-bleed Portrait + Stats + Skills */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl warm-surface overflow-hidden">
              <div className="relative w-full aspect-[11/12] bg-[#120F0C] border-b border-[#DEBD8A]/14 overflow-hidden">
                <ArchivalPortrait
                  type="kibo"
                  item={selectedKibo}
                  imageUrl={media.images[`kibo:${selectedKibo.code}`]}
                  variant="hero"
                />
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#9E8D7B]">
                    NO.{selectedKibo.code} · {selectedKibo.targetScope}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-extrabold ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
                  >
                    {tierMeta.label}
                  </span>
                </div>

                <h1 className="font-fantasy text-2xl font-bold text-[#F7F1E8]">
                  {selectedKibo.name}
                </h1>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  {selectedKibo.attrs.map((a, ai) => (
                    <React.Fragment key={a}>
                      {ai > 0 && <span className="text-[#574A3E]">/</span>}
                      <ElementLabel attr={a} showHanja />
                    </React.Fragment>
                  ))}
                  <span className="text-[#574A3E]">·</span>
                  <span
                    className="font-bold"
                    style={{ color: KIBO_ROLE_COLORS[selectedKibo.officialRole].text }}
                  >
                    {selectedKibo.officialRole}
                  </span>
                  <span className="text-[#574A3E]">·</span>
                  <span className="font-bold" style={{ color: catInfo.color }}>
                    {catInfo.label}
                  </span>
                </div>

                {selectedKibo.markEffect !== '없음' && (
                  <div className="text-xs font-extrabold text-[#E5B969]">
                    각인 효과: {selectedKibo.markEffect}
                  </div>
                )}

                <p className="text-sm text-[#CFC0AE] leading-relaxed pt-2 border-t border-[#DEBD8A]/12">
                  {selectedKibo.note}
                </p>
              </div>
            </div>

            {/* 7-Stat Table */}
            <div className="rounded-2xl warm-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#F5EFE6]">
                  기본 능력치 (Lv.{lv} 올 SSS)
                </h2>
              </div>
              <div className="space-y-2.5">
                {statRows.map((sr) => (
                  <div
                    key={sr.label}
                    className="grid grid-cols-[84px_1fr_58px] items-center gap-3 text-xs"
                  >
                    <span className="font-semibold text-[#A89886]">{sr.label}</span>
                    <div className="h-2 rounded-full bg-[#120F0C] border border-[#DEBD8A]/12 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, Math.round((sr.val / sr.max) * 100))}%`,
                          backgroundColor: sr.color,
                        }}
                      />
                    </div>
                    <strong className="font-mono text-right text-[#F5EFE6] tabular-nums">
                      {sr.txt}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Combat Skills */}
            <div className="rounded-2xl bg-[#1D1712] border border-[#E5B969]/28 p-5 space-y-2.5">
              <h2 className="text-sm font-extrabold text-[#E5B969]">전투 스킬 및 핵심 효과</h2>
              {selectedKibo.skills ? (
                <ul className="space-y-1.5 text-[13.5px] text-[#E6DBD0] leading-relaxed list-disc pl-4">
                  {selectedKibo.skills.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13.5px] text-[#CFC0AE]">{selectedKibo.note}</p>
              )}
            </div>
          </div>

          {/* Right Column: 4-Layer Gene Customizer Workbench */}
          <div className="lg:col-span-8 rounded-2xl warm-surface p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DEBD8A]/14">
              <div>
                <h2 className="font-fantasy text-xl font-extrabold text-[#FAF4EE]">
                  인자 커스텀 세팅 (선천 1 · 반짝 1 · 후천 6)
                </h2>
                <p className="text-xs text-[#A89886] mt-0.5">
                  같은 이름 + 다른 등급 중첩은 허용되며, 같은 이름 + 같은 등급 중복은 자동 차단됩니다.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8CC49E]">
                  <Check className="w-3.5 h-3.5" />
                  규칙 정상 ({activeAcq.length}/6칸)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGeneError('');
                    onUpdateBuild(selectedKibo.code, getRecommendedBuild(selectedKibo));
                    onNotify(`${selectedKibo.name} 추천 인자로 자동 세팅했습니다.`, 'success');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E5B969] hover:bg-[#F1CA7E] text-[#14100C] text-xs font-extrabold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  추천 자동 세팅
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGeneError('');
                    onUpdateBuild(selectedKibo.code, {
                      innate: {
                        id: selectedKibo.innate,
                        grade: selectedKibo.uniqueInnate ? '고유' : '일반',
                      },
                      shiny: '없음',
                      acquired: Array.from({ length: 6 }, () => ({ trait: '', grade: '희귀' })),
                    });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DF866C]/35 bg-[#311A16] hover:bg-[#43231D] text-[#F4A090] text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  초기화
                </button>
              </div>
            </div>

            {geneError && (
              <div
                role="alert"
                className="rounded-xl bg-[#311A16] border border-[#DF866C]/40 p-3.5 flex items-center gap-2 text-sm font-bold text-[#FBD5CB]"
              >
                <AlertCircle className="w-4 h-4 text-[#F4A090] shrink-0" />
                <span>{geneError}</span>
              </div>
            )}

            {/* Innate + Shiny Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#D98E45]/32 bg-[#201812] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="text-sm font-extrabold text-[#F0B877]">
                    선천 인자 · 1번 슬롯
                  </strong>
                  <span className="text-xs font-bold text-[#CFC0AE]">{build.innate.grade}</span>
                </div>
                <div className="grid grid-cols-[1fr_92px] gap-2">
                  <select
                    aria-label="선천 인자 선택"
                    value={build.innate.id}
                    onChange={(e) =>
                      onUpdateBuild(selectedKibo.code, {
                        ...build,
                        innate: { ...build.innate, id: e.target.value },
                      })
                    }
                    className="h-10 px-2.5 rounded-lg border border-[#DEBD8A]/22 bg-[#120F0C] text-sm font-bold text-[#F5EFE6]"
                  >
                    {innateOptions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.id}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="선천 인자 등급"
                    disabled={selectedKibo.uniqueInnate && build.innate.id === selectedKibo.innate}
                    value={build.innate.grade}
                    onChange={(e) =>
                      onUpdateBuild(selectedKibo.code, {
                        ...build,
                        innate: { ...build.innate, grade: e.target.value as GeneGrade },
                      })
                    }
                    className="h-10 px-2 rounded-lg border border-[#DEBD8A]/22 bg-[#120F0C] text-sm font-bold text-[#F5EFE6] disabled:opacity-55"
                  >
                    {(selectedKibo.uniqueInnate && build.innate.id === selectedKibo.innate
                      ? (['고유'] as GeneGrade[])
                      : (GRADES as GeneGrade[])
                    ).map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-[#CFC0AE] leading-relaxed">
                  {INNATE_MAP[build.innate.id]?.effect || '선천 고유 능력치 보강'}
                </p>
              </div>

              <div className="rounded-xl border border-[#E5B969]/38 bg-[#221B13] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="text-sm font-extrabold text-[#F5DC9C]">
                    반짝 인자 · [{selectedKibo.officialRole}] 허용 풀
                  </strong>
                  <span
                    className="text-xs font-extrabold"
                    style={{ color: SHINY_TEXT_COLORS[build.shiny] || '#CFC0AE' }}
                  >
                    {build.shiny}
                  </span>
                </div>
                <select
                  aria-label="반짝 인자 선택"
                  value={build.shiny}
                  onChange={(e) =>
                    onUpdateBuild(selectedKibo.code, { ...build, shiny: e.target.value })
                  }
                  className="w-full h-10 px-2.5 rounded-lg border border-[#E5B969]/32 bg-[#120F0C] text-sm font-bold text-[#F5EFE6]"
                >
                  {allowedShinyDefs.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#DECFA9] leading-relaxed">
                  {SHINY_MAP[build.shiny]?.effect || ''}
                </p>
              </div>
            </div>

            {/* 6 Acquired Slots Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {build.acquired.map((slot, idx) => {
                const hasTrait = Boolean(slot.trait);
                const isStacked = hasTrait && (nameCounts[slot.trait] || 0) >= 2;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border p-3.5 space-y-2.5 ${
                      isStacked
                        ? 'border-[#C99BD9]/50 bg-[#231B24]'
                        : hasTrait
                          ? 'border-[#DEBD8A]/18 bg-[#1C1713]'
                          : 'border-dashed border-[#DEBD8A]/20 bg-[#14100D]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#F5EFE6]">후천 0{idx + 1}</span>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        {isStacked && <span className="text-[#DEBCEB]">중첩 활성</span>}
                        <span className="text-[#9E8D7B]">{hasTrait ? slot.grade : '빈 슬롯'}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-[1fr_76px] gap-1.5">
                      <select
                        aria-label={`후천 0${idx + 1} 인자`}
                        value={slot.trait}
                        onChange={(e) => {
                          const tv = e.target.value;
                          const nextGrade = pickAutoGradeForTrait(
                            build.acquired,
                            idx,
                            tv,
                            slot.grade || '희귀'
                          );
                          handleAcqUpdate(idx, tv, nextGrade);
                        }}
                        className="h-9 px-2 rounded-md border border-[#DEBD8A]/20 bg-[#120F0C] text-xs font-bold text-[#F5EFE6]"
                      >
                        <option value="">비어 있음</option>
                        {ACQUIRED_DEFS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.id}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label={`후천 0${idx + 1} 등급`}
                        disabled={!hasTrait}
                        value={slot.grade}
                        onChange={(e) =>
                          handleAcqUpdate(idx, slot.trait, e.target.value as AcqGeneGrade)
                        }
                        className="h-9 px-1.5 rounded-md border border-[#DEBD8A]/20 bg-[#120F0C] text-xs font-bold text-[#F5EFE6] disabled:opacity-45"
                      >
                        {GRADES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>

                    <p className="text-xs text-[#A89886] leading-relaxed min-h-[34px]">
                      {hasTrait && ACQ_MAP[slot.trait]
                        ? ACQ_MAP[slot.trait].effect
                        : '비어 있는 후천 슬롯입니다.'}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Summary Strip */}
            <div className="rounded-xl bg-[#120F0C] border border-[#E5B969]/28 text-[#F5EFE6] p-4 space-y-2">
              <div className="text-xs font-semibold text-[#E5B969]">장착 인자 종합 요약</div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold">
                <span className="text-[#F5EFE6]">
                  선천: {build.innate.id} ({build.innate.grade})
                </span>
                <span className="text-[#574A3E]">·</span>
                <span className="text-[#F5DC9C]">반짝: {build.shiny}</span>
                {activeAcq.length > 0 && (
                  <>
                    <span className="text-[#574A3E]">·</span>
                    <span className="text-[#E0B074] font-semibold text-xs">
                      후천: {activeAcq.map((s) => `${s.trait}(${s.grade})`).join(', ')}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // List & Common Gene Compendium View (2026 Unboxed Warm Editorial Masthead)
  return (
    <div className="space-y-7">
      <header className="pb-6 border-b border-[#DEBD8A]/18 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="font-celestial text-[11px] font-bold text-[#F4C474] tracking-[0.18em]">
              KIBO DEX · 216 COMPANIONS
            </div>
            <h1 className="font-fantasy text-3xl sm:text-[36px] font-extrabold text-[#FAF4EE] tracking-tight">
              216종 키보 도감 · 인자 세팅
            </h1>
            <p className="text-sm text-[#CFC0B6]">
              No.001~No.200A 단일·복합 속성, 공식 4역할군, 5대 실전 포지션과 각인 메커니즘을 한눈에 검색합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#14100D] border border-[#DEBD8A]/18">
              <button
                type="button"
                onClick={() => setSubtab('list')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                  subtab === 'list'
                    ? 'bg-[#E5B969] text-[#14100C] shadow-xs'
                    : 'text-[#B5A594] hover:text-[#F7F1E8]'
                }`}
              >
                키보 도감
              </button>
              <button
                type="button"
                onClick={() => setSubtab('genes')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                  subtab === 'genes'
                    ? 'bg-[#E5B969] text-[#14100C] shadow-xs'
                    : 'text-[#B5A594] hover:text-[#F7F1E8]'
                }`}
              >
                공용 인자 도감
              </button>
            </div>

            <button
              type="button"
              onClick={() => setLv(lv === 70 ? 100 : 70)}
              className="px-3.5 py-2 rounded-lg bg-[#2A2014] border border-[#E5B969]/42 text-xs font-extrabold text-[#F5DC9C] whitespace-nowrap cursor-pointer"
            >
              Lv.{lv} 올 SSS
            </button>

            <span className="text-sm font-semibold text-[#A89886] tabular-nums whitespace-nowrap ml-1">
              <strong className="text-[#F7F1E8]">{filteredKibos.length}</strong>종 표시
            </span>
          </div>
        </div>

        {/* Warm Archival Meta Callout */}
        <div className="rounded-xl bg-[#221A11]/88 border border-[#E5B969]/28 px-4 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs text-[#E8DAC5]">
          <div>
            <strong className="text-[#E5B969]">12월 실전 키보 메타:</strong> 전투 최상위{' '}
            <strong className="text-[#F7F1E8]">
              팬텀플라이·나이트폴·아마르티아·악소로드·사운드킹개굴
            </strong>{' '}
            · 거점 하우징 S등급 <strong className="text-[#F7F1E8]">엘리뇽·활화룡</strong> · 초반 탐험 추천{' '}
            <strong className="text-[#F7F1E8]">새싹 여우·꼬마 비버</strong>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#F5DC9C] whitespace-nowrap shrink-0">
            반짝런 핵심: 비범 · 영리한 두뇌 · 조바심
          </span>
        </div>

        {subtab === 'list' && (
          <div className="space-y-3 pt-1">
            <div className="flex flex-col md:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#9E8D7B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="키보 검색"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="키보 이름, 도감 번호(001~200A), 스킬명, 각인, 효과 검색..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#DEBD8A]/22 bg-[#16120F] focus:bg-[#1B1612] text-sm text-[#F5EFE6] placeholder:text-[#8A7B6B]"
                />
              </div>

              <select
                aria-label="키보 정렬 기준"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="h-10 px-3 rounded-lg border border-[#DEBD8A]/22 bg-[#16120F] text-xs font-bold text-[#F5EFE6]"
              >
                <option value="no">정렬: 도감 번호순</option>
                <option value="atk">정렬: 공격력 높은순</option>
                <option value="crit">정렬: 치명타 확률순</option>
                <option value="trans">정렬: 초월 강도순</option>
                <option value="brk">정렬: 강인성 파괴치순</option>
                <option value="hp">정렬: HP 높은순</option>
                <option value="def">정렬: 방어력 높은순</option>
              </select>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#14100D] border border-[#DEBD8A]/18">
                {(
                  [
                    ['ALL', '전체'],
                    ['CORE', '핵심 추천'],
                    ['MARK', '각인 부여'],
                  ] as const
                ).map(([s, lbl]) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScope(s)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer ${
                      scope === s
                        ? 'bg-[#2B2219] text-[#F5DC9C] shadow-xs'
                        : 'text-[#A89886] hover:text-[#F7F1E8]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-[#DEBD8A]/12">
              <span className="text-xs font-bold text-[#9E8D7B] mr-1">5대 포지션</span>
              <button
                type="button"
                onClick={() => setTrole('ALL')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer ${
                  trole === 'ALL'
                    ? 'bg-[#E5B969] text-[#14100C]'
                    : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:bg-[#27201A] hover:text-[#F7F1E8]'
                }`}
              >
                전체
              </button>
              {KIBO_ROLE_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setTrole(cat.key)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer ${
                    trole === cat.key
                      ? 'bg-[#E5B969] text-[#14100C]'
                      : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:bg-[#27201A] hover:text-[#F7F1E8]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2.5 border-t border-[#DEBD8A]/12">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-[#9E8D7B] mr-1">공식 역할</span>
                <button
                  type="button"
                  onClick={() => setRole('ALL')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    role === 'ALL'
                      ? 'bg-[#E5B969] text-[#14100C]'
                      : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:bg-[#27201A] hover:text-[#F7F1E8]'
                  }`}
                >
                  전체
                </button>
                {KIBO_OFFICIAL_ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      role === r
                        ? 'bg-[#E5B969] text-[#14100C]'
                        : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:bg-[#27201A] hover:text-[#F7F1E8]'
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
                  onClick={() => setAttr('ALL')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    attr === 'ALL'
                      ? 'bg-[#D98E45] text-[#14100C]'
                      : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:bg-[#27201A] hover:text-[#F7F1E8]'
                  }`}
                >
                  전체
                </button>
                {KIBO_ATTRS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAttr(a)}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      attr === a
                        ? 'bg-[#D98E45] text-[#14100C]'
                        : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:bg-[#27201A] hover:text-[#F7F1E8]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {subtab === 'genes' ? (
        <div className="space-y-6">
          <section className="warm-surface rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-fantasy text-xl font-bold text-[#F7F1E8]">선천·고유 인자 도감</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {COMMON_INNATE_LIST.map((g) => (
                <div
                  key={g.id}
                  className="rounded-xl border border-[#DEBD8A]/16 bg-[#1C1713] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm font-extrabold text-[#F5EFE6]">{g.id}</strong>
                    <span className="text-xs font-bold text-[#E5B969]">{g.role}</span>
                  </div>
                  <p className="text-xs text-[#C7B8A6] leading-relaxed">{g.effect}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="warm-surface rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-fantasy text-xl font-bold text-[#F7F1E8]">
              공식 4역할군별 허용 반짝 인자 매트릭스
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {KIBO_OFFICIAL_ROLES.map((r) => (
                <div
                  key={r}
                  className="rounded-xl border border-[#DEBD8A]/16 bg-[#1C1713] p-4 space-y-2.5"
                >
                  <strong
                    className="text-sm font-extrabold"
                    style={{ color: KIBO_ROLE_COLORS[r].text }}
                  >
                    {r} 역할군
                  </strong>
                  <ul className="space-y-1.5 text-xs font-bold">
                    {ROLE_SHINY_MATRIX[r].map((sh) => (
                      <li key={sh} style={{ color: SHINY_TEXT_COLORS[sh] || '#CFC0AE' }}>
                        · {sh}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : filteredKibos.length === 0 ? (
        <div className="warm-surface rounded-2xl p-12 text-center space-y-3">
          <p className="text-base font-bold text-[#F5EFE6]">검색 조건에 맞는 키보가 없습니다.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setScope('ALL');
              setTrole('ALL');
              setRole('ALL');
              setAttr('ALL');
            }}
            className="px-4 py-2 rounded-lg bg-[#E5B969] text-[#14100C] text-sm font-extrabold cursor-pointer"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <div
          data-testid="kibo-dex-grid"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5"
        >
          {filteredKibos.map((k) => {
            const st = lv === 100 ? k.stats100 : k.stats70;
            const catInfo = KIBO_CAT_MAP[k.tacticalRole];
            const tierMeta = tierByLabel(k.tier);
            return (
              <button
                key={k.code}
                type="button"
                onClick={() => {
                  setGeneError('');
                  onSelectKibo(k.code);
                }}
                className={`group text-left rounded-2xl warm-interactive overflow-hidden flex flex-col cursor-pointer ${
                  k.isCore ? 'border-[#E5B969]/38' : ''
                }`}
              >
                <div className="relative aspect-[11/12] w-full bg-[#120F0C] border-b border-[#DEBD8A]/14 overflow-hidden">
                  <ArchivalPortrait
                    type="kibo"
                    item={k}
                    imageUrl={media.images[`kibo:${k.code}`]}
                    variant="card"
                  />
                  <span className="font-mono text-[10.5px] font-extrabold text-[#F5DC9C] bg-[#14100D]/88 border border-[#E5B969]/28 backdrop-blur-xs px-1.5 py-0.5 rounded absolute top-2 left-2 shadow-xs">
                    NO.{k.code}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10.5px] font-extrabold absolute top-2 right-2 shadow-xs ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
                  >
                    {tierMeta.label}
                  </span>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="text-[15px] font-extrabold text-[#F5EFE6] truncate group-hover:text-[#E5B969] transition-colors">
                      {k.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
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
                    </div>
                    <div className="text-xs font-semibold truncate" style={{ color: catInfo.color }}>
                      {catInfo.label}
                      {k.markEffect !== '없음' ? ` · ${k.markEffect}` : ''}
                    </div>
                  </div>

                  {/* Crisp Tabular 4-Stat Strip */}
                  <div className="grid grid-cols-4 gap-1 pt-2.5 border-t border-[#DEBD8A]/12 text-center tabular-nums">
                    <div>
                      <div className="text-[10.5px] font-medium text-[#A89886]">공격</div>
                      <div className="font-mono text-xs font-bold text-[#F5EFE6]">{st[1]}</div>
                    </div>
                    <div>
                      <div className="text-[10.5px] font-medium text-[#A89886]">치확</div>
                      <div className="font-mono text-xs font-bold text-[#F5EFE6]">{st[2]}%</div>
                    </div>
                    <div>
                      <div className="text-[10.5px] font-medium text-[#A89886]">초월</div>
                      <div className="font-mono text-xs font-bold text-[#F5EFE6]">{st[5]}</div>
                    </div>
                    <div>
                      <div className="text-[10.5px] font-medium text-[#A89886]">파괴</div>
                      <div className="font-mono text-xs font-bold text-[#F5EFE6]">{st[4]}</div>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
