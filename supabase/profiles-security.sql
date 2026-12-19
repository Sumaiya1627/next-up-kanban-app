create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_full_name_length_check'
  ) then
    alter table public.profiles
      add constraint profiles_full_name_length_check
      check (full_name is null or char_length(btrim(full_name)) between 2 and 100) not valid;
  end if;
end;
$$;

alter table public.profiles enable row level security;

revoke all on table public.profiles from public, anon, authenticated;
grant select (id, full_name, avatar_url), update (full_name)
  on table public.profiles to authenticated;

drop policy if exists nextup_profiles_select_own on public.profiles;
create policy nextup_profiles_select_own
  on public.profiles as permissive for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists nextup_profiles_select_guard on public.profiles;
create policy nextup_profiles_select_guard
  on public.profiles as restrictive for select to public
  using ((select auth.uid()) = id);

drop policy if exists nextup_profiles_update_own on public.profiles;
create policy nextup_profiles_update_own
  on public.profiles as permissive for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists nextup_profiles_update_guard on public.profiles;
create policy nextup_profiles_update_guard
  on public.profiles as restrictive for update to public
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
