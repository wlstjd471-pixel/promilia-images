# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admin-Only Mutations**: Only verified admins (`request.auth != null && request.auth.token.email_verified == true` and either bootstrapped owner email `wlstjd471@gmail.com` or existing `/admins/{uid}` document) may create, update, or delete `/site_content`, `/news_posts`, `/media_assets`, or `/admins`.
2. **Public Read Isolation**:
   - `/site_content/main` is publicly readable (`get` only; no collection `list`).
   - `/news_posts/{postId}` allows public `get` and `list` ONLY when `resource.data.published == true`; unpublished drafts are strictly restricted to `isAdmin()`.
   - `/media_assets/{assetId}` allows public `get` and `list` ONLY when `resource.data.isPublic == true`.
   - `/admins/{adminUid}` is strictly private (`isOwner(adminUid)` or `isAdmin()`), preventing enumeration of admin UIDs.
3. **Strict Schema & Volumetric Limits**: Every write passes a standalone `isValid*()` validator checking required/allowed keys (`hasAll` + `hasOnly`), field types, string `.size()` bounds, regex patterns, bounded arrays (`tags.size() <= 6`), identity integrity (`authorUid == request.auth.uid` / `updatedBy == request.auth.uid`), immutability (`createdAt`, `authorUid`), and server timestamps (`request.time`).
4. **No PII Exposure**: Public collections store zero user PII (no private user emails, phone numbers, or addresses).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated SiteContent overwrite**: Unauthenticated `set` on `/site_content/main` attempting to deface `heroTitle`.
2. **Non-admin NewsPost create**: Authenticated non-admin user attempts to `create` `/news_posts/fake-post`.
3. **Unverified Admin Email Spoof**: Request with `email == 'wlstjd471@gmail.com'` and `email_verified == false` attempts to `update` `/site_content/main`.
4. **Shadow Field Injection on NewsPost**: Admin attempts to `create` `/news_posts/post1` with extra ghost key `isSuperAdmin: true`.
5. **ID Poisoning**: Admin attempts to `create` `/news_posts/invalid$id..with spaces` or >128-char doc ID.
6. **Client-Forged Timestamp**: Admin attempts to `create` `/news_posts/post1` where `createdAt != request.time`.
7. **Immutable Field Tampering**: Admin attempts to `update` `/news_posts/post1` modifying `authorUid` or `createdAt`.
8. **Value/Size Poisoning on String**: Admin attempts to write a 10,000-character `title` into `/news_posts/post1` (max 140).
9. **Unbounded Array Attack**: Admin attempts to write 20 elements into `tags` array on `/news_posts/post1` (max 6) or non-string element `[123]`.
10. **Draft Leakage via Public List/Get**: Unauthenticated user attempts `get` or `list` on `/news_posts/draft-1` where `published == false`.
11. **Self-Elevation to Admin**: Non-admin user attempts `create` on `/admins/{theirUid}` with `{ uid: theirUid, role: "admin" }`.
12. **SiteContent Wrong Doc ID**: Admin attempts to `create` `/site_content/arbitrary-doc` (only `docId == 'main'` is allowed).
