-- RRHH Stragos · 002: capa semántica
-- Vistas en español con campos con nombre y tipo, sobre el almacén public.rec.
-- Todas usan security_invoker: respetan las políticas de quien consulta.

create or replace function public.a_fecha(t text) returns date
language sql immutable set search_path = '' as
$$ select case when t ~ '^\d{4}-\d{2}-\d{2}' then left(t,10)::date end $$;
comment on function public.a_fecha(text) is 'Convierte un texto AAAA-MM-DD en fecha; devuelve null si no lo es.';

create or replace function public.a_num(t text) returns numeric
language sql immutable set search_path = '' as
$$ select case when t ~ '^-?\d+(\.\d+)?$' then t::numeric end $$;
comment on function public.a_num(text) is 'Convierte un texto en número; devuelve null si no lo es.';

-- Puestos vigentes: catálogo + cambios hechos en la app (Puestos y plazas)
create or replace view public.puestos with (security_invoker = true) as
select p.id, p.nombre, p.area, p.es_gerencia, p.pago_por_hora,
       coalesce(public.a_num(z.j->>'s'), p.sueldo_base)                 as sueldo_base,
       coalesce(public.a_num(z.j->'pl'->>'UC')::int, p.plazas_ucello)   as plazas_ucello,
       coalesce(public.a_num(z.j->'pl'->>'AV')::int, p.plazas_aviacion) as plazas_aviacion
from public.cat_puestos p
left join public.rec z on z.k = 'pz__' || p.id;
comment on view public.puestos is 'Puestos con sueldo base y plazas aprobadas por sede, incluyendo los cambios hechos desde la app.';

create or replace view public.empleados with (security_invoker = true) as
select r.i                                   as id,
       r.j->>'n'                             as nombre,
       r.j->>'pu'                            as puesto_id,
       p.nombre                              as puesto,
       p.area                                as area,
       r.j->>'sede'                          as sede_id,
       s.nombre                              as sede,
       public.a_fecha(r.j->>'ing')           as fecha_ingreso,
       r.j->>'mod'                           as modalidad_contrato,
       public.a_fecha(r.j->>'fin')           as fin_contrato,
       r.j->>'ti'                            as turno_inicio,
       r.j->>'tf'                            as turno_fin,
       (array['domingo','lunes','martes','miércoles','jueves','viernes','sábado'])[public.a_num(r.j->>'desc')::int + 1] as dia_descanso,
       r.j->>'sis'                           as sistema_pension,
       public.a_num(r.j->>'hijos')::int      as hijos,
       r.j->>'est'                           as estado,
       public.a_fecha(r.j->'cese'->>'f')     as fecha_cese,
       r.j->'cese'->>'tipo'                  as tipo_cese,
       r.j->'cese'->>'mot'                   as motivo_cese,
       (select count(*) from jsonb_object_keys(coalesce(r.j->'docs','{}'::jsonb))) as documentos_en_file,
       to_timestamp(r.t / 1000.0)            as actualizado
from public.rec r
left join public.cat_puestos p on p.id = r.j->>'pu'
left join public.cat_sedes  s on s.id = r.j->>'sede'
where r.c = 'emp';
comment on view public.empleados is 'Trabajadores activos y cesados con puesto, sede, contrato, turno y datos de cese.';
comment on column public.empleados.estado is 'Activo o Cesado.';
comment on column public.empleados.modalidad_contrato is 'Plazo fijo, Indeterminado o Part time.';

create or replace view public.ceses with (security_invoker = true) as
select id, nombre, puesto, area, sede, fecha_ingreso, fecha_cese, tipo_cese, motivo_cese,
       (fecha_cese - fecha_ingreso)                                    as dias_en_la_empresa,
       round(((fecha_cese - fecha_ingreso) / 30.4)::numeric, 1)        as meses_en_la_empresa,
       (fecha_cese - fecha_ingreso) < 90                               as rotacion_temprana
from public.empleados
where fecha_cese is not null;
comment on view public.ceses is 'Salidas con motivo, tipo (voluntario o involuntario) y permanencia. Rotación temprana = menos de 90 días.';

create or replace view public.solicitudes with (security_invoker = true) as
select r.i                                   as id,
       r.j->>'tipo'                          as tipo_id,
       t.nombre                              as tipo,
       nullif(r.j->>'emp','')                as empleado_id,
       e.j->>'n'                             as empleado,
       r.j->>'por'                           as solicitado_por,
       public.a_fecha(r.j->>'f')             as fecha,
       r.j->>'est'                           as estado,
       public.a_num(r.j->>'paso')::int       as paso_actual,
       t.pasos[public.a_num(r.j->>'paso')::int + 1] as paso_pendiente,
       case when jsonb_typeof(r.j->'h') = 'array' then jsonb_array_length(r.j->'h') else 0 end as acciones,
       r.j->'h'->-1->>'a'                    as ultima_accion,
       r.j->'h'->-1->>'u'                    as ultimo_usuario,
       r.j->'d'                              as detalle,
       r.j->'h'                              as historial
