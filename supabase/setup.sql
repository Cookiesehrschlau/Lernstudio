-- Lernstudio Rangliste: einmal komplett im Supabase "SQL Editor" ausführen.
create table if not exists public.players(
  id uuid primary key default gen_random_uuid(),
  token uuid not null default gen_random_uuid(),
  name text not null check (name ~ '^[A-Za-zÄÖÜäöüß0-9 _-]{3,16}$' and name = btrim(name)),
  xp integer not null default 0,
  week_xp integer not null default 0,
  week date not null default (date_trunc('week', now()))::date,
  created timestamptz not null default now()
);
-- jeder Name nur einmal (Groß/Klein egal), bis der Account gelöscht wird
create unique index if not exists players_name on public.players (lower(name));
-- kein direkter Zugriff auf die Tabelle, nur über die Funktionen unten
alter table public.players enable row level security;

create or replace function public.register(p_name text) returns json
language plpgsql security definer set search_path = public as $$
declare r players;
begin
  insert into players(name) values (btrim(p_name)) returning * into r;
  return json_build_object('id', r.id, 'token', r.token);
end $$;

create or replace function public.rename_player(p_id uuid, p_token uuid, p_name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update players set name = btrim(p_name) where id = p_id and token = p_token;
  if not found then raise exception 'unknown_player'; end if;
end $$;

create or replace function public.delete_player(p_id uuid, p_token uuid) returns void
language sql security definer set search_path = public as $$
  delete from players where id = p_id and token = p_token;
$$;

create or replace function public.add_xp(p_id uuid, p_token uuid, p_amount integer) returns void
language plpgsql security definer set search_path = public as $$
declare w date := (date_trunc('week', now()))::date; a integer := greatest(0, least(coalesce(p_amount,0), 200));
begin
  update players set xp = xp + a, week_xp = case when week = w then week_xp + a else a end, week = w
  where id = p_id and token = p_token;
  if not found then raise exception 'unknown_player'; end if;
end $$;

create or replace function public.ranking() returns table(id uuid, name text, xp integer, week_xp integer)
language sql security definer set search_path = public as $$
  select id, name, xp, case when week = (date_trunc('week', now()))::date then week_xp else 0 end
  from players order by xp desc, created limit 500;
$$;

grant execute on function public.register(text), public.rename_player(uuid,uuid,text),
  public.delete_player(uuid,uuid), public.add_xp(uuid,uuid,integer), public.ranking() to anon;
