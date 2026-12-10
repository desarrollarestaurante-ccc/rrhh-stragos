-- RRHH Stragos · 001: almacén de registros de la app y catálogos de referencia
-- Datos 100 % ficticios. Demo del curso «IA en gestión de restaurantes».

-- 1) Almacén que usa la app (una fila por registro, el registro completo en JSONB)
create table if not exists public.rec (
  k text primary key,
  c text not null,
  i text not null,
  j jsonb not null,
  t bigint not null default 0
);
create index if not exists rec_c_idx on public.rec (c);
create index if not exists rec_j_emp_idx on public.rec ((j->>'emp'));

comment on table  public.rec   is 'Almacén de la app RRHH Stragos: cada fila es un registro (empleado, solicitud, candidato, marca, etc.). Las vistas en español lo exponen con campos con nombre.';
comment on column public.rec.k is 'Clave única: colección__id (ej. emp__E01, sol__S03).';
comment on column public.rec.c is 'Colección: emp, sol, cand, capn, bol, ruta, pz, tc, pub, mk, legal, log.';
comment on column public.rec.i is 'Id del registro dentro de su colección.';
comment on column public.rec.j is 'Registro completo en JSON, tal como lo usa la app.';
comment on column public.rec.t is 'Última modificación (milisegundos desde 1970).';

alter table public.rec enable row level security;
drop policy if exists "demo leer"      on public.rec;
drop policy if exists "demo insertar"  on public.rec;
drop policy if exists "demo modificar" on public.rec;
drop policy if exists "demo borrar"    on public.rec;
create policy "demo leer"      on public.rec for select to anon using (true);
create policy "demo insertar"  on public.rec for insert to anon with check (true);
create policy "demo modificar" on public.rec for update to anon using (true) with check (true);
create policy "demo borrar"    on public.rec for delete to anon using (true);
grant select, insert, update, delete on public.rec to anon;

do $$ begin
  alter publication supabase_realtime add table public.rec;
exception when duplicate_object then null; end $$;

-- 2) Catálogos de referencia (solo lectura para la app)
create table if not exists public.cat_sedes (
  id text primary key, nombre text not null, direccion text, razon_social text,
  regimen text, huellero text, estado text
);
create table if not exists public.cat_puestos (
  id text primary key, nombre text not null, area text not null,
  sueldo_base numeric(10,2) not null, pago_por_hora boolean not null default false,
  plazas_ucello int not null default 0, plazas_aviacion int not null default 0,
  es_gerencia boolean not null default false
);
create table if not exists public.cat_cursos (
  id text primary key, nombre text not null, horas int not null,
  para_todos boolean not null default false, puestos text[] not null default '{}'
);
create table if not exists public.cat_tipos_solicitud (
  id text primary key, nombre text not null, pasos text[] not null
);

comment on table public.cat_sedes           is 'Sedes del restaurante.';
comment on table public.cat_puestos         is 'Puestos con área, sueldo base y plazas aprobadas por sede (valores iniciales; los cambios de la app viven en rec con c = pz).';
comment on table public.cat_cursos          is 'Capacitaciones obligatorias y a qué puestos aplican.';
comment on table public.cat_tipos_solicitud is 'Tipos de solicitud con los pasos de su flujo de aprobación.';
comment on column public.cat_puestos.sueldo_base is 'Sueldo mensual en soles; en Limpieza es pago por hora.';

insert into public.cat_sedes values
 ('UC','Ucello','San Borja','Stragos Ucello','Régimen general','ZK-01 (salón)','Activa'),
 ('AV','Aviación','Av. Aviación','Stragos Aviación','Por confirmar','ZK-02 (ingreso)','Activa')
on conflict (id) do nothing;

insert into public.cat_puestos values
 ('GG','Gerente General','Gerencia',7500,false,1,0,true),
 ('GO','Gerente Operacional','Gerencia',4500,false,1,0,true),
 ('ADM','Administrador','Administración',2600,false,1,0,false),
 ('AA','Asistente Administrativo','Administración',1700,false,1,0,false),
 ('ENC','Encargado de sede','Salón',2400,false,0,1,false),
 ('MOZ','Mozo','Salón',1661,false,4,4,false),
 ('DJ','DJ y anfitrión de karaoke','Salón',1800,false,1,1,false),
 ('CAJ','Cajero','Caja',1700,false,1,1,false),
 ('BAR','Bartender','Barra',1800,false,1,1,false),
 ('COC','Cocinero','Cocina',1800,false,2,1,false),
 ('AYC','Ayudante de cocina','Cocina',1661,false,1,2,false),
 ('STW','Steward','Cocina',1661,false,1,1,false),
 ('SEG','Seguridad','Seguridad',1700,false,1,1,false),
 ('LIM','Limpieza (part time)','Limpieza',9,true,1,1,false)
on conflict (id) do nothing;

insert into public.cat_cursos values
 ('IND','Inducción Stragos',4,true,'{}'),
 ('SST','SST básico',4,true,'{}'),
 ('ACO','Prevención del hostigamiento',2,true,'{}'),
 ('BPM','Manipulación de alimentos (BPM)',6,false,'{MOZ,COC,AYC,STW,BAR,CAJ,ENC}'),
 ('SRV','Servicio y venta sugerida',4,false,'{MOZ,BAR,CAJ,ENC,DJ}'),
 ('ARQ','Caja y arqueo',3,false,'{CAJ,ENC}'),
 ('CTL','Coctelería estándar',6,false,'{BAR}'),
 ('EXT','Extintores y evacuación',2,false,'{SEG,ENC,ADM}')
on conflict (id) do nothing;

insert into public.cat_tipos_solicitud values
 ('vac','Vacaciones','{Acuerdo firmado,Aprobación de gerencia,Pago por adelantado}'),
 ('vacGG','Vacaciones del Gerente General','{Decisión de la Junta de accionistas}'),
 ('turno','Cambio de turno','{Aprobación del Administrador}'),
 ('just','Justificación de marca','{Revisión del Administrador}'),
 ('dm','Descanso médico','{Validación (origen y CITT)}'),
 ('memo','Memo o sanción','{Descargo del trabajador (48 h),Decisión de gerencia}'),
 ('cese','Salida o cese','{Aprobación de gerencia,Documentos y entrega de activos,Liquidación del contador,Pago y cierre}'),
 ('vacante','Requerimiento de personal','{Aprobación de gerencia}'),
 ('pl','Planilla mensual','{Preparar y enviar a gerencia,Aprobación de gerencia,Envío al contador y retorno (AFP y quinta),Pago}')
on conflict (id) do nothing;

do $$ declare t text; begin
  foreach t in array array['cat_sedes','cat_puestos','cat_cursos','cat_tipos_solicitud'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "leer catalogo" on public.%I', t);
    execute format('create policy "leer catalogo" on public.%I for select to anon, authenticated using (true)', t);
    execute format('grant select on public.%I to anon, authenticated', t);
  end loop;
end $$;
