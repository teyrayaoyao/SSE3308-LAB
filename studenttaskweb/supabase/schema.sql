create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  uid uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

drop policy if exists "read own tasks" on public.tasks;
create policy "read own tasks"
  on public.tasks for select
  to authenticated
  using (auth.uid() = uid);

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on table public.tasks to service_role;
grant select on table public.tasks to authenticated;

alter publication supabase_realtime add table public.tasks;
alter table public.tasks add column if not exists due_date date;