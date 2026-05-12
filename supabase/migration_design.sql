-- Add design column to forms table
alter table public.forms
  add column if not exists design jsonb default '{}'::jsonb;
