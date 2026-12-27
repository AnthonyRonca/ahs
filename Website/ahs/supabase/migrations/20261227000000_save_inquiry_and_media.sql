-- Project state, history and simulated staff alerts share one write boundary.
alter table public.inquiries
  add column answers jsonb not null default '{}'::jsonb,
  add column follow_up jsonb not null default '{}'::jsonb,
  add column attachments jsonb not null default '[]'::jsonb,
  add column upload_token uuid not null default gen_random_uuid(),
  add column updated_at timestamptz not null default now(),
  add constraint valid_attachments check (jsonb_typeof(attachments) = 'array' and jsonb_array_length(attachments) <= 6);

create function public.mark_inquiry_updated()
returns trigger language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

create trigger mark_inquiry_updated before update on public.inquiries
for each row execute function public.mark_inquiry_updated();

-- Return the existing upload grant only for a replay of the exact normalized answers.
-- A modified request must never replace the original source, activity or pending alerts.
create function public.submit_inquiry(p_answers jsonb, p_follow_up jsonb)
returns uuid language plpgsql
set search_path = ''
as $$
declare
  project uuid := (p_answers->>'submissionId')::uuid;
  grant_token uuid;
begin
  insert into public.inquiries (
    submission_id, room, scope, zip_code, source, budget_note, is_test, answers, follow_up
  ) values (
    project, p_answers->>'room', p_answers->>'scope', p_answers->>'zip',
    case when p_answers->>'designer' is not null then 'designer'
         else coalesce(p_answers->>'source','unknown') end,
    p_answers->>'budget', true, p_answers, p_follow_up
  ) on conflict (submission_id) do nothing;

  select upload_token into grant_token from public.inquiries
  where submission_id = project and answers = p_answers;
  return grant_token;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('inquiry-media', 'inquiry-media', false, 52428800, array[
  'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif',
  'video/mp4', 'video/quicktime', 'video/webm'
]);

-- Lock the project so concurrent upload requests cannot exceed the six-file budget.
-- Storage owns the bytes. Only a private object with matching metadata may be linked.
create function public.register_inquiry_file(
  p_project uuid, p_token uuid, p_file jsonb, p_complete boolean
)
returns text language plpgsql security definer
set search_path = ''
as $$
declare
  files jsonb;
  slot integer;
  metadata jsonb;
  object_key text := p_project::text || '/' || (p_file->>'fileId')::uuid::text;
begin
  select attachments into files from public.inquiries
  where submission_id = p_project and upload_token = p_token
    and created_at > now() - interval '2 hours'
  for update;
  if not found then return 'denied'; end if;

  select ordinal - 1 into slot
  from jsonb_array_elements(files) with ordinality as f(entry, ordinal)
  where entry->>'fileId' = p_file->>'fileId';

  if slot is null then
    if p_complete then return 'missing'; end if;
    if jsonb_array_length(files) >= 6 then return 'limit'; end if;
    update public.inquiries set attachments = files || jsonb_build_array(p_file)
      where submission_id = p_project;
    return 'reserved';
  end if;

  if ((files->slot) - 'ready') is distinct from p_file then return 'conflict'; end if;
  if (files->slot->>'ready')::boolean then return 'complete'; end if;

  select o.metadata into metadata from storage.objects o
    where o.bucket_id = 'inquiry-media' and o.name = object_key;
  if not found then
    return case when p_complete then 'missing' else 'reserved' end;
  end if;
  if metadata->>'size' is distinct from p_file->>'size'
    or metadata->>'mimetype' is distinct from p_file->>'type' then
    return 'conflict';
  end if;

  update public.inquiries set attachments = jsonb_set(files, array[slot::text, 'ready'], 'true')
    where submission_id = p_project;
  return 'complete';
end;
$$;

revoke all on function public.mark_inquiry_updated() from public, anon, authenticated;
revoke all on function public.submit_inquiry(jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.register_inquiry_file(uuid, uuid, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.submit_inquiry(jsonb, jsonb) to service_role;
grant execute on function public.register_inquiry_file(uuid, uuid, jsonb, boolean) to service_role;
