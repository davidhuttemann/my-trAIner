-- The website's waitlist. Paste into the Supabase dashboard: SQL Editor, New query, Run.
-- Anyone may add an address; nobody but you (in the dashboard) can read, change or remove one.

create table if not exists public.waitlist (
  id bigint generated always as identity primary key,
  email text not null check (char_length(email) between 6 and 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]{2,}$'),
  source text check (source is null or char_length(source) <= 40),
  created_at timestamptz not null default now()
);

create unique index if not exists waitlist_email_once on public.waitlist (lower(email));

alter table public.waitlist enable row level security;

drop policy if exists "Anyone can join the waitlist" on public.waitlist;
create policy "Anyone can join the waitlist" on public.waitlist
  for insert to anon, authenticated
  with check (true);

grant insert on public.waitlist to anon, authenticated;
