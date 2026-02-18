-- GoMDiT Bot schema (Postgres)
-- Jalankan ini di database Postgres (Neon/Supabase).

create table if not exists materials (
  code text primary key,
  title text not null,
  body text not null default '',
  media_url text,
  updated_at timestamptz not null default now()
);

create table if not exists products (
  key text primary key,
  name text not null,
  url text not null,
  category text,
  updated_at timestamptz not null default now()
);

create table if not exists premium_rates (
  id bigserial primary key,
  product_key text not null references products(key) on delete cascade,
  age_min int not null,
  age_max int not null,
  rate_monthly bigint not null,
  currency text not null default 'IDR',
  updated_at timestamptz not null default now()
);

create index if not exists premium_rates_lookup
  on premium_rates(product_key, age_min, age_max);

create table if not exists success_stories (
  id bigserial primary key,
  name text not null,
  level text not null,
  year int not null,
  quote text,
  detail text,
  updated_at timestamptz not null default now()
);

create table if not exists user_sessions (
  telegram_user_id bigint primary key,
  state text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
