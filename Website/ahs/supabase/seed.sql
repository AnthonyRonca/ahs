-- Local fixture only. No contact information or outbound actions.
insert into public.inquiries (submission_id, room, scope, zip_code, source, is_test)
values ('a0500000-0000-4000-8000-000000000001', 'kitchen', 'Redo the entire space', '89144', 'designer', true)
on conflict (submission_id) do nothing;
