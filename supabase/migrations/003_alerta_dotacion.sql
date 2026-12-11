-- 003 · Alerta de dotación: cuando la cobertura de plazas cae bajo la meta, Supabase avisa a Make
--       y Make envía un WhatsApp. Meta de cobertura: 80 % (personas activas ÷ plazas aprobadas).
--
-- La URL del webhook de Make NO va en este archivo (el repositorio es público).
-- Se carga aparte, una sola vez:
--   update privado.alerta_dotacion set webhook_url = 'https://hook.us2.make.com/...' where id = 1;

create extension if not exists pg_net with schema extensions;

create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

create table if not exists privado.alerta_dotacion (
  id          int primary key default 1 check (id = 1),
  meta        numeric not null default 80,
  estado      text    not null default 'ok' check (estado in ('ok', 'bajo')),
  cobertura   numeric,
  webhook_url text,
  actualizado timestamptz not null default now()
);
alter table privado.alerta_dotacion enable row level security;
insert into privado.alerta_dotacion (id) values (1) on conflict (id) do nothing;

-- KPI tal como lo muestra el dashboard: personas activas ÷ plazas aprobadas
create or replace view public.kpi_dotacion with (security_invoker = true) as
select sum(activos)::int                                         as activos,
       sum(plazas)::int                                          as plazas,
       round(100.0 * sum(activos) / nullif(sum(plazas), 0), 1)   as cobertura,
       80                                                        as meta,
       case when 100.0 * sum(activos) / nullif(sum(plazas), 0) < 80
            then 'Bajo la meta' else 'En meta' end               as estado
from public.dotacion_por_sede;
comment on view public.kpi_dotacion is 'Cobertura de plazas (activos ÷ plazas aprobadas) frente a la meta de 80 %.';

-- Revisa el KPI después de cada cambio en public.rec y avisa solo cuando cruza la meta hacia abajo
create or replace function privado.revisar_dotacion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  cfg     privado.alerta_dotacion%rowtype;
  v_act   int;
  v_pla   int;
  v_cob   numeric;
  v_nuevo text;
  v_sedes jsonb;
begin
  select coalesce(sum(activos), 0), coalesce(sum(plazas), 0)
    into v_act, v_pla
    from public.dotacion_por_sede;

  -- Tabla vacía o a medio sembrar (Restaurar datos de ejemplo): no se evalúa
  if v_act = 0 or v_pla = 0 then
    return null;
  end if;

  select * into cfg from privado.alerta_dotacion where id = 1 for update;
  v_cob   := round(100.0 * v_act / v_pla, 1);
  v_nuevo := case when v_cob < cfg.meta then 'bajo' else 'ok' end;

  if v_nuevo is distinct from cfg.estado then
    update privado.alerta_dotacion
       set estado = v_nuevo, cobertura = v_cob, actualizado = now()
     where id = 1;

    if v_nuevo = 'bajo' and cfg.webhook_url is not null then
      select jsonb_agg(jsonb_build_object(
               'sede', sede, 'activos', a, 'plazas', p,
               'cobertura', round(100.0 * a / nullif(p, 0), 1)) order by sede)
        into v_sedes
        from (select sede, sum(activos)::int a, sum(plazas)::int p
                from public.dotacion_por_sede group by sede) s;

      perform net.http_post(
        url     := cfg.webhook_url,
        body    := jsonb_build_object(
                     'evento',     'dotacion_bajo_meta',
                     'cobertura',  v_cob,
                     'meta',       cfg.meta,
                     'activos',    v_act,
                     'plazas',     v_pla,
                     'faltan',     ceil(cfg.meta * v_pla / 100.0)::int - v_act,
                     'sedes',      v_sedes,
                     'fecha_hora', to_char(now() at time zone 'America/Lima', 'DD/MM/YYYY HH24:MI'),
                     'app',        'https://rrhh-stragos.onrender.com'),
        headers := '{"Content-Type": "application/json"}'::jsonb
      );
    end if;
  end if;

  return null;
end;
$$;

revoke all on function privado.revisar_dotacion() from public, anon, authenticated;

drop trigger if exists rec_revisar_dotacion on public.rec;
create trigger rec_revisar_dotacion
after insert or update or delete on public.rec
for each statement execute function privado.revisar_dotacion();
