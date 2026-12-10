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
      { label: 'HP', val: st[0], max: maxS[0], color: '#16A34A', txt: st[0].toLocaleString() },
      { label: '공격력', val: st[1], max: maxS[1], color: '#DC2626', txt: st[1].toLocaleString() },
      { label: '치명타 확률', val: st[2], max: maxS[2], color: '#D97706', txt: `${st[2]}%` },
      { label: '치명타 피해', val: 150, max: 150, color: '#EA580C', txt: '150.0%' },
      { label: '강인성 파괴', val: st[4], max: maxS[4], color: '#B45309', txt: String(st[4]) },
      { label: '초월 강도', val: st[5], max: maxS[5], color: '#7C3AED', txt: String(st[5]) },
      { label: '방어력', val: st[6], max: maxS[6], color: '#1D63E8', txt: String(st[6]) },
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
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setGeneError('');
              onSelectKibo(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#C7D6EA] hover:border-[#1D63E8] text-sm font-bold text-[#0F1E38] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            키보 도감 목록으로
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLv(lv === 70 ? 100 : 70)}
              className="px-3.5 py-2 rounded-lg bg-[#FBF6E9] border border-[#E0C382] text-xs font-extrabold text-[#8C6416] cursor-pointer"
            >
              Lv.{lv} 올 SSS 기준
            </button>
            <span className="text-xs font-bold text-[#667999] ml-1">측정기 바로 장착</span>
            {[0, 1, 2].map((si) => (
              <button
                key={si}
                type="button"
                onClick={() => onEquipToEvaluator(si, selectedKibo.code, build.shiny)}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  si === 2
                    ? 'bg-[#1D63E8] hover:bg-[#154EC2] text-white'
                    : 'bg-white border border-[#C7D6EA] hover:border-[#1D63E8] text-[#0F1E38]'
                }`}
              >
                {si + 1}슬롯
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Portrait + Stats + Skills */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl rpg-card overflow-hidden">
              <div className="relative w-full aspect-[11/12] bg-[#0E2450] border-b border-[#DCE6F5] overflow-hidden">
                <ArchivalPortrait
                  type="kibo"
                  item={selectedKibo}
                  imageUrl={media.images[`kibo:${selectedKibo.code}`]}
                  variant="stage"
                />
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#667999]">
                    NO.{selectedKibo.code} · {selectedKibo.targetScope}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-extrabold ${TIER_STYLE_CLASSES[tierMeta.tone]}`}
                  >
                    {tierMeta.label}
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold text-[#0F1E38]">{selectedKibo.name}</h1>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  {selectedKibo.attrs.map((a, ai) => (
                    <React.Fragment key={a}>
                      {ai > 0 && <span className="text-[#B8CBE3]">/</span>}
                      <ElementLabel attr={a} showHanja />
                    </React.Fragment>
                  ))}
                  <span className="text-[#B8CBE3]">·</span>
                  <span
                    className="font-bold"
                    style={{ color: KIBO_ROLE_COLORS[selectedKibo.officialRole].text }}
                  >
                    {selectedKibo.officialRole}
                  </span>
                  <span className="text-[#B8CBE3]">·</span>
                  <span className="font-bold" style={{ color: catInfo.color }}>
                    {catInfo.label}
                  </span>
                </div>

                {selectedKibo.markEffect !== '없음' && (
                  <div className="text-xs font-extrabold text-[#8C6416]">
                    각인 효과: {selectedKibo.markEffect}
                  </div>
                )}

                <p className="text-sm text-[#324663] leading-relaxed pt-2 border-t border-[#E6EEF8]">
                  {selectedKibo.note}
                </p>
              </div>
            </div>

            {/* 7-Stat Table */}
            <div className="rounded-xl bg-white border border-[#D6E2F1] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0F1E38]">
                  기본 능력치 (Lv.{lv} 올 SSS)
                </h2>
              </div>
              <div className="space-y-2.5">
                {statRows.map((sr) => (
                  <div
                    key={sr.label}
                    className="grid grid-cols-[84px_1fr_56px] items-center gap-3 text-xs"
                  >
                    <span className="font-semibold text-[#546885]">{sr.label}</span>
                    <div className="h-2 rounded-full bg-[#E8EFF8] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, Math.round((sr.val / sr.max) * 100))}%`,
                          backgroundColor: sr.color,
                        }}
                      />
                    </div>
                    <strong className="font-mono text-right text-[#0F1E38] tabular-nums">
                      {sr.txt}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Combat Skills */}
            <div className="rounded-xl bg-[#F4F8FF] border border-[#CBE0FC] p-5 space-y-2.5">
              <h2 className="text-sm font-extrabold text-[#154EC2]">전투 스킬 및 핵심 효과</h2>
              {selectedKibo.skills ? (
                <ul className="space-y-1.5 text-[13px] text-[#1E3356] leading-relaxed list-disc pl-4">
                  {selectedKibo.skills.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-[#324663]">{selectedKibo.note}</p>
              )}
            </div>
          </div>

          {/* Right Column: 4-Layer Gene Customizer Workbench */}
          <div className="lg:col-span-8 rounded-xl bg-white border border-[#D6E2F1] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E3ECF7]">
              <div>
                <h2 className="text-lg font-extrabold text-[#0F1E38]">
                  인자 커스텀 워크벤치 (선천 1 · 반짝 1 · 후천 6)
                </h2>
                <p className="text-xs text-[#546885] mt-0.5">
                  같은 이름 + 다른 등급 중첩은 허용되며, 같은 이름 + 같은 등급 중복은 자동 차단됩니다.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E]">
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D63E8] hover:bg-[#154EC2] text-white text-xs font-bold transition-colors cursor-pointer"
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
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E6B8B8] bg-[#FFF5F5] text-[#B91C1C] text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  초기화
                </button>
              </div>
            </div>

            {geneError && (
              <div
                role="alert"
                className="rounded-lg bg-[#FFF5F5] border border-[#F3BDBD] p-3.5 flex items-center gap-2 text-sm font-bold text-[#B91C1C]"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{geneError}</span>
              </div>
            )}

            {/* Innate + Shiny Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg border border-[#CBE0FC] bg-[#F8FBFF] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="text-sm font-extrabold text-[#154EC2]">
                    선천 인자 · 1번 슬롯
                  </strong>
                  <span className="text-xs font-bold text-[#425573]">{build.innate.grade}</span>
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
                    className="h-10 px-2.5 rounded-lg border border-[#C7D6EA] bg-white text-sm font-bold text-[#0F1E38]"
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
                    className="h-10 px-2 rounded-lg border border-[#C7D6EA] bg-white text-sm font-bold text-[#0F1E38] disabled:opacity-60"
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
                <p className="text-xs text-[#425573] leading-relaxed">
                  {INNATE_MAP[build.innate.id]?.effect || '선천 고유 능력치 보강'}
                </p>
              </div>

              <div className="rounded-lg border border-[#EAD9B0] bg-[#FFFDF7] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="text-sm font-extrabold text-[#8C6416]">
                    반짝 인자 · [{selectedKibo.officialRole}] 허용 풀
                  </strong>
                  <span
                    className="text-xs font-extrabold"
                    style={{ color: SHINY_TEXT_COLORS[build.shiny] || '#425573' }}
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
                  className="w-full h-10 px-2.5 rounded-lg border border-[#D8C59B] bg-white text-sm font-bold text-[#0F1E38]"
                >
                  {allowedShinyDefs.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#425573] leading-relaxed">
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
                    className={`rounded-lg border p-3.5 space-y-2.5 ${
                      isStacked
                        ? 'border-[#B9A4F4] bg-[#F8F5FF]'
                        : hasTrait
                          ? 'border-[#DCE5F2] bg-[#FAFBFD]'
                          : 'border-dashed border-[#C7D6EA] bg-[#F8FAFE]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0F1E38]">후천 0{idx + 1}</span>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        {isStacked && <span className="text-[#6D28D9]">중첩 활성</span>}
                        <span className="text-[#546885]">{hasTrait ? slot.grade : '빈 슬롯'}</span>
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
                        className="h-9 px-2 rounded-md border border-[#C7D6EA] bg-white text-xs font-bold text-[#0F1E38]"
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
                        className="h-9 px-1.5 rounded-md border border-[#C7D6EA] bg-white text-xs font-bold text-[#0F1E38] disabled:opacity-50"
                      >
                        {GRADES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>

                    <p className="text-xs text-[#546885] leading-relaxed min-h-[34px]">
                      {hasTrait && ACQ_MAP[slot.trait]
                        ? ACQ_MAP[slot.trait].effect
                        : '비어 있는 후천 슬롯입니다.'}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Summary Strip */}
            <div className="rounded-lg bg-[#0F1E38] text-white p-4 space-y-2">
              <div className="text-xs font-semibold text-[#F4D382]">장착 인자 종합 요약</div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold">
                <span>
                  선천: {build.innate.id} ({build.innate.grade})
                </span>
                <span className="text-white/30">·</span>
                <span className="text-[#F4D382]">반짝: {build.shiny}</span>
                {activeAcq.length > 0 && (
                  <>
                    <span className="text-white/30">·</span>
                    <span className="text-[#CBE0FC] font-semibold text-xs">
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

  // List & Common Gene Compendium View
  return (
    <div className="space-y-6">
      <section className="rpg-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="font-celestial text-[11px] font-bold text-[#855D14] tracking-[0.16em]">
              KIBO SANCTUARY &amp; GENE ATELIER
            </div>
            <h1 className="font-fantasy text-2xl sm:text-[28px] font-bold text-[#111D36] mt-0.5">
              216종 키보 도감 · 검증 스탯 &amp; 인자 커스텀
            </h1>
            <p className="text-sm text-[#40516E] mt-1">
              No.001~No.200A 단일·복합 속성, 공식 4역할군, 5대 실전 포지션과 각인 메커니즘을 한눈에 검색합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFE9DA] border border-[#DDD2B8]">
              <button
                type="button"
                onClick={() => setSubtab('list')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                  subtab === 'list' ? 'bg-[#0A152E] text-[#F5DC93] shadow-xs' : 'text-[#4C5E7A]'
                }`}
              >
                키보 도감
              </button>
              <button
                type="button"
                onClick={() => setSubtab('genes')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                  subtab === 'genes' ? 'bg-[#0A152E] text-[#F5DC93] shadow-xs' : 'text-[#4C5E7A]'
                }`}
              >
                공용 인자 도감
              </button>
            </div>

            <button
              type="button"
              onClick={() => setLv(lv === 70 ? 100 : 70)}
              className="px-3.5 py-2 rounded-lg bg-[#FBF4E1] border border-[#DFC487] text-xs font-extrabold text-[#855D14] whitespace-nowrap cursor-pointer"
            >
              Lv.{lv} 올 SSS
            </button>

            <span className="text-sm font-semibold text-[#40516E] tabular-nums whitespace-nowrap ml-1">
              <strong className="text-[#111D36]">{filteredKibos.length}</strong>종 표시
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-[#FBF6E8] border border-[#E5D3A7] px-4 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs text-[#3C2F16]">
          <div>
            <strong className="text-[#855D14]">12월 실전 키보 메타:</strong> 전투 최상위{' '}
            <strong>팬텀플라이·나이트폴·아마르티아·악소로드·사운드킹개굴</strong> · 거점 하우징 S등급{' '}
            <strong>엘리뇽·활화룡</strong> · 초반 탐험 추천 <strong>새싹 여우·꼬마 비버</strong>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#855D14] whitespace-nowrap shrink-0">
            반짝런 핵심: 비범 · 영리한 두뇌 · 조바심
          </span>
        </div>

        {subtab === 'list' && (
          <div className="space-y-3 pt-1">
            <div className="flex flex-col md:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#667999] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="키보 검색"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="키보 이름, 도감 번호(001~200A), 스킬명, 각인, 효과 검색..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#C7D6EA] bg-[#F8FAFE] focus:bg-white text-sm text-[#0F1E38]"
                />
              </div>

              <select
                aria-label="키보 정렬 기준"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="h-10 px-3 rounded-lg border border-[#C7D6EA] bg-white text-xs font-bold text-[#0F1E38]"
              >
                <option value="no">정렬: 도감 번호순</option>
                <option value="atk">정렬: 공격력 높은순</option>
                <option value="crit">정렬: 치명타 확률순</option>
                <option value="trans">정렬: 초월 강도순</option>
                <option value="brk">정렬: 강인성 파괴치순</option>
                <option value="hp">정렬: HP 높은순</option>
                <option value="def">정렬: 방어력 높은순</option>
              </select>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EDF3FB]">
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
                      scope === s ? 'bg-white text-[#0F1E38] shadow-xs' : 'text-[#546885]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E6EEF8]">
              <span className="text-xs font-bold text-[#667999] mr-1">5대 포지션</span>
              <button
                type="button"
                onClick={() => setTrole('ALL')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer ${
                  trole === 'ALL' ? 'bg-[#0F1E38] text-white' : 'bg-[#F1F5FB] text-[#425573]'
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
                    trole === cat.key ? 'bg-[#0F1E38] text-white' : 'bg-[#F1F5FB] text-[#425573]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-[#E6EEF8]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-[#667999] mr-1">공식 역할</span>
                <button
                  type="button"
                  onClick={() => setRole('ALL')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    role === 'ALL'
                      ? 'bg-[#B6882C] text-white'
                      : 'bg-[#F1F5FB] text-[#425573]'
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
                      role === r ? 'bg-[#B6882C] text-white' : 'bg-[#F1F5FB] text-[#425573]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-[#667999] mr-1">속성</span>
                <button
                  type="button"
                  onClick={() => setAttr('ALL')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    attr === 'ALL' ? 'bg-[#1D63E8] text-white' : 'bg-[#F1F5FB] text-[#425573]'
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
                      attr === a ? 'bg-[#1D63E8] text-white' : 'bg-[#F1F5FB] text-[#425573]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {subtab === 'genes' ? (
        <div className="space-y-6">
          <section className="rounded-xl bg-white border border-[#D6E2F1] p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#0F1E38]">선천·고유 인자 도감</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {COMMON_INNATE_LIST.map((g) => (
                <div
                  key={g.id}
                  className="rounded-lg border border-[#DCE5F2] bg-[#F9FBFE] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm font-extrabold text-[#0F1E38]">{g.id}</strong>
                    <span className="text-xs font-bold text-[#154EC2]">{g.role}</span>
                  </div>
                  <p className="text-xs text-[#425573] leading-relaxed">{g.effect}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl bg-white border border-[#D6E2F1] p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#0F1E38]">
              공식 4역할군별 허용 반짝 인자 매트릭스
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {KIBO_OFFICIAL_ROLES.map((r) => (
                <div
                  key={r}
                  className="rounded-lg border border-[#DCE5F2] bg-[#F9FBFE] p-4 space-y-2.5"
                >
                  <strong
                    className="text-sm font-extrabold"
                    style={{ color: KIBO_ROLE_COLORS[r].text }}
                  >
                    {r} 역할군
                  </strong>
                  <ul className="space-y-1 text-xs font-bold">
                    {ROLE_SHINY_MATRIX[r].map((sh) => (
                      <li key={sh} style={{ color: SHINY_TEXT_COLORS[sh] || '#324663' }}>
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
        <div className="rounded-xl bg-white border border-[#D6E2F1] p-12 text-center space-y-3">
          <p className="text-base font-bold text-[#0F1E38]">검색 조건에 맞는 키보가 없습니다.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setScope('ALL');
              setTrole('ALL');
              setRole('ALL');
              setAttr('ALL');
            }}
            className="px-4 py-2 rounded-lg bg-[#1D63E8] text-white text-sm font-bold cursor-pointer"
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
                className={`group text-left rounded-2xl rpg-card-interactive overflow-hidden flex flex-col cursor-pointer ${
                  k.isCore ? 'border-[#C9A14A]' : ''
                }`}
              >
                <div className="relative aspect-[11/12] w-full bg-[#0E2450] border-b border-[#DCE6F5] overflow-hidden">
                  <ArchivalPortrait
                    type="kibo"
                    item={k}
                    imageUrl={media.images[`kibo:${k.code}`]}
                    variant="card"
                  />
                  <span className="font-mono text-[10.5px] font-extrabold text-white bg-[#0B2354]/80 backdrop-blur-xs px-1.5 py-0.5 rounded absolute top-2 left-2 shadow-xs">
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
                    <div className="text-[15px] font-extrabold text-[#0F1E38] truncate group-hover:text-[#154EC2] transition-colors">
                      {k.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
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
                    </div>
                    <div className="text-xs font-semibold truncate" style={{ color: catInfo.color }}>
                      {catInfo.label}
                      {k.markEffect !== '없음' ? ` · ${k.markEffect}` : ''}
                    </div>
                  </div>

                  {/* Crisp Tabular 4-Stat Strip */}
                  <div className="grid grid-cols-4 gap-1 pt-2.5 border-t border-[#E6EEF8] text-center tabular-nums">
                    <div>
                      <div className="text-[10px] text-[#667999]">공격</div>
                      <div className="font-mono text-xs font-bold text-[#0F1E38]">{st[1]}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#667999]">치확</div>
                      <div className="font-mono text-xs font-bold text-[#0F1E38]">{st[2]}%</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#667999]">초월</div>
                      <div className="font-mono text-xs font-bold text-[#0F1E38]">{st[5]}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#667999]">파괴</div>
                      <div className="font-mono text-xs font-bold text-[#0F1E38]">{st[4]}</div>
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