from public.rec r
left join public.cat_tipos_solicitud t on t.id = r.j->>'tipo'
left join public.rec e on e.k = 'emp__' || (r.j->>'emp')
where r.c = 'sol';
comment on view public.solicitudes is 'Todas las solicitudes con su flujo: vacaciones, cambios de turno, descansos médicos, memos, ceses, vacantes y planilla.';
comment on column public.solicitudes.estado is 'En curso, Devuelta, Aprobada o Rechazada.';
comment on column public.solicitudes.paso_pendiente is 'Nombre del paso que falta aprobar (vacío si terminó).';

create or replace view public.candidatos with (security_invoker = true) as
select r.i                                   as id,
       r.j->>'n'                             as nombre,
       r.j->>'vac'                           as vacante_id,
       p.nombre                              as puesto,
       s.nombre                              as sede,
       case when r.j->>'et' = 'Descartado' then 'Desestimado' else r.j->>'et' end as etapa,
       r.j->>'canal'                         as canal,
       public.a_num(r.j->>'nota')            as nota_entrevista,
       nullif(r.j->>'mot','')                as motivo_desestimado,
       public.a_fecha(r.j->>'f')             as fecha
from public.rec r
left join public.rec v on v.k = 'sol__' || (r.j->>'vac')
left join public.cat_puestos p on p.id = v.j->'d'->>'pu'
left join public.cat_sedes  s on s.id = v.j->'d'->>'sede'
where r.c = 'cand';
comment on view public.candidatos is 'Candidatos por vacante y etapa del proceso (Postulado → Ingreso, o Desestimado).';

create or replace view public.capacitaciones with (security_invoker = true) as
select r.i                                   as id,
       r.j->>'emp'                           as empleado_id,
       e.j->>'n'                             as empleado,
       r.j->>'cur'                           as curso_id,
       c.nombre                              as curso,
       public.a_num(r.j->>'nota')            as nota,
       public.a_num(r.j->>'nota') >= 14      as aprobado,
       public.a_fecha(r.j->>'f')             as fecha
from public.rec r
left join public.rec e on e.k = 'emp__' || (r.j->>'emp')
left join public.cat_cursos c on c.id = r.j->>'cur'
where r.c = 'capn';
comment on view public.capacitaciones is 'Notas de capacitación por trabajador y curso. Aprobado con nota 14 o más.';

create or replace view public.boletas with (security_invoker = true) as
select r.i as id, r.j->>'emp' as empleado_id, e.j->>'n' as empleado, r.j->>'mes' as mes,
       public.a_fecha(r.j->>'conf') as lectura_confirmada_el,
       r.j->>'conf' is not null    as lectura_confirmada
from public.rec r left join public.rec e on e.k = 'emp__' || (r.j->>'emp')
where r.c = 'bol';
comment on view public.boletas is 'Boletas de pago y constancia de lectura del trabajador.';

create or replace view public.cambios_turno with (security_invoker = true) as
select r.i as id, r.j->>'emp' as empleado_id, e.j->>'n' as empleado,
       public.a_fecha(r.j->>'f') as fecha, r.j->>'v' as turno
from public.rec r left join public.rec e on e.k = 'emp__' || (r.j->>'emp')
where r.c = 'tc';
comment on view public.cambios_turno is 'Turnos modificados o intercambiados para un día puntual.';

create or replace view public.marcas_importadas with (security_invoker = true) as
select r.i as id, r.j->>'emp' as empleado_id, e.j->>'n' as empleado,
       public.a_fecha(r.j->>'f') as fecha,
       (select string_agg(lpad(((x::int / 60) % 24)::text, 2, '0') || ':' || lpad((x::int % 60)::text, 2, '0'), ' · ' order by x::int)
          from jsonb_array_elements_text(coalesce(r.j->'m','[]'::jsonb)) x) as marcas
from public.rec r left join public.rec e on e.k = 'emp__' || (r.j->>'emp')
where r.c = 'mk';
comment on view public.marcas_importadas is 'Marcas del huellero cargadas por CSV (las de ejemplo se generan en la app).';

create or replace view public.parametros_legales with (security_invoker = true) as
select r.i as id, r.j->>'c' as concepto, public.a_num(r.j->>'v') as valor
from public.rec r where r.c = 'legal';
comment on view public.parametros_legales is 'RMV, asignación familiar, EsSalud, ONP, AFP, tolerancia y demás parámetros editables por gerencia.';

