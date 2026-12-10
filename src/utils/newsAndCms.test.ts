import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURATED_NEWS_POSTS,
  DEFAULT_SITE_CONTENT,
  filterNewsPosts,
  noticeTabToView,
  pathToView,
  sortNewsPosts,
  validateNewsDraft,
  validateSiteContentDraft,
  viewToPath,
} from '../data/newsSeed';
import {
  clearSyncMeta,
  getSyncMeta,
  isCacheFresh,
  loadCachedNewsPosts,
  loadCachedSiteContent,
  saveCachedNewsPosts,
  saveCachedSiteContent,
  updateSyncMeta,
  type StorageLike,
} from '../lib/cacheStore';
import {
  isValidSupabaseConfig,
  sanitizeHttpUrl,
  toSafeRecordId,
  toStoragePath,
} from '../lib/supabase';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test('curated news posts sort pinned and newest dates first including Dec 10 1.1 leaks & anti-cheat posts', () => {
  const sorted = sortNewsPosts(CURATED_NEWS_POSTS);
  assert.ok(sorted.length >= 9);
  assert.equal(sorted[0].pinned, true);
  assert.equal(sorted[0].id, 'news-20261210-v11-beta-leaks-and-kibo-overhaul');
  assert.equal(sorted[0].publishedDate, '2026-12-10');
  assert.equal(validateNewsDraft(sorted[0]), null);

  const antiCheatPost = sorted.find((p) => p.id === 'news-20261210-anticheat-and-chzzk-week2');
  assert.ok(antiCheatPost);
  assert.equal(antiCheatPost.publishedDate, '2026-12-10');
  assert.equal(antiCheatPost.category, '공식 공지');
  assert.equal(validateNewsDraft(antiCheatPost), null);

  const balancePost = sorted.find((p) => p.id === 'news-20261209-ruby-nono-balance-issue');
  assert.ok(balancePost);
  assert.equal(balancePost.pinned, true);
  assert.equal(balancePost.category, '커뮤니티 이슈');
  assert.equal(balancePost.body.includes('파괴덱'), true);
  assert.equal(balancePost.body.includes('맹렬한 추격'), true);
  assert.equal(balancePost.body.includes('루파노'), false);
  assert.equal(validateNewsDraft(balancePost), null);
});

test('filterNewsPosts filters by category, search query, and draft visibility', () => {
  const withDraft = [
    ...CURATED_NEWS_POSTS,
    {
      ...CURATED_NEWS_POSTS[0],
      id: 'draft-1',
      title: '비공개 초안 테스트',
      published: false,
      pinned: false,
    },
  ];
  const publicOnly = filterNewsPosts(withDraft, 'ALL', '', false);
  assert.equal(publicOnly.some((p) => p.id === 'draft-1'), false);

  const adminView = filterNewsPosts(withDraft, 'ALL', '초안', true);
  assert.equal(adminView.length, 1);
  assert.equal(adminView[0].id, 'draft-1');

  const patchOnly = filterNewsPosts(CURATED_NEWS_POSTS, '패치노트', '도산소옥', false);
  assert.equal(patchOnly.length >= 1, true);
  assert.equal(patchOnly.every((p) => p.category === '패치노트'), true);

  const ytOnly = filterNewsPosts(CURATED_NEWS_POSTS, '유튜브 이슈', '', false);
  assert.equal(ytOnly.length >= 3, true);
  assert.equal(ytOnly.every((p) => p.category === '유튜브 이슈'), true);
});

test('validateNewsDraft enforces blueprint schema length and format constraints', () => {
  assert.equal(
    validateNewsDraft({
      title: '정상 제목',
      summary: '정상 요약 문구입니다.',
      body: '정상 본문 내용입니다.',
      publishedDate: '2026-12-08',
      sourceName: '공식 공지',
      sourceUrl: 'https://www.nexon.com',
      tags: ['패치', '이벤트'],
    }),
    null
  );

  assert.notEqual(
    validateNewsDraft({
      title: 'a',
      summary: '정상 요약 문구입니다.',
      body: '정상 본문 내용입니다.',
      publishedDate: '2026-12-08',
      sourceName: '공식 공지',
      sourceUrl: '',
      tags: [],
    }),
    null
  );

  assert.notEqual(
    validateNewsDraft({
      title: '날짜 오류',
      summary: '정상 요약 문구입니다.',
      body: '정상 본문 내용입니다.',
      publishedDate: '2026/12/08',
      sourceName: '공식 공지',
      sourceUrl: '',
      tags: [],
    }),
    null
  );

  assert.notEqual(
    validateNewsDraft({
      title: '태그 초과',
      summary: '정상 요약 문구입니다.',
      body: '정상 본문 내용입니다.',
      publishedDate: '2026-12-08',
      sourceName: '공식 공지',
      sourceUrl: '',
      tags: ['1', '2', '3', '4', '5', '6', '7'],
    }),
    null
  );
});

test('validateSiteContentDraft and Netlify SPA route mappers work cleanly', () => {
  assert.equal(validateSiteContentDraft(DEFAULT_SITE_CONTENT), null);
  assert.notEqual(validateSiteContentDraft({ ...DEFAULT_SITE_CONTENT, heroTitle: 'a' }), null);

  assert.equal(viewToPath('home'), '/');
  assert.equal(viewToPath('news'), '/news');
  assert.equal(viewToPath('evaluator'), '/eval');
  assert.equal(pathToView('/news/'), 'news');
  assert.equal(pathToView('/eval'), 'evaluator');
  assert.equal(pathToView('/unknown'), null);
  assert.equal(noticeTabToView('eval'), 'evaluator');
  assert.equal(noticeTabToView('news'), 'news');
});

test('Supabase config validation, URL sanitization, storage path safety, and cacheStore TTL work cleanly', () => {
  assert.equal(isValidSupabaseConfig('', ''), false);
  assert.equal(isValidSupabaseConfig('http://evil.example.com', 'anon-key'), false);
  assert.equal(isValidSupabaseConfig('https://abcxyz.supabase.co', 'eyJhbGciOiJIUzI1NiJ9'), true);

  assert.equal(sanitizeHttpUrl('https://example.com/a.webp'), 'https://example.com/a.webp');
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(toSafeRecordId('../evil/path?x=1'), '___evil_path_x_1');
  assert.equal(toStoragePath('kibo:171', 'kibo'), 'kibos/kibo_171.webp');
  assert.equal(toStoragePath('char:dosansook', 'char'), 'chars/char_dosansook.webp');

  const mem = createMemoryStorage();
  const t0 = 1_700_000_000_000;
  assert.equal(isCacheFresh(undefined, 10_000, t0), false);
  assert.equal(isCacheFresh(t0 - 5_000, 10_000, t0), true);
  assert.equal(isCacheFresh(t0 - 10_000, 10_000, t0), false);

  updateSyncMeta({ siteFetchedAt: t0 }, mem);
  assert.equal(getSyncMeta(mem).siteFetchedAt, t0);
  clearSyncMeta(mem);
  assert.equal(getSyncMeta(mem).siteFetchedAt, undefined);

  saveCachedSiteContent({ ...DEFAULT_SITE_CONTENT, noticeTag: '테스트' }, mem);
  assert.equal(loadCachedSiteContent(DEFAULT_SITE_CONTENT, mem).noticeTag, '테스트');

  saveCachedNewsPosts([CURATED_NEWS_POSTS[0]], mem);
  assert.equal(loadCachedNewsPosts(mem).length, 1);
});
