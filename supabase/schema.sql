-- Que carro? database. Run in Supabase → SQL Editor (safe to run again).
-- Rules: people can only read and change their own saved cars.
-- Requests (service and loan) can be sent by anyone, but nobody can read them through the app:
-- your team reads them in Supabase → Table Editor.

-- Saved cars -------------------------------------------------------------
create table if not exists public.saved_cars (
  user_id uuid not null references auth.users (id) on delete cascade,
  car_id text not null check (char_length(car_id) <= 10),
  created_at timestamptz not null default now(),
  primary key (user_id, car_id)
);
alter table public.saved_cars enable row level security;
drop policy if exists "read own saved" on public.saved_cars;
create policy "read own saved" on public.saved_cars for select to authenticated using (user_id = auth.uid());
drop policy if exists "add own saved" on public.saved_cars;
create policy "add own saved" on public.saved_cars for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "remove own saved" on public.saved_cars;
create policy "remove own saved" on public.saved_cars for delete to authenticated using (user_id = auth.uid());

-- Requests for paid help --------------------------------------------------
create table if not exists public.service_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null default auth.uid(),
  servico text not null check (servico in ('anuncio', 'ver', 'tudo')),
  preco int not null check (preco between 0 and 10000),
  nome text not null check (char_length(nome) between 1 and 120),
  telemovel text not null check (char_length(telemovel) between 9 and 20),
  email text check (char_length(email) <= 200),
  carro text not null check (char_length(carro) between 1 and 200),
  link text check (char_length(link) <= 600),
  distrito text check (char_length(distrito) <= 40),
  dia text check (char_length(dia) <= 120),
  notas text check (char_length(notas) <= 2000),
  prioridades text check (char_length(prioridades) <= 400),
  consentimento boolean not null check (consentimento),
  estado text not null default 'novo' check (estado in ('novo', 'contactado', 'marcado', 'feito', 'cancelado'))
);
alter table public.service_requests enable row level security;
drop policy if exists "anyone can send" on public.service_requests;
create policy "anyone can send" on public.service_requests for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

-- Loan requests (leads for a partner lender) ------------------------------
create table if not exists public.loan_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null default auth.uid(),
  car_id text check (char_length(car_id) <= 10),
  carro text not null check (char_length(carro) <= 200),
  valor int not null check (valor between 500 and 200000),
  meses int not null check (meses between 12 and 120),
  nome text not null check (char_length(nome) between 1 and 120),
  telemovel text not null check (char_length(telemovel) between 9 and 20),
  email text check (char_length(email) <= 200),
  rendimento int check (rendimento between 0 and 100000),
  consentimento boolean not null check (consentimento),
  partilha_parceiro boolean not null check (partilha_parceiro),
  estado text not null default 'novo' check (estado in ('novo', 'enviado', 'aprovado', 'recusado', 'cancelado'))
);
alter table public.loan_requests enable row level security;
drop policy if exists "anyone can send" on public.loan_requests;
create policy "anyone can send" on public.loan_requests for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

-- Account deletion (GDPR right to erasure) --------------------------------
-- Deletes the signed-in person's account; saved cars go with it,
-- requests stay for the business record but lose the link to the account.
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