create or replace view public.hoja_de_ruta with (security_invoker = true) as
select r.i as id, r.j->>'g' as grupo, r.j->>'t' as pendiente, (r.j->>'v')::boolean as resuelto
from public.rec r where r.c = 'ruta';
comment on view public.hoja_de_ruta is 'Pendientes del proyecto y validaciones con el abogado y el contador.';

create or replace view public.auditoria with (security_invoker = true) as
select r.i as id, (r.j->>'t') as fecha_hora, r.j->>'u' as usuario, r.j->>'a' as accion
from public.rec r where r.c = 'log';
comment on view public.auditoria is 'Quién hizo qué y cuándo dentro de la app.';

-- Dotación y rotación (misma fórmula que la app)
create or replace view public.dotacion_por_sede with (security_invoker = true) as
select s.nombre as sede, p.area, p.nombre as puesto,
       case s.id when 'UC' then p.plazas_ucello else p.plazas_aviacion end as plazas,
       count(e.id) filter (where e.estado = 'Activo') as activos,
       greatest(case s.id when 'UC' then p.plazas_ucello else p.plazas_aviacion end
                - count(e.id) filter (where e.estado = 'Activo'), 0) as vacantes
from public.cat_sedes s
cross join public.puestos p
left join public.empleados e on e.sede_id = s.id and e.puesto_id = p.id
group by s.id, s.nombre, p.area, p.nombre, p.plazas_ucello, p.plazas_aviacion
having (case s.id when 'UC' then p.plazas_ucello else p.plazas_aviacion end) > 0
    or count(e.id) filter (where e.estado = 'Activo') > 0;
comment on view public.dotacion_por_sede is 'Plazas aprobadas, personas activas y vacantes por sede y puesto.';

create or replace view public.rotacion_mensual_por_sede with (security_invoker = true) as
with meses as (
  select gs::date as inicio,
         least((gs + interval '1 month - 1 day')::date, current_date) as cierre
  from generate_series(date_trunc('month', current_date) - interval '11 months',
                       date_trunc('month', current_date), interval '1 month') gs
), base as (
  select s.id as sede_id, s.nombre as sede, m.inicio, m.cierre,
    (select count(*) from public.empleados e where e.sede_id = s.id and e.fecha_ingreso <= m.inicio - 1
        and (e.fecha_cese is null or e.fecha_cese > m.inicio - 1)) as personas_inicio,
    (select count(*) from public.empleados e where e.sede_id = s.id and e.fecha_ingreso <= m.cierre
        and (e.fecha_cese is null or e.fecha_cese > m.cierre)) as personas_cierre,
    (select count(*) from public.empleados e where e.sede_id = s.id
        and date_trunc('month', e.fecha_cese) = m.inicio) as bajas
  from public.cat_sedes s cross join meses m
)
select sede_id, sede, to_char(inicio, 'YYYY-MM') as mes, personas_inicio, personas_cierre,
       round((personas_inicio + personas_cierre) / 2.0, 1) as dotacion_promedio, bajas,
       round(case when personas_inicio + personas_cierre > 0
                  then bajas / ((personas_inicio + personas_cierre) / 2.0) * 100 end, 1) as rotacion_pct
from base;
comment on view public.rotacion_mensual_por_sede is 'Rotación mensual por sede = bajas ÷ ((personas al inicio + al cierre) ÷ 2) × 100. Últimos 12 meses.';

create or replace view public.rotacion_mensual with (security_invoker = true) as
select mes, sum(personas_inicio)::int as personas_inicio, sum(personas_cierre)::int as personas_cierre,
       round(sum(personas_inicio + personas_cierre) / 2.0, 1) as dotacion_promedio,
       sum(bajas)::int as bajas,
       round(case when sum(personas_inicio + personas_cierre) > 0
                  then sum(bajas) / (sum(personas_inicio + personas_cierre) / 2.0) * 100 end, 1) as rotacion_pct,
       6.25 as meta_pct,
       case when sum(personas_inicio + personas_cierre) > 0
            and sum(bajas) / (sum(personas_inicio + personas_cierre) / 2.0) * 100 > 6.25
            then 'Sobre la meta' else 'Dentro de la meta' end as lectura
from public.rotacion_mensual_por_sede
group by mes order by mes;
comment on view public.rotacion_mensual is 'Rotación mensual de toda la empresa frente a la meta de 6,25 % (75 % anual).';

grant select on public.puestos, public.empleados, public.ceses, public.solicitudes, public.candidatos,
  public.capacitaciones, public.boletas, public.cambios_turno, public.marcas_importadas,
  public.parametros_legales, public.hoja_de_ruta, public.auditoria, public.dotacion_por_sede,
  public.rotacion_mensual_por_sede, public.rotacion_mensual to anon, authenticated;
grant execute on function public.a_fecha(text), public.a_num(text) to anon, authenticated;
