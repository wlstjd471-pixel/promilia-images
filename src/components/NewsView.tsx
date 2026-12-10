import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  PenSquare,
  Pin,
  PlaySquare,
  Search,
  Sparkles,
} from 'lucide-react';
import { NEWS_CATEGORIES, filterNewsPosts } from '../data/newsSeed';
import type { NewsCategory, NewsPost } from '../types/promilia';

interface NewsViewProps {
  posts: NewsPost[];
  isAdmin: boolean;
  selectedPostId: string | null;
  onSelectPost: (postId: string | null) => void;
  onOpenAdminNews: (editPostId?: string) => void;
  onQuickSimulateChar: (charId: string) => void;
}

const CATEGORY_TEXT_CLASS: Record<NewsCategory, string> = {
  '공식 공지': 'text-[#E5B969]',
  패치노트: 'text-[#8CC49E]',
  '픽업·이벤트': 'text-[#F0BA82]',
  '개발자 노트': 'text-[#D1C0FA]',
  '유튜브 이슈': 'text-[#DF866C]',
  '커뮤니티 이슈': 'text-[#E8C482]',
};

export function NewsView({
  posts,
  isAdmin,
  selectedPostId,
  onSelectPost,
  onOpenAdminNews,
  onQuickSimulateChar,
}: NewsViewProps) {
  const [category, setCategory] = useState<'ALL' | NewsCategory>('ALL');
  const [search, setSearch] = useState('');

  const visiblePosts = useMemo(
    () => filterNewsPosts(posts, category, search, isAdmin),
    [posts, category, search, isAdmin]
  );

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) || null,
    [posts, selectedPostId]
  );

  const latestDate = useMemo(() => {
    const dates = posts
      .filter((p) => p.published || isAdmin)
      .map((p) => p.publishedDate)
      .sort()
      .reverse();
    return dates[0] || '2026-12-09';
  }, [posts, isAdmin]);

  if (selectedPost) {
    const mentionsChiyo =
      selectedPost.title.includes('미나모토 치요') || selectedPost.body.includes('미나모토 치요');
    const mentionsDosan =
      selectedPost.title.includes('도산소옥') || selectedPost.body.includes('도산소옥');
    const mentionsShalle =
      selectedPost.title.includes('샬레') || selectedPost.body.includes('샬레');
    const mentionsRuby =
      selectedPost.title.includes('루비') || selectedPost.body.includes('루비');
    const isYouTube = selectedPost.category === '유튜브 이슈';

    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectPost(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A1512] border border-[#DEBD8A]/20 hover:border-[#E5B969]/55 text-xs font-extrabold text-[#EFE5D8] cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            최근 소식 목록으로
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onOpenAdminNews(selectedPost.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E5B969] hover:bg-[#F0C97D] text-[#14100C] text-xs font-extrabold cursor-pointer"
            >
              <PenSquare className="w-3.5 h-3.5" />
              이 글 수정하기
            </button>
          )}
        </div>

        <article className="warm-surface rounded-2xl overflow-hidden">
          <div className="p-6 sm:p-9 border-b border-[#DEBD8A]/14 bg-[#15110E] space-y-3.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold">
              <span
                className={`inline-flex items-center gap-1 ${CATEGORY_TEXT_CLASS[selectedPost.category]}`}
              >
                {isYouTube && <PlaySquare className="w-3.5 h-3.5" />}
                {selectedPost.category}
              </span>
              <span className="text-[#574A3E]" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[#B5A594] tabular-nums">
                <Calendar className="w-3.5 h-3.5" />
                {selectedPost.publishedDate}
              </span>
              <span className="text-[#574A3E]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#CFC0AE]">{selectedPost.sourceName}</span>
              {selectedPost.pinned && (
                <>
                  <span className="text-[#574A3E]" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#E5B969]">
                    <Pin className="w-3 h-3" /> 주요 고정
                  </span>
                </>
              )}
              {!selectedPost.published && (
                <span className="px-2 py-0.5 rounded bg-[#362614] text-[#F3D284] border border-[#E5B969]/35">
                  비공개 초안
                </span>
              )}
            </div>

            <h1 className="font-fantasy text-2xl sm:text-[32px] font-bold text-[#F7F1E8] leading-[1.3]">
              {selectedPost.title}
            </h1>
            <p className="text-sm sm:text-base text-[#D3C5B5] leading-relaxed">
              {selectedPost.summary}
            </p>
          </div>

          <div className="p-6 sm:p-9 space-y-7">
            <div className="text-[15.5px] text-[#EDE3D7] leading-[1.92] whitespace-pre-line max-w-3xl">
              {selectedPost.body}
            </div>

            {selectedPost.tags.length > 0 && (
              <div className="pt-4 border-t border-[#DEBD8A]/12 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold text-[#A89886]">
                {selectedPost.tags.map((tag) => (
                  <span key={tag} className="text-[#E5B969]">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-[#DEBD8A]/12 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {mentionsChiyo && (
                  <button
                    type="button"
                    onClick={() => onQuickSimulateChar('chiyo')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#241C17] hover:bg-[#E5B969] text-[#E5B969] hover:text-[#14100C] border border-[#DEBD8A]/30 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    미나모토 치요 추천 파티 측정
                  </button>
                )}
                {mentionsDosan && (
                  <button
                    type="button"
                    onClick={() => onQuickSimulateChar('dosansook')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2B2114] hover:bg-[#E5B969] text-[#F3D284] hover:text-[#14100C] border border-[#E5B969]/40 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    도산소옥 0티어 조합 측정
                  </button>
                )}
                {mentionsShalle && (
                  <button
                    type="button"
                    onClick={() => onQuickSimulateChar('shalle')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A252B] hover:bg-[#9ACCEE] text-[#9ACCEE] hover:text-[#14100C] border border-[#60A5D8]/35 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    샬레 0티어 조합 측정
                  </button>
                )}
                {mentionsRuby && (
                  <button
                    type="button"
                    onClick={() => onQuickSimulateChar('ruby')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2F1915] hover:bg-[#DF866C] text-[#F4A090] hover:text-[#14100C] border border-[#DF866C]/35 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    루비 0티어 조합 측정
                  </button>
                )}
              </div>

              {selectedPost.sourceUrl && (
                <a
                  href={selectedPost.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#E5B969] hover:text-[#FBF0D9] hover:underline"
                >
                  {isYouTube ? '유튜브 관련 영상 바로가기' : '관련 공식 페이지 바로가기'}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Unboxed 2026 Editorial Broadsheet Masthead */}
      <section className="pb-6 border-b border-[#DEBD8A]/16 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="font-celestial text-[11px] font-bold text-[#F4C474] tracking-[0.18em]">
              AZUR PROMILIA · NEWS &amp; YOUTUBE BRIEFING
            </div>
            <h1 className="font-fantasy text-3xl sm:text-[34px] font-extrabold text-[#FAF4EE] mt-1">
              최근 소식 · 공식 패치 &amp; 유튜브 이슈
            </h1>
            <p className="text-sm text-[#CFC0B6] mt-1.5 max-w-2xl">
              아주르 프로밀리아의 무중단 패치, 개발팀의 편지, 픽업 일정과 유튜브 크리에이터 리뷰·리세마라·반짝런 주요 이슈를 정리합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="text-xs text-[#A89886] tabular-nums">
              최근 반영 <strong className="font-mono text-[#F5EFE6]">{latestDate}</strong> · 총{' '}
              <strong className="text-[#E5B969]">{visiblePosts.length}건</strong>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onOpenAdminNews()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E5B969] hover:bg-[#F0C97D] text-[#14100C] text-xs font-extrabold cursor-pointer"
              >
                <PenSquare className="w-3.5 h-3.5" />
                소식 등록 · 관리
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="소식 분류 필터">
            <button
              type="button"
              onClick={() => setCategory('ALL')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                category === 'ALL'
                  ? 'bg-[#E5B969] text-[#14100C]'
                  : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:border-[#E5B969]/45 hover:text-[#F5EFE6]'
              }`}
            >
              전체
            </button>
            {NEWS_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  category === cat
                    ? cat === '유튜브 이슈'
                      ? 'bg-[#C4563F] text-[#FFF9F2]'
                      : 'bg-[#E5B969] text-[#14100C]'
                    : 'bg-[#1D1814] border border-[#DEBD8A]/14 text-[#CFC0AE] hover:border-[#E5B969]/45 hover:text-[#F5EFE6]'
                }`}
              >
                {cat === '유튜브 이슈' && <PlaySquare className="w-3 h-3" />}
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#9E8D7B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="소식 검색"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="패치, 고뇨, 겜집사, 영래기, 김실장..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#DEBD8A]/20 bg-[#15110E] focus:bg-[#1A1512] text-sm text-[#F5EFE6] placeholder:text-[#8A7A69]"
            />
          </div>
        </div>
      </section>

      {/* Unboxed Broadsheet Chronicle Ledger */}
      {visiblePosts.length === 0 ? (
        <div className="warm-surface rounded-2xl p-12 text-center space-y-2">
          <p className="text-sm font-bold text-[#F5EFE6]">조건에 일치하는 소식이 없습니다.</p>
          <p className="text-xs text-[#9E8D7B]">검색어를 비우거나 다른 분류를 선택해 보세요.</p>
        </div>
      ) : (
        <section
          aria-label="최신 소식 목록"
          className="divide-y divide-[#DEBD8A]/14 border-b border-[#DEBD8A]/14"
        >
          {visiblePosts.map((post) => {
            const isYt = post.category === '유튜브 이슈';
            return (
              <div
                key={post.id}
                className="py-5 sm:py-6 px-3 -mx-3 rounded-xl hover:bg-[#1B1612]/80 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => onSelectPost(post.id)}
                  className="text-left space-y-2 min-w-0 flex-1 cursor-pointer group"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold">
                    {post.pinned && (
                      <span className="inline-flex items-center gap-1 text-[#E5B969]">
                        <Pin className="w-3 h-3" /> 주요
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 ${CATEGORY_TEXT_CLASS[post.category]}`}
                    >
                      {isYt && <PlaySquare className="w-3.5 h-3.5" />}
                      {post.category}
                    </span>
                    <span className="text-[#574A3E]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#B5A594] font-medium">{post.sourceName}</span>
                    {!post.published && (
                      <span className="px-1.5 py-0.5 rounded bg-[#362614] text-[#F3D284] text-[11px]">
                        초안
                      </span>
                    )}
                  </div>

                  <h2 className="font-fantasy text-lg sm:text-[19px] font-bold text-[#F5EFE6] group-hover:text-[#E5B969] transition-colors leading-snug">
                    {post.title}
                  </h2>

                  <p className="text-sm text-[#C7B8A6] leading-relaxed line-clamp-2">
                    {post.summary}
                  </p>

                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#9E8D7B]">
                      {post.tags.slice(0, 4).map((t) => (
                        <span key={t}>#{t}</span>
                      ))}
                    </div>
                  )}
                </button>

                <div className="flex lg:flex-col lg:items-end justify-between gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#DEBD8A]/12">
                  <span className="font-mono text-xs font-semibold text-[#9E8D7B] tabular-nums">
                    {post.publishedDate}
                  </span>
                  <div className="flex items-center gap-3">
                    {isYt && post.sourceUrl && (
                      <a
                        href={post.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#DF866C] hover:text-[#F5B09B] hover:underline whitespace-nowrap"
                      >
                        영상 보기
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectPost(post.id)}
                      className="text-xs font-extrabold text-[#E5B969] hover:text-[#FBF0D9] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      자세히 보기 →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
