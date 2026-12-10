-- ============================================================================
-- PROMILIA ARCHIVE — Supabase PostgreSQL + Storage + RLS Schema
-- Supabase Dashboard -> SQL Editor -> New Query 에 전체 복사 후 Run 하세요.
-- ============================================================================

-- 1. 관리자 이메일 화이트리스트 테이블 (서버 측 RLS 권한 검증용)
create table if not exists public.admins (
  email text primary key,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- 기본 관리자 계정 등록 (필요 시 이메일을 추가/변경하세요)
insert into public.admins (email, role)
values ('wlstjd471@gmail.com', 'admin')
on conflict (email) do nothing;

-- 본인 관리자 여부만 조회 가능 (클라이언트에서 임의 추가/수정/삭제 차단)
drop policy if exists "admins_read_self" on public.admins;
create policy "admins_read_self"
  on public.admins
  for select
  to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- 2. 서버 측 관리자 검증 함수 (이메일 인증 완료 + admins 테이블 일치 확인)
create or replace function public.is_promilia_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from auth.users u
    join public.admins a on lower(a.email) = lower(coalesce(u.email, ''))
    where u.id = auth.uid()
      and u.email_confirmed_at is not null
      and a.role = 'admin'
  );
$$;

revoke all on function public.is_promilia_admin() from public;
grant execute on function public.is_promilia_admin() to anon, authenticated;

-- 3. 홈페이지 실시간 문구/공지 설정 테이블 (단일 레코드 id = 'main')
create table if not exists public.site_content (
  id text primary key check (id = 'main'),
  hero_eyebrow text not null default 'STARLIGHT THROUGH TIME INTO YOU',
  hero_title text not null,
  hero_subtitle text not null,
  notice_enabled boolean not null default true,
  notice_tag text not null default '공지',
  notice_text text not null,
  notice_link_tab text not null default 'news'
    check (notice_link_tab in ('home', 'news', 'eval', 'chars', 'dex', 'solver')),
  meta_card1_title text not null,
  meta_card1_body text not null,
  meta_card2_title text not null,
  meta_card2_body text not null,
  meta_card3_title text not null,
  meta_card3_body text not null,
  sheet_csv_url text not null default '',
  footer_contact_email text not null default 'peron96@naver.com',
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "site_content_admin_insert" on public.site_content;
create policy "site_content_admin_insert"
  on public.site_content
  for insert
  to authenticated
  with check (public.is_promilia_admin());

drop policy if exists "site_content_admin_update" on public.site_content;
create policy "site_content_admin_update"
  on public.site_content
  for update
  to authenticated
  using (public.is_promilia_admin())
  with check (public.is_promilia_admin());

drop policy if exists "site_content_admin_delete" on public.site_content;
create policy "site_content_admin_delete"
  on public.site_content
  for delete
  to authenticated
  using (public.is_promilia_admin());

-- 4. 최근 소식 및 커뮤니티/유튜브 이슈 게시판 테이블
create table if not exists public.news_posts (
  id text primary key,
  title text not null check (char_length(title) between 2 and 140),
  category text not null check (
    category in ('공식 공지', '패치노트', '픽업·이벤트', '개발자 노트', '유튜브 이슈', '커뮤니티 이슈')
  ),
  summary text not null check (char_length(summary) between 4 and 320),
  body text not null check (char_length(body) between 4 and 4000),
  published_date text not null check (published_date ~ '^\d{4}-\d{2}-\d{2}$'),
  source_name text not null default '운영자 안내',
  source_url text not null default '',
  pinned boolean not null default false,
  published boolean not null default true,
  tags text[] not null default '{}',
  author_uid uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_news_posts_published_date
  on public.news_posts (published, pinned desc, published_date desc);

alter table public.news_posts enable row level security;

drop policy if exists "news_posts_public_read" on public.news_posts;
create policy "news_posts_public_read"
  on public.news_posts
  for select
  to anon, authenticated
  using (published = true or public.is_promilia_admin());

drop policy if exists "news_posts_admin_insert" on public.news_posts;
create policy "news_posts_admin_insert"
  on public.news_posts
  for insert
  to authenticated
  with check (public.is_promilia_admin());

drop policy if exists "news_posts_admin_update" on public.news_posts;
create policy "news_posts_admin_update"
  on public.news_posts
  for update
  to authenticated
  using (public.is_promilia_admin())
  with check (public.is_promilia_admin());

drop policy if exists "news_posts_admin_delete" on public.news_posts;
create policy "news_posts_admin_delete"
  on public.news_posts
  for delete
  to authenticated
  using (public.is_promilia_admin());

-- 5. 캐릭터·키보·배너 이미지 CDN URL 매핑 테이블 (실제 파일은 Storage에 저장)
create table if not exists public.media_assets (
  asset_key text primary key check (char_length(asset_key) between 1 and 80),
  kind text not null check (kind in ('banner', 'char', 'kibo')),
  url text not null check (url ~ '^https?://'),
  storage_path text,
  is_public boolean not null default true,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

alter table public.media_assets enable row level security;

drop policy if exists "media_assets_public_read" on public.media_assets;
create policy "media_assets_public_read"
  on public.media_assets
  for select
  to anon, authenticated
  using (is_public = true or public.is_promilia_admin());

drop policy if exists "media_assets_admin_insert" on public.media_assets;
create policy "media_assets_admin_insert"
  on public.media_assets
  for insert
  to authenticated
  with check (public.is_promilia_admin());

drop policy if exists "media_assets_admin_update" on public.media_assets;
create policy "media_assets_admin_update"
  on public.media_assets
  for update
  to authenticated
  using (public.is_promilia_admin())
  with check (public.is_promilia_admin());

drop policy if exists "media_assets_admin_delete" on public.media_assets;
create policy "media_assets_admin_delete"
  on public.media_assets
  for delete
  to authenticated
  using (public.is_promilia_admin());

-- 6. Supabase Storage 이미지 버킷 (무료 1GB, 공개 CDN 배포, 관리자만 업로드/삭제)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'promilia-media',
  'promilia-media',
  true,
  5242880,
  array['image/webp', 'image/png', 'image/jpeg', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "promilia_media_public_read" on storage.objects;
create policy "promilia_media_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'promilia-media');

drop policy if exists "promilia_media_admin_insert" on storage.objects;
create policy "promilia_media_admin_insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'promilia-media' and public.is_promilia_admin());

drop policy if exists "promilia_media_admin_update" on storage.objects;
create policy "promilia_media_admin_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'promilia-media' and public.is_promilia_admin())
  with check (bucket_id = 'promilia-media' and public.is_promilia_admin());

drop policy if exists "promilia_media_admin_delete" on storage.objects;
create policy "promilia_media_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'promilia-media' and public.is_promilia_admin());
