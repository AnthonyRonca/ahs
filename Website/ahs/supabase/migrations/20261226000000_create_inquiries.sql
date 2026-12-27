-- Reuse the same submission ID when retrying a project inquiry.
create table public.inquiries (
  submission_id uuid primary key,
  created_at timestamptz not null default now(),
  room text not null,
  scope text not null,
  zip_code text not null check (zip_code ~ '^[0-9]{5}$'),
  source text not null,
  budget_note text,
  is_test boolean not null default false
);

alter table public.inquiries enable row level security;
revoke all on public.inquiries from public, anon, authenticated;
grant select, insert, update on public.inquiries to service_role;
