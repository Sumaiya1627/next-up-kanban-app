create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'todo'
    check (status in ('todo', 'in_progress', 'done')),
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  due_date date,
  category text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.tasks'::regclass
      and conname = 'tasks_title_length_check'
  ) then
    alter table public.tasks
      add constraint tasks_title_length_check
      check (char_length(btrim(title)) between 2 and 200) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.tasks'::regclass
      and conname = 'tasks_description_length_check'
  ) then
    alter table public.tasks
      add constraint tasks_description_length_check
      check (description is null or char_length(description) <= 10000) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.tasks'::regclass
      and conname = 'tasks_category_length_check'
  ) then
    alter table public.tasks
      add constraint tasks_category_length_check
      check (category is null or char_length(category) <= 250) not valid;
  end if;
end;
$$;

alter table public.tasks enable row level security;

create index if not exists tasks_user_id_idx on public.tasks(user_id);
create index if not exists tasks_due_date_idx on public.tasks(due_date);

drop policy if exists "Users can view their own tasks" on public.tasks;
create policy "Users can view their own tasks"
  on public.tasks for select
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own tasks" on public.tasks;
create policy "Users can create their own tasks"
  on public.tasks for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own tasks" on public.tasks;
create policy "Users can update their own tasks"
  on public.tasks for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own tasks" on public.tasks;
create policy "Users can delete their own tasks"
  on public.tasks for delete
  using ((select auth.uid()) = user_id);

drop policy if exists tasks_owner_select_guard on public.tasks;
create policy tasks_owner_select_guard
  on public.tasks as restrictive for select to public
  using ((select auth.uid()) = user_id);

drop policy if exists tasks_owner_insert_guard on public.tasks;
create policy tasks_owner_insert_guard
  on public.tasks as restrictive for insert to public
  with check ((select auth.uid()) = user_id);

drop policy if exists tasks_owner_update_guard on public.tasks;
create policy tasks_owner_update_guard
  on public.tasks as restrictive for update to public
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists tasks_owner_delete_guard on public.tasks;
create policy tasks_owner_delete_guard
  on public.tasks as restrictive for delete to public
  using ((select auth.uid()) = user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();
