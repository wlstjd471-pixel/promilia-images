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
  '공식 공지': 'text-[#154EC2]',
  패치노트: 'text-[#0F6E56]',
  '픽업·이벤트': 'text-[#855D14]',
  '개발자 노트': 'text-[#5B3CC4]',
  '유튜브 이슈': 'text-[#B91C1C]',
  '커뮤니티 이슈': 'text-[#B45309]',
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
    return dates[0] || '2026-12-08';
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
      <div className="space-y-5 max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectPost(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg rpg-card hover:border-[#C6973C] text-xs font-extrabold text-[#111D36] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            최근 소식 목록으로
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onOpenAdminNews(selectedPost.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A152E] hover:bg-[#193058] text-[#F5DC93] text-xs font-bold cursor-pointer"
            >
              <PenSquare className="w-3.5 h-3.5" />
              이 글 수정하기
            </button>
          )}
        </div>

        <article className="rpg-card rounded-2xl overflow-hidden">
          <div
            className={`p-6 sm:p-8 border-b border-[#DCE6F5] space-y-3 ${
              isYouTube ? 'bg-[#FDF6F6]' : 'bg-[#F4F8FE]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold">
              <span
                className={`inline-flex items-center gap-1 ${CATEGORY_TEXT_CLASS[selectedPost.category]}`}
              >
                {isYouTube && <PlaySquare className="w-3.5 h-3.5" />}
                {selectedPost.category}
              </span>
              <span className="text-[#C5B99E]" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[#546885] tabular-nums">
                <Calendar className="w-3.5 h-3.5" />
                {selectedPost.publishedDate}
              </span>
              <span className="text-[#C5B99E]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#546885]">{selectedPost.sourceName}</span>
              {selectedPost.pinned && (
                <>
                  <span className="text-[#C5B99E]" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#855D14]">
                    <Pin className="w-3 h-3" /> 주요 고정
                  </span>
                </>
              )}
              {!selectedPost.published && (
                <span className="px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E]">비공개 초안</span>
              )}
            </div>

            <h1 className="font-fantasy text-2xl sm:text-[28px] font-bold text-[#111D36] leading-snug">
              {selectedPost.title}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#40516E] leading-relaxed">
              {selectedPost.summary}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="text-[14.5px] text-[#1E314F] leading-[1.88] whitespace-pre-line">
              {selectedPost.body}
            </div>

            {selectedPost.tags.length > 0 && (
              <div className="pt-4 border-t border-[#E4ECF7] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold text-[#546885]">
                {selectedPost.tags.map((tag) => (
                  <span key={tag} className="text-[#1350BE]">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-[#E4ECF7] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {mentionsChiyo && (
                  <button
                    type="button"
                    onClick={() => onQuickSimulateChar('chiyo')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A152E] hover:bg-[#183063] text-[#F5DC93] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    미나모토 치요 추천 파티 측정
                  </button>
                )}
                {mentionsDosan && (
                  <button
                    type="button"
                    onClick={() => onQuickSimulateChar('dosansook')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FBF4E1] hover:bg-[#C6973C] text-[#855D14] hover:text-white border border-[#E5D3A7] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    도산소옥 0티어 조합 측정
                  </button>
                )}
                {mentionsShalle && (
                  <button
                    type="button"
                    onClick={() => onQuickSimulateChar('shalle')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EDF4FF] hover:bg-[#154EC2] text-[#154EC2] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    샬레 0티어 조합 측정
                  </button>
                )}
                {mentionsRuby && (
                  <button
                    type="button"
                    onClick={() => onQuickSimulateChar('ruby')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FEF2F2] hover:bg-[#B91C1C] text-[#B91C1C] hover:text-white text-xs font-bold transition-colors cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#154EC2] hover:underline"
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
    <div className="space-y-6">
      {/* Header & Filter Console */}
      <section className="rpg-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="font-celestial text-[11px] font-bold text-[#855D14] tracking-[0.16em]">
              AZUR PROMILIA · CHRONICLE &amp; YOUTUBE BRIEFING
            </div>
            <h1 className="font-fantasy text-2xl sm:text-[28px] font-bold text-[#111D36] mt-0.5">
              최근 소식 · 공식 패치 &amp; 유튜브 이슈
            </h1>
            <p className="text-sm text-[#40516E] mt-1">
              아주르 프로밀리아의 무중단 패치, 개발팀의 편지, 픽업 일정과 유튜브 크리에이터 리뷰·리세마라·반짝런 주요 이슈를 정리합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="text-xs text-[#546885] tabular-nums">
              최근 반영 <strong className="font-mono text-[#111D36]">{latestDate}</strong> · 총{' '}
              <strong className="text-[#111D36]">{visiblePosts.length}건</strong>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onOpenAdminNews()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A152E] hover:bg-[#193058] text-[#F5DC93] text-xs font-bold cursor-pointer"
              >
                <PenSquare className="w-3.5 h-3.5" />
                소식 등록 · 관리
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[#E2EAF6]">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="소식 분류 필터">
            <button
              type="button"
              onClick={() => setCategory('ALL')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                category === 'ALL'
                  ? 'bg-[#0B2354] text-[#F5DC93]'
                  : 'bg-[#EEF4FC] text-[#405475] hover:bg-[#DCE7F7]'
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
                      ? 'bg-[#B91C1C] text-white'
                      : 'bg-[#1350BE] text-white'
                    : 'bg-[#EEF4FC] text-[#405475] hover:bg-[#DCE7F7]'
                }`}
              >
                {cat === '유튜브 이슈' && <PlaySquare className="w-3 h-3" />}
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#657998] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="소식 검색"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="패치, 고뇨, 겜집사, 영래기, 김실장..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#C6D6EC] bg-[#F7FAFF] focus:bg-white text-sm text-[#0F1F3D] placeholder:text-[#7E8EA6]"
            />
          </div>
        </div>
      </section>

      {/* Editorial Chronicle List */}
      {visiblePosts.length === 0 ? (
        <div className="rpg-card rounded-2xl p-12 text-center space-y-2">
          <p className="text-sm font-bold text-[#0F1F3D]">조건에 일치하는 소식이 없습니다.</p>
          <p className="text-xs text-[#657998]">검색어를 비우거나 다른 분류를 선택해 보세요.</p>
        </div>
      ) : (
        <section
          aria-label="최신 소식 목록"
          className="rpg-card rounded-2xl divide-y divide-[#E4ECF7] overflow-hidden"
        >
          {visiblePosts.map((post) => {
            const isYt = post.category === '유튜브 이슈';
            return (
              <div
                key={post.id}
                className={`p-5 sm:p-6 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  isYt ? 'hover:bg-[#FDF7F7]' : 'hover:bg-[#F5F9FF]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectPost(post.id)}
                  className="text-left space-y-2 min-w-0 flex-1 cursor-pointer group"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold">
                    {post.pinned && (
                      <span className="inline-flex items-center gap-1 text-[#8A6114]">
                        <Pin className="w-3 h-3" /> 주요
                      </span>
                    )}
                    <span className={`inline-flex items-center gap-1 ${CATEGORY_TEXT_CLASS[post.category]}`}>
                      {isYt && <PlaySquare className="w-3.5 h-3.5" />}
                      {post.category}
                    </span>
                    <span className="text-[#C2D0E4]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#546885] font-medium">{post.sourceName}</span>
                    {!post.published && (
                      <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] text-[11px]">
                        초안
                      </span>
                    )}
                  </div>

                  <h2 className="font-sans text-base sm:text-[17px] font-extrabold text-[#0F1F3D] group-hover:text-[#1350BE] leading-snug">
                    {post.title}
                  </h2>

                  <p className="text-sm text-[#405475] leading-relaxed line-clamp-2">
                    {post.summary}
                  </p>

                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#657998]">
                      {post.tags.slice(0, 4).map((t) => (
                        <span key={t}>#{t}</span>
                      ))}
                    </div>
                  )}
                </button>

                <div className="flex lg:flex-col lg:items-end justify-between gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E6EEF9]">
                  <span className="font-mono text-xs font-semibold text-[#546885] tabular-nums">
                    {post.publishedDate}
                  </span>
                  <div className="flex items-center gap-3">
                    {isYt && post.sourceUrl && (
                      <a
                        href={post.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#B91C1C] hover:underline whitespace-nowrap"
                      >
                        영상 보기
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectPost(post.id)}
                      className="text-xs font-extrabold text-[#1350BE] hover:underline whitespace-nowrap cursor-pointer"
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
