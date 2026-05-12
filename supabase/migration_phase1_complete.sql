-- Phase 1 completion migration

-- 1. Add status (draft/live) to forms
alter table public.forms
  add column if not exists status text not null default 'draft'
  check (status in ('draft', 'live'));

-- 2. Add updated_at to forms
alter table public.forms
  add column if not exists updated_at timestamptz default now();

-- 3. Auto-update updated_at on every forms update
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists forms_set_updated_at on public.forms;
create trigger forms_set_updated_at
  before update on public.forms
  for each row execute function public.set_updated_at();

-- 4. Soft delete: add deleted_at column
alter table public.forms
  add column if not exists deleted_at timestamptz;

-- 5. Add settings JSONB to questions (placeholder, max_length, min, max)
alter table public.questions
  add column if not exists settings jsonb default '{}'::jsonb;

-- 6. Expand allowed question types to include dropdown
alter table public.questions
  drop constraint if exists questions_type_check;

alter table public.questions
  add constraint questions_type_check
  check (type in (
    'short_text', 'long_text', 'multiple_choice', 'email',
    'number', 'rating', 'yes_no', 'dropdown'
  ));
