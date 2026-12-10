import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Layers, Newspaper, Search, Users, X } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { KIBOS } from '../data/kibos';
import type { NewsPost } from '../types/promilia';
import { ElementLabel } from './PromiliaArtwork';

interface CommandSearchModalProps {
  posts: NewsPost[];
  onSelectChar: (charId: string) => void;
  onSelectKibo: (kiboCode: string) => void;
  onSelectNews: (postId: string) => void;
  onClose: () => void;
}

type SearchEntry =
  | { kind: 'char'; id: string; title: string; sub: string; badge: string; attr: string }
  | { kind: 'kibo'; id: string; title: string; sub: string; badge: string; attr: string }
  | { kind: 'news'; id: string; title: string; sub: string; badge: string };

export function CommandSearchModal({
  posts,
  onSelectChar,
  onSelectKibo,
  onSelectNews,
  onClose,
}: CommandSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const results = useMemo<SearchEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const entries: SearchEntry[] = [];

    if (!q) {
      CHARACTERS.filter((c) => c.baseTier === '0티어')
        .slice(0, 4)
        .forEach((c) => {
          entries.push({
            kind: 'char',
            id: c.id,
            title: c.name,
            sub: `${c.role} · ${c.desc}`,
            badge: c.baseTier,
            attr: c.mainAttr,
          });
        });
      KIBOS.filter((k) => k.isCore)
        .slice(0, 4)
        .forEach((k) => {
          entries.push({
            kind: 'kibo',
            id: k.code,
            title: `No.${k.code} ${k.name}`,
            sub: `${k.officialRole} · ${k.markEffect !== '없음' ? k.markEffect : k.innate}`,
            badge: k.tier,
            attr: k.attrs[0] || '무',
          });
        });
      posts.slice(0, 3).forEach((p) => {
        entries.push({
          kind: 'news',
          id: p.id,
          title: p.title,
          sub: `${p.sourceName} · ${p.publishedDate}`,
          badge: p.category,
        });
      });
      return entries;
    }

    CHARACTERS.filter((c) =>
      `${c.name} ${c.role} ${c.mainAttr} ${c.subAttr || ''} ${c.baseTier} ${c.desc}`
        .toLowerCase()
        .includes(q)
    )
      .slice(0, 6)
      .forEach((c) => {
        entries.push({
          kind: 'char',
          id: c.id,
          title: c.name,
          sub: `${c.role} · ${c.desc}`,
          badge: c.baseTier,
          attr: c.mainAttr,
        });
      });

    KIBOS.filter((k) =>
      `${k.code} ${k.name} ${k.officialRole} ${k.attrs.join(' ')} ${k.markEffect} ${k.innate}`
        .toLowerCase()
        .includes(q)
    )
      .slice(0, 6)
      .forEach((k) => {
        entries.push({
          kind: 'kibo',
          id: k.code,
          title: `No.${k.code} ${k.name}`,
          sub: `${k.officialRole} · ${k.markEffect !== '없음' ? k.markEffect : k.innate}`,
          badge: k.tier,
          attr: k.attrs[0] || '무',
        });
      });

    posts
      .filter((p) =>
        `${p.title} ${p.summary} ${p.category} ${p.sourceName} ${p.tags.join(' ')}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 5)
      .forEach((p) => {
        entries.push({
          kind: 'news',
          id: p.id,
          title: p.title,
          sub: `${p.sourceName} · ${p.publishedDate}`,
          badge: p.category,
        });
      });

    return entries;
  }, [query, posts]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const handleTrigger = (item: SearchEntry) => {
    if (item.kind === 'char') onSelectChar(item.id);
    else if (item.kind === 'kibo') onSelectKibo(item.id);
    else onSelectNews(item.id);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="아카이브 통합 빠른 검색"
      className="fixed inset-0 z-50 bg-[#0A0806]/82 backdrop-blur-md flex items-start justify-center pt-[10vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#181411] border border-[#E5B969]/30 shadow-[0_28px_72px_rgba(0,0,0,0.85)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#DEBD8A]/14">
          <Search className="w-4.5 h-4.5 text-[#E5B969] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => (results.length ? (i + 1) % results.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) =>
                  results.length ? (i - 1 + results.length) % results.length : 0
                );
              } else if (e.key === 'Enter' && results[activeIdx]) {
                e.preventDefault();
                handleTrigger(results[activeIdx]);
              }
            }}
            placeholder="캐릭터 24인, 키보 216종(번호/각인), 최신 이슈·유출 통합 검색..."
            className="flex-1 bg-transparent text-[15px] text-[#F5EFE6] placeholder:text-[#8F7F6E] focus:outline-none"
          />
          <button
            type="button"
            aria-label="검색 창 닫기"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#B5A594] hover:text-[#F5EFE6] hover:bg-white/8 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto divide-y divide-[#DEBD8A]/10">
          {results.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#9E8D7B]">
              검색어와 일치하는 캐릭터, 키보 또는 소식이 없습니다.
            </div>
          ) : (
            results.map((item, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={`${item.kind}-${item.id}`}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => handleTrigger(item)}
                  className={`w-full px-5 py-3.5 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                    selected ? 'bg-[#261F19]' : 'hover:bg-[#201A15]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <span className="w-8 h-8 rounded-lg bg-[#120F0D] border border-[#DEBD8A]/18 flex items-center justify-center text-[#E5B969] shrink-0">
                      {item.kind === 'char' ? (
                        <Users className="w-4 h-4" />
                      ) : item.kind === 'kibo' ? (
                        <Layers className="w-4 h-4" />
                      ) : (
                        <Newspaper className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#F5EFE6] truncate">
                          {item.title}
                        </span>
                        <span className="text-[11px] font-bold text-[#E5B969] shrink-0">
                          {item.badge}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#A89886] mt-0.5 truncate">
                        {'attr' in item && (
                          <>
                            <ElementLabel attr={item.attr as Parameters<typeof ElementLabel>[0]['attr']} />
                            <span className="text-[#574A3E]">·</span>
                          </>
                        )}
                        <span className="truncate">{item.sub}</span>
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      selected ? 'text-[#E5B969] translate-x-0.5' : 'text-[#6A5B4D]'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="px-5 py-2.5 bg-[#13100D] border-t border-[#DEBD8A]/12 flex items-center justify-between text-[11px] text-[#9E8D7B]">
          <span>
            {query.trim()
              ? `검색 결과 ${results.length}건`
              : '추천 0티어 캐릭터 · 핵심 키보 · 최신 소식'}
          </span>
          <span className="hidden sm:inline font-mono">↑↓ 이동 · Enter 열기 · ESC 닫기</span>
        </div>
      </div>
    </div>
  );
}
