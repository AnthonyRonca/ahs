-- Standalone staging media library. Grant access only after creating an Auth user.
-- Removing the cms_editors row revokes the user's library access without losing drafts.
create table public.cms_editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.cms_editors enable row level security;
revoke all on public.cms_editors from public, anon, authenticated;
grant select on public.cms_editors to authenticated;
grant select, insert, delete on public.cms_editors to service_role;

create policy "Check own CMS membership" on public.cms_editors
  for select to authenticated using (user_id = (select auth.uid()));

-- 50 MiB per file for the Free plan. Keep the project limit and uploader in sync.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cms-drafts', 'cms-drafts', false, 52428800, array[
  'image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp',
  'video/mp4', 'video/quicktime', 'video/webm'
]);

create policy "Editors read private drafts" on storage.objects
  for select to authenticated using (
    bucket_id = 'cms-drafts'
    and exists (select 1 from public.cms_editors where user_id = (select auth.uid()))
  );

-- Only new objects under the uploader's own UUID. No overwrite or delete grants.
create policy "Editors upload own drafts" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'cms-drafts'
    and exists (select 1 from public.cms_editors where user_id = (select auth.uid()))
    and split_part(name, '/', 1) = (select auth.uid())::text
    and name ~ '^[0-9a-f-]+/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|heic|heif|webp|mp4|mov|webm)$'
  );

create table public.cms_assets (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users(id),
  object_path text unique not null,
  original_name text not null check (char_length(original_name) between 1 and 255 and btrim(original_name) <> ''),
  content_type text not null,
  size_bytes bigint not null check (size_bytes between 1 and 52428800),
  project text not null check (char_length(project) between 1 and 100 and btrim(project) <> ''),
  category text not null check (category in ('before', 'progress', 'detail', 'finished', 'other')),
  created_at timestamptz not null default now(),
  constraint cms_object_path_matches_asset check ((
    object_path = owner_id::text || '/' || id::text || '.' ||
      case content_type
        when 'image/jpeg' then 'jpg'
        when 'image/png' then 'png'
        when 'image/heic' then 'heic'
        when 'image/heif' then 'heif'
        when 'image/webp' then 'webp'
        when 'video/mp4' then 'mp4'
        when 'video/quicktime' then 'mov'
        when 'video/webm' then 'webm'
      end
  ) is true)
);

create index cms_assets_recent on public.cms_assets (created_at desc, id desc);
alter table public.cms_assets enable row level security;
revoke all on public.cms_assets from public, anon, authenticated;
grant select, insert (id, owner_id, object_path, original_name, content_type, size_bytes, project, category),
  update (project, category) on public.cms_assets to authenticated;
grant select, insert, update, delete on public.cms_assets to service_role;

create policy "Editors read library" on public.cms_assets
  for select to authenticated using (
    exists (select 1 from public.cms_editors where user_id = (select auth.uid()))
  );

-- Check the completed upload under the caller's own Storage permissions.
create policy "Editors register completed uploads" on public.cms_assets
  for insert to authenticated with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.cms_editors where user_id = (select auth.uid()))
    and exists (
      select 1 from storage.objects o
      where o.bucket_id = 'cms-drafts' and o.name = cms_assets.object_path
        and o.owner_id = cms_assets.owner_id::text
        and o.metadata->>'mimetype' = cms_assets.content_type
        and o.metadata->>'size' = cms_assets.size_bytes::text
    )
  );

create policy "Editors organize drafts" on public.cms_assets
  for update to authenticated using (
    exists (select 1 from public.cms_editors where user_id = (select auth.uid()))
  );
