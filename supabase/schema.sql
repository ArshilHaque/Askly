-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Forms table
create table if not exists public.forms (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null default 'Untitled Form',
  slug text unique not null,
  created_at timestamptz default now() not null
);

-- Questions table
create table if not exists public.questions (
  id uuid default uuid_generate_v4() primary key,
  form_id uuid references public.forms(id) on delete cascade not null,
  type text not null check (type in ('short_text', 'long_text', 'multiple_choice', 'email', 'number', 'rating', 'yes_no')),
  title text not null default '',
  description text default '',
  required boolean default false,
  order_index integer not null default 0,
  options jsonb default '[]'::jsonb
);

-- Responses table
create table if not exists public.responses (
  id uuid default uuid_generate_v4() primary key,
  form_id uuid references public.forms(id) on delete cascade not null,
  submitted_at timestamptz default now() not null
);

-- Answers table
create table if not exists public.answers (
  id uuid default uuid_generate_v4() primary key,
  response_id uuid references public.responses(id) on delete cascade not null,
  question_id uuid references public.questions(id) on delete cascade not null,
  value text default ''
);

-- Row Level Security
alter table public.forms enable row level security;
alter table public.questions enable row level security;
alter table public.responses enable row level security;
alter table public.answers enable row level security;

-- Forms policies
create policy "Users can view their own forms"
  on public.forms for select using (auth.uid() = user_id);

create policy "Users can create their own forms"
  on public.forms for insert with check (auth.uid() = user_id);

create policy "Users can update their own forms"
  on public.forms for update using (auth.uid() = user_id);

create policy "Users can delete their own forms"
  on public.forms for delete using (auth.uid() = user_id);

create policy "Anyone can view forms by slug"
  on public.forms for select using (true);

-- Questions policies
create policy "Users can manage questions of their forms"
  on public.questions for all using (
    exists (select 1 from public.forms where forms.id = questions.form_id and forms.user_id = auth.uid())
  );

create policy "Anyone can view questions"
  on public.questions for select using (true);

-- Responses policies
create policy "Users can view responses to their forms"
  on public.responses for select using (
    exists (select 1 from public.forms where forms.id = responses.form_id and forms.user_id = auth.uid())
  );

create policy "Anyone can insert responses"
  on public.responses for insert with check (true);

-- Answers policies
create policy "Users can view answers to their forms"
  on public.answers for select using (
    exists (
      select 1 from public.responses
      join public.forms on forms.id = responses.form_id
      where responses.id = answers.response_id and forms.user_id = auth.uid()
    )
  );

create policy "Anyone can insert answers"
  on public.answers for insert with check (true);

-- Indexes
create index if not exists forms_user_id_idx on public.forms(user_id);
create index if not exists forms_slug_idx on public.forms(slug);
create index if not exists questions_form_id_idx on public.questions(form_id);
create index if not exists responses_form_id_idx on public.responses(form_id);
create index if not exists answers_response_id_idx on public.answers(response_id);
