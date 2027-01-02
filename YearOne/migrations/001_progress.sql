create table if not exists viewer_state (
  owner text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists progress_days (
  owner text not null,
  date date not null,
  weight_lb double precision,
  waist_in double precision,
  pants_fit boolean,
  shirts_fit boolean,
  water_oz double precision,
  sleep_hours double precision,
  notes text,
  workout_done boolean,
  meals jsonb,
  checkoffs jsonb,
  updated_at timestamptz not null default now(),
  primary key (owner, date)
);

create index if not exists progress_days_owner_date on progress_days (owner, date);
