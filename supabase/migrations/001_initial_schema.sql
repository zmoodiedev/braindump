-- ============================================================
-- Dump — ADHD Task Manager
-- Migration 001: Initial Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Projects / categories
create table projects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users not null,
  name        text not null,
  color       text,                        -- hex color for label dot
  emoji       text,                        -- optional emoji
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Tasks
create table tasks (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid references auth.users not null,
  project_id      uuid references projects(id) on delete set null,
  title           text not null,
  notes           text,
  status          text default 'todo' check (status in ('todo','in_progress','done','waiting','someday')),
  priority        text default 'medium' check (priority in ('high','medium','low')),
  estimated_mins  int,                     -- AI-suggested time estimate
  due_date        date,
  waiting_on      text,                    -- Person/thing this task is blocked on
  is_today        boolean default false,   -- Pinned to Today view
  last_surfaced   timestamptz,             -- When AI last surfaced this task
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- Brain dump sessions (for history/audit)
create table dumps (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users not null,
  raw_text    text not null,              -- Original dump text
  created_at  timestamptz default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table projects enable row level security;
alter table tasks enable row level security;
alter table dumps enable row level security;

-- RLS policies: users can only access their own rows
create policy "own projects" on projects for all using (auth.uid() = user_id);
create policy "own tasks"    on tasks    for all using (auth.uid() = user_id);
create policy "own dumps"    on dumps    for all using (auth.uid() = user_id);

-- ============================================================
-- Indexes for common query patterns
-- ============================================================

create index tasks_user_id_idx        on tasks (user_id);
create index tasks_status_idx         on tasks (user_id, status);
create index tasks_is_today_idx       on tasks (user_id, is_today) where is_today = true;
create index tasks_updated_at_idx     on tasks (user_id, updated_at);
create index tasks_project_id_idx     on tasks (project_id);
create index projects_user_id_idx     on projects (user_id);
create index dumps_user_id_idx        on dumps (user_id);

-- ============================================================
-- updated_at trigger
-- ============================================================

create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger projects_updated_at before update on projects
  for each row execute function set_updated_at();

create trigger tasks_updated_at before update on tasks
  for each row execute function set_updated_at();
