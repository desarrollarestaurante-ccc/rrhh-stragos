# RRHH Stragos · Aprendizajes y paso a paso para replicarla

Este documento sirve para dos cosas:

1. **Montar otra copia exactamente igual** a la versión publicada: misma app, misma base de datos, misma publicación y misma alerta automática.
2. **Entender cómo se construyó**, con las decisiones y los errores que conviene no repetir, para hacer una versión para otro restaurante.

**Versión que describe:** commit `7265a05` de `main` (10/12/2026), publicada en https://rrhh-stragos.onrender.com.
**Solo datos ficticios.** Los PIN son de prueba.

---

## Índice

1. [Qué se construyó](#1-qué-se-construyó)
2. [Cómo encajan las piezas](#2-cómo-encajan-las-piezas)
3. [Ruta A · Copia exacta en otras cuentas (45 a 60 min)](#3-ruta-a--copia-exacta-en-otras-cuentas)
4. [Ruta B · Construirla desde cero con Claude](#4-ruta-b--construirla-desde-cero-con-claude)
5. [Cómo está hecho el código](#5-cómo-está-hecho-el-código)
6. [Reglas de negocio e indicadores](#6-reglas-de-negocio-e-indicadores)
7. [Aprendizajes](#7-aprendizajes)
8. [Cómo hacer cambios después](#8-cómo-hacer-cambios-después)
9. [Lista de control final](#9-lista-de-control-final)
10. [Pendientes y siguiente fase](#10-pendientes-y-siguiente-fase)

---

## 1. Qué se construyó

Un sistema de gestión de personas para **Stragos**, un restaurante-karaoke con dos sedes (**Ucello** y **Aviación**), unas 30 plazas y turno nocturno. Es una sola página web que funciona en computadora y celular, con datos compartidos entre todos los usuarios.

**Módulos (21), agrupados por el ciclo de vida del trabajador:**

| Grupo | Módulos |
|---|---|
| General | Panel, Bandeja de aprobaciones, Mi portal |
| Personas | Personal y file, Puestos y plazas |
| Atracción | Reclutamiento e ingreso (vacantes, kanban de candidatos con arrastrar y soltar, ingreso y adaptación, indicadores) |
| Tiempo | Turnos, Asistencia y huellero, Vacaciones, Descansos médicos |
| Compensación | Planilla mensual, Boletas, Provisiones CTS y gratificación |
| Desarrollo | Capacitaciones y evaluaciones |
| Relaciones laborales | Disciplina y reconocimientos, Contratos y renovaciones |
| Salida | Salida o cese |
| Control | Cumplimiento SUNAFIL, Reportes del 12 y 25, Configuración, Hoja de ruta |

**Roles y usuarios de prueba:**

| Usuario | PIN | Nombre | Rol | Ve |
|---|---|---|---|---|
| jperez | 1111 | José Miguel Pérez | Operativo | Solo Mi portal |
| lrobles | 2222 | Lindsay Robles | Asistente Administrativo (AA) | Operación diaria, sin planilla ni ceses |
| sadae | 3333 | Sadae | Administrador (ADM) | Todo menos sueldos de gerencia |
| ccastillo | 4444 | Christopher Castillo | Gerente Operacional (GO) | Todo menos sueldos de gerencia y el file del GG |
| jdiego | 5555 | Juan Diego | Gerente General (GG) | Todo |
| cmendoza 6003, dquispe 6005, rsalazar 6006, mhuaman 6007, vtorres 6008, jramos 6009, rparedes 6010 | | | Operativos | Solo Mi portal |

**Además de la app:**

- **Base de datos compartida** en Supabase, con vistas en español para consultar con SQL.
- **Publicación automática:** cada `git push` a GitHub se publica solo en Render.
- **Alerta automática:** si la cobertura de plazas cae bajo el 80 %, Supabase avisa a Make y Make envía un correo a gerencia. El panel trae un botón **Simular 5 ceses** para demostrarlo.
- **Versión de respaldo** como artefacto de Claude.

---

## 2. Cómo encajan las piezas

```
                 git push
  src/  ──────────────────▶  GitHub  ──(auto-deploy)──▶  Render (sitio estático)
  (código)                                                    │ entrega index.html + config.js
                                                              ▼
                                                     Navegador de cada usuario
                                                              │ lee y escribe (supabase-js)
                                                              ▼
                                         Supabase: tabla public.rec + vistas en español
                                                              │ trigger: ¿cobertura < 80 %?
                                                              ▼
                                         pg_net ──webhook──▶ Make ──▶ Gmail (alerta a gerencia)
```

| Pieza | Dónde vive | Qué hace |
|---|---|---|
| Código fuente | `src/01_head.html` … `src/05_events.js` | La app en 5 partes: estilos, núcleo y reglas, vistas, vistas 2 y eventos |
| Construcción | `scripts/build.py` + `scripts/web.py` | Une `src/` en `public/index.html` y le inyecta la conexión a Supabase |
| Publicación | `build.sh` + `render.yaml` | Render reconstruye la página y escribe `public/config.js` con la URL y la llave publicable |
| Base de datos | `supabase/migrations/001…003` | Tabla `rec`, catálogos, vistas, permisos, tiempo real y alerta |
| Automatización | Make (escenario de 2 módulos) | Webhook → filtro → Gmail |
| Documentación | `docs/` | Prompt maestro, guía de publicación y este documento |

---

## 3. Ruta A · Copia exacta en otras cuentas

Es la forma de obtener **la misma versión, sin diferencias**: se copia el código y se crean los servicios nuevos.

### 3.0 Lo que necesitas

- Cuentas gratuitas en **GitHub**, **Supabase**, **Render**, **Make** y un **Gmail** que reciba las alertas.
- En la computadora: **Git** y **Python 3** (solo para probar en local; Render construye por su cuenta).
- Tiempo: 45 a 60 minutos. Costo: S/ 0 con los planes gratuitos.

### 3.1 Copiar el código

1. En GitHub, abre https://github.com/desarrollarestaurante-ccc/rrhh-stragos → **Fork** (o **Use this template** si está activado), con el nombre que quieras, por ejemplo `rrhh-otro-restaurante`.
   - Alternativa por terminal:

     ```powershell
     git clone https://github.com/desarrollarestaurante-ccc/rrhh-stragos.git rrhh-copia
     ```

     Luego crea un repositorio vacío en tu cuenta y súbelo:

     ```powershell
     git remote set-url origin https://github.com/TU_USUARIO/TU_REPO.git
     ```

     ```powershell
     git push -u origin main
     ```

2. Si la copia tendrá **otra dirección web**, cambia la dirección que va en el correo de alerta. Está en `supabase/migrations/003_alerta_dotacion.sql`, en la línea `'app', 'https://rrhh-stragos.onrender.com'`. Pon la tuya (la sabrás en el paso 3.3; puedes volver aquí después y ejecutar solo la función de nuevo).

> **Importante:** si el repositorio es **público**, nunca subas `public/config.js` ni la URL del webhook de Make. `.gitignore` ya excluye `config.js`, y la URL del webhook se guarda solo dentro de la base (paso 3.5).

### 3.2 Supabase: base de datos

1. **supabase.com** → **New project**:
   - Name: `rrhh-stragos` (o el tuyo).
   - Database password: **Generate a password** y guárdala.
   - Region: **South America (São Paulo)**.
   - Plan: Free. Espera 1 a 2 minutos.
2. **SQL Editor → New query** y ejecuta, **en este orden**, el contenido completo de cada archivo. Cada uno debe terminar en «Success»:
   1. `supabase/migrations/001_base_y_catalogos.sql` → tabla `rec`, permisos de demo, tiempo real y catálogos `cat_*`.
   2. `supabase/migrations/002_vistas_semanticas.sql` → vistas en español (`empleados`, `solicitudes`, `rotacion_mensual`, `dotacion_por_sede`…).
   3. `supabase/migrations/003_alerta_dotacion.sql` → extensión `pg_net`, esquema `privado`, vista `kpi_dotacion`, función y trigger de la alerta.
3. Comprueba:
   - **Table Editor:** aparecen `rec` (vacía), los `cat_*` y las vistas.
   - **Database → Publications → supabase_realtime:** `rec` activada.
4. Copia los datos de conexión (**Connect** o **Project Settings → API Keys**):
   - **Project URL** (`https://xxxx.supabase.co`).
   - **Publishable key** (`sb_publishable_…`), o la **anon public** si el proyecto es antiguo.
   - ⚠️ Nunca la **secret** ni la **service_role**.

### 3.3 Render: publicar la web

1. **render.com** → inicia sesión con GitHub.
2. **New + → Blueprint** → elige tu repositorio. Render lee `render.yaml` y propone el sitio estático.
3. Completa las dos variables:
   - `SUPABASE_URL` = Project URL.
   - `SUPABASE_KEY` = Publishable key.
4. **Apply.** En los registros debe aparecer `Listo: public/index.html …`, `config.js generado` y **Your site is live**.
5. **Publicación automática con cada push:** en Render, **Account settings → Git Deployment Credentials** → conecta GitHub e instala la app de Render dando acceso **solo** a tu repositorio. Si el GitHub App pide elegir repositorios, marca solo el tuyo.
   - Comprobación: haz un cambio mínimo, `git push`, y en **Events** debe aparecer un despliegue con el disparador «new commit» en unos 20 segundos.
6. Si la dirección final no es `rrhh-stragos.onrender.com`, ajusta la línea `'app'` de la migración 003 (paso 3.1.2) y ejecuta de nuevo solo el bloque `create or replace function privado.revisar_dotacion() …` en el SQL Editor.

### 3.4 Primera prueba de la app

1. Abre tu dirección. Debe aparecer la pantalla de ingreso de Stragos.
2. Entra como `ccastillo` / `4444`. Arriba a la derecha debe decir **Datos compartidos** en verde.
   - La primera vez, la app «siembra» la tabla `rec` con los datos de ejemplo (unas 300 filas).
3. Prueba entre dos dispositivos: `jperez` pide vacaciones en uno; `lrobles` la ve aparecer en su bandeja en el otro sin recargar.

### 3.5 Make: la alerta por correo

**Crear el escenario** (en Make, **Create a new scenario**):

1. **Módulo 1 · Webhooks → Custom webhook.**
   - **Add** un webhook nuevo, por ejemplo «RRHH · Alerta de dotación». Copia la dirección que genera (`https://hook.us2.make.com/…`).
   - Maximum number of results: **1**.
2. **Módulo 2 · Gmail → Send an email.**
   - Conexión: **Create a connection** → inicia sesión con el Gmail que enviará las alertas y acepta los permisos.
   - **To:** el correo de gerencia.
   - **Subject:** `🚨 Alerta RRHH Stragos: dotación en {{1.cobertura}} % (meta {{1.meta}} %)`
   - **Body type:** Raw HTML. **Content:** el HTML del [anexo A](#anexo-a--cuerpo-del-correo-de-alerta).
3. **Filtro** entre los dos módulos (clic en la línea que los une):
   - Nombre: «Solo si está bajo la meta».
   - Condición: `{{1.cobertura}}` **Numeric operators: Less than** `{{1.meta}}`.
4. Programación: **Immediately** (instantáneo). Guarda y **activa** el escenario (interruptor en ON).
   - ⚠️ El plan gratuito de Make permite **2 escenarios activos**. Si ya tienes 2, pausa uno que no uses o Make rechazará la activación («Maximum number of active scenarios has been exceeded»).

**Conectar Supabase con Make.** En el SQL Editor de Supabase, una sola vez, pega tu dirección del webhook:

```sql
update privado.alerta_dotacion
   set webhook_url = 'https://hook.us2.make.com/PEGA_AQUI_TU_WEBHOOK'
 where id = 1;
```

> Esta dirección **no** va en GitHub: quien la tenga puede mandar correos a tu nombre.

**Cómo funciona la alerta** (ya viene en la migración 003):

- Después de **cada** cambio en `rec`, el trigger `rec_revisar_dotacion` (uno por instrucción, no por fila) calcula activos ÷ plazas con la vista `dotacion_por_sede`.
- Guarda el estado (`ok` o `bajo`) en `privado.alerta_dotacion` y **solo avisa cuando cruza de `ok` a `bajo`**. No repite el correo mientras siga bajo la meta. Cuando vuelve a 80 % o más, se rearma.
- Si hay 0 activos o 0 plazas (por ejemplo, mientras se restauran los datos de ejemplo), no evalúa. Así no salen alertas falsas.
- Envía a Make este JSON con `pg_net`:

```json
{
  "evento": "dotacion_bajo_meta",
  "cobertura": 67.7, "meta": 80, "activos": 21, "plazas": 31, "faltan": 4,
  "sedes": [
    {"sede": "Aviación", "activos": 9,  "plazas": 14, "cobertura": 64.3},
    {"sede": "Ucello",   "activos": 12, "plazas": 17, "cobertura": 70.6}
  ],
  "fecha_hora": "10/12/2026 20:41",
  "app": "https://rrhh-stragos.onrender.com"
}
```

(Los números por sede son ilustrativos.)

### 3.6 Probar la alerta de punta a punta

**Opción 1 · Desde la app (la de la exposición):**

1. Entra como Christopher (`ccastillo` / `4444`), con **Todas las sedes**.
2. Debajo de los KPI, tarjeta **Simulación para la exposición** → **Simular 5 ceses** → confirma.
3. El KPI «Dotación activa» pasa de **26 / 31 · 84 %** (verde) a **21 / 31 · 68 % · bajo la meta** (rojo).
4. En segundos llega el correo. En Make, el historial del escenario muestra una ejecución «Success».
5. **Deshacer la simulación** devuelve todo a 84 % y rearma la alerta.

**Opción 2 · Desde el SQL Editor (sin entrar a la app):**

```sql
-- Simula 5 ceses (marca las filas para poder revertirlas)
update public.rec set j = j || '{"est":"Cesado","pruebaSQL":true}'::jsonb
 where k in (select r.k from public.rec r join public.cat_puestos p on p.id = r.j->>'pu'
              where r.c = 'emp' and r.j->>'est' = 'Activo' and not p.es_gerencia
                and r.i not in ('E01','E02','E03','E04','E05','E06','E07','E08','E09','E10','E11','E12')
              order by r.i desc limit 5);
select * from public.kpi_dotacion;          -- debe decir «Bajo la meta»
select estado from privado.alerta_dotacion;  -- debe decir «bajo»
```

```sql
-- Revierte la prueba
update public.rec set j = (j - 'pruebaSQL') || '{"est":"Activo"}'::jsonb
 where c = 'emp' and j ? 'pruebaSQL';
select * from public.kpi_dotacion;          -- vuelve a «En meta»
```

**Para revisar si Supabase llegó a Make:**

```sql
select id, status_code, content::text, created
  from net._http_response order by created desc limit 5;
```

| Respuesta | Significa |
|---|---|
| 200 «Accepted» | Make recibió el aviso |
| 410 «There is no scenario listening for this webhook» | El escenario está apagado o el webhook no está en un escenario activo |
| Sin filas nuevas | No se cruzó la meta (o ya estaba en `bajo`): revisa `privado.alerta_dotacion` |

### 3.7 Versión de respaldo como artefacto de Claude

```powershell
python scripts/build.py --artifact
```

Genera `dist/RRHH_Stragos_artifact.html`. Pídele a Claude que lo publique como artefacto. En esa versión los datos se comparten con la base del artefacto (`window.claude.use('db')`) en lugar de Supabase, y el Excel se descarga con la capacidad de descargas de Claude. No incluye la alerta de Make.

---

## 4. Ruta B · Construirla desde cero con Claude

Sirve para hacer una versión para otro restaurante. El resultado será parecido, no idéntico: para una copia exacta usa la Ruta A.

**Orden en que se construyó esta versión (cada paso fue una conversación con Claude):**

| # | Pedido | Resultado |
|---|---|---|
| 1 | Pegar el **Prompt maestro** (`docs/Prompt_Maestro_RRHH_Stragos.md`, Parte B) con la evaluación del prototipo | App de 21 módulos en un solo HTML, publicada como artefacto |
| 2 | Kanban de candidatos con arrastrar y soltar | Tablero por etapa en Reclutamiento |
| 3 | KPI del panel que llevan a su módulo al hacer clic | Cada indicador con flecha «→» y enlace |
| 4 | Encabezados de tabla fijos al bajar | `position: sticky` en las tablas largas |
| 5 | Rotación calculada sobre la **dotación promedio** del mes | Tabla de rotación con personas al inicio, al cierre y promedio |
| 6 | Publicarla en la web con datos compartidos | Repositorio con `src/`, Supabase con vistas en español, Render |
| 7 | Conectar GitHub con Render | Publicación automática en cada push |
| 8 | Alerta automática cuando un KPI cae bajo la meta | Meta de cobertura 80 %, botón de simulación, trigger en Supabase, Make y correo |
| 9 | Cambio de turno solo entre operativos, aprobado por el Administrador | Lista filtrada, validación al enviar y flujo de un paso |
| 10 | Textos del dashboard que se salen de los cuadros | Los KPI bajan de línea dentro de su tarjeta |

**Pedidos listos para copiar** (después del prompt maestro, en el mismo orden):

1. «En Reclutamiento, convierte la vista de candidatos en un kanban por etapa con arrastrar y soltar; al soltar en Desestimado, pide el motivo.»
2. «Haz que cada KPI del panel sea clicable y lleve a su módulo, con una flecha → junto al título.»
3. «Deja fijos los encabezados de todas las tablas largas al hacer scroll.»
4. «Calcula la rotación mensual sobre la dotación promedio: (personas al inicio + personas al cierre) ÷ 2. Meta 6,25 % al mes. Muestra la tabla con inicio, cierre, promedio, bajas y rotación.»
5. «Publica la app en la web: divide el HTML en `src/`, crea un script que la arme, usa Supabase como base compartida (una tabla `rec` con un registro JSON por fila y vistas en español), publícala en Render como sitio estático y sube el código a GitHub. La llave de Supabase entra por variables de entorno, nunca en el repositorio.»
6. «Agrega una meta de cobertura de plazas de 80 % al KPI Dotación activa (rojo si está bajo la meta) y un botón para gerencia que simule 5 ceses y los deshaga. Crea en Supabase un trigger que, cuando la cobertura cruce bajo la meta, llame a un webhook de Make, y en Make un escenario que envíe un correo con el detalle por sede. La URL del webhook no va en el repositorio.»
7. «El cambio de turno solo puede pedirse con otro operativo activo de la misma sede, y solo lo aprueba el Administrador.»
8. «Ajusta los KPI del dashboard para que ningún texto se salga de su tarjeta a 1280 px ni a 1500 px.»

**Para otro restaurante, cambia en el prompt maestro:** nombre y sedes, puestos con sueldos y plazas, usuarios y PIN, turnos y régimen laboral, motivos de baja y metas (rotación, cobertura, días para cubrir vacantes).

---

## 5. Cómo está hecho el código

### 5.1 Construcción

```
src/01_head.html  ─┐
src/02_core.js    ─┤
src/03_views_a.js ─┼─▶ scripts/build.py ─┬─▶ public/index.html          (web, con Supabase: scripts/web.py)
src/04_views_b.js ─┤                     └─▶ dist/RRHH_Stragos_artifact.html  (--artifact)
src/05_events.js  ─┘   + inserta el prompt maestro en «Hoja de ruta» (marcador __PROMPT__)
```

`scripts/web.py` hace tres cambios sobre el HTML del artefacto, cada uno con una verificación (`assert`) para que falle si el texto original cambió:

1. Carga `supabase-js` y `config.js` antes del script principal.
2. Reemplaza `conectar()` por la versión de Supabase: lee toda la tabla en páginas de 1000, siembra si está vacía, escucha cambios en tiempo real y expone `DB.bulk` (upsert de varios registros en una sola instrucción) y `DB.limpiar` (restaurar datos de ejemplo).
3. Cambia la descarga de Excel por una descarga normal del navegador.

### 5.2 Almacén de datos (02_core.js)

- **`SEED`**: datos de ejemplo generados **relativos a hoy** (`HOY`, `D(n)` = hoy ± n días). Así las alertas (contratos por vencer, carnés, periodo de prueba) siempre tienen sentido, sin importar el día de la demo.
- **`OV`** (overrides): cada cambio del usuario se guarda como `colección__id → registro`. Un registro con `_del: true` borra uno de la semilla.
- **`rebuild()`**: arma el estado `S` = semilla + cambios, y recalcula índices (`EMP`, `LEG`) y marcas del huellero.
- **`put(col, rec, why)`**: guarda un registro (local + base), deja un registro de auditoría y repinta.
- **`putMany(col, recs, why)`** (05_events.js): guarda varios de una vez con `DB.bulk` → una sola instrucción en Supabase. La simulación de 5 ceses lo usa para que el trigger vea el resultado final.
- **Tabla `rec`** en Supabase: `k` (clave `emp__E05`), `c` (colección), `i` (id), `j` (registro JSONB), `t` (milisegundos). Colecciones: `emp`, `sol`, `cand`, `capn`, `bol`, `ruta`, `pz`, `tc`, `pub`, `mk`, `legal`, `log`.
- Indicador de conexión arriba a la derecha: **Datos compartidos**, **Conectando…** o **Solo este navegador**.

### 5.3 Permisos

- `VIEWS` (03_views_a.js): cada módulo con su grupo y los roles que lo ven.
- `USERS` (02_core.js): usuario, PIN, empleado y rol.
- `verFile(e)`: el GG ve todo; nadie más ve el file del GG; AA, ADM y GO ven el resto; cada uno ve el suyo.
- `puede(s)`: decide si el usuario actual puede aprobar el paso pendiente de una solicitud. **Nadie aprueba lo propio.**
- `esOper(e)`: operativo = cualquier puesto que no sea GG, GO, ADM, AA ni Encargado de sede.

### 5.4 Motor de aprobaciones

`FL` (02_core.js) define los pasos de cada tipo de solicitud y qué roles aprueban cada uno. Toda solicitud guarda su historial (quién, cuándo, qué hizo, comentario).

| Tipo | Pasos (roles) |
|---|---|
| Vacaciones | Acuerdo firmado (AA, ADM) → Aprobación de gerencia (GO, GG) → Pago por adelantado (ADM) |
| Vacaciones del GG | Decisión de la Junta, registrada por el GO con acta |
| Cambio de turno | Aprobación del Administrador (**solo ADM**) |
| Justificación de marca | Revisión del Administrador (ADM, GO) |
| Descanso médico | Validación de origen y CITT (ADM, GO, GG) |
| Planilla | Preparar y enviar a gerencia (ADM) → Aprobación de gerencia, con opción de devolver (GO, GG) → Envío al contador y retorno (ADM) → Pago (GO, GG) |
| Cese | Aprobación de gerencia (GO, GG) → Documentos y entrega de activos (AA, ADM) → Liquidación del contador (ADM) → Pago y cierre (GO, GG) |
| Memo | Descargo del trabajador, 48 h → Decisión de gerencia (GO, GG) |
| Vacante | Aprobación de gerencia |

Para agregar un tipo nuevo: agrégalo a `FL`, a `solTxt()` (texto de la bandeja) y crea su formulario en `05_events.js` usando `nuevaSol(tipo, emp, datos)`.

### 5.5 Diseño

- Tema claro y oscuro automático, con botón para cambiarlo. Barra lateral berenjena; coral para lo urgente (`--bad`), verde para lo que está en regla (`--ok`), ámbar para advertencias.
- Space Grotesk para títulos y cifras; Inter para texto. Cifras tabulares.
- KPI: `.kpis` es una grilla `auto-fit, minmax(158px, 1fr)`. Cada `.kpi` lleva `min-width: 0` y los textos pueden bajar de línea. La clase `.d.up` pinta la nota en rojo y `.d.dn` en verde.
- Responsive: a 700 px la barra se vuelve menú; en celular las tablas se apilan (`'stack'`); controles de 44 px.

---

## 6. Reglas de negocio e indicadores

### 6.1 Indicadores del panel

| KPI | Cálculo | Meta / lectura |
|---|---|---|
| **Dotación activa** | Personas con estado Activo ÷ plazas aprobadas (catálogo de puestos) | Meta **80 %**. Rojo si está bajo la meta. Hoy 26 / 31 = 84 % |
| **Bajas del mes anterior** | Ceses del mes ÷ dotación promedio del mes × 100 | Meta **6,25 % al mes** (2 bajas sobre unas 32 personas) |
| **Ausentismo, 14 días** | (Faltas + días de descanso médico) ÷ días programados, últimos 14 días | Comparado con los 14 días previos |
| **Tardanza en el periodo** | Minutos de tardanza desde el corte anterior, y cuántas personas | Tolerancia 0 |
| **Costo laboral del mes** | Remuneración bruta + EsSalud (9 %, piso sobre la RMV), por persona | No incluye CTS, gratificación ni sueldos de gerencia (salvo para el GG) |
| **Pendientes por aprobar** | Solicitudes en curso que le tocan al rol que entró | — |

**Dotación promedio** = (personas al inicio del mes + personas al cierre) ÷ 2.

### 6.2 Reclutamiento

| Indicador | Cálculo |
|---|---|
| Vacantes abiertas | Requerimientos aprobados aún sin cubrir |
| Días promedio abiertas | Promedio de días desde el requerimiento hasta hoy, de las vacantes abiertas. Meta 15 días |
| Costo reclutadora | S/ 850 + IGV por puesto cubierto por la reclutadora |
| Rotación temprana | Bajas con menos de 90 días de permanencia, últimos 6 meses |
| Garantía | 30 días desde cada ingreso, hasta 3 cambios por vacante |

**Ingreso y adaptación:** cada documento tiene plazo (día de ingreso; carné de sanidad +7 días; examen médico +30; inducción +5; evaluación del periodo de prueba a los 3 meses). Estados: Vigente, Vence dd/mm (≤ 30 días), Vencido, Falta, **Atrasado** (falta y ya pasó el plazo). Desde el día 80 la evaluación pasa a «Por decidir».

### 6.3 Planilla, vacaciones y otras reglas

- Días laborados = 30 − vacaciones − descanso médico − suspensión. Sueldo = básico ÷ 30 × días.
- Falta = básico ÷ 30. Tardanza = básico ÷ 30 ÷ 8 ÷ 60 por minuto. Feriado trabajado = básico ÷ 30 × 2.
- 1.ª quincena = básico ÷ 2 − aporte. 2.ª quincena = neto − 1.ª quincena − adelantos. Corte el día 25.
- AFP 11,372 %, ONP 13 %, EsSalud 9 %, asignación familiar 10 % de la RMV (S/ 1 230 → S/ 123), mínimo nocturno RMV + 35 %.
- Descanso médico: la empresa paga hasta 20 días por año; desde el 21 subsidia EsSalud.
- Vacaciones: 30 días al año; **Gozadas**, **Adelanto** (2,5 días por mes trabajado) o **Venta** (hasta 15 al año, sin fecha de inicio, con acuerdo escrito).
- Justificación de marcas: 3 días de plazo.
- Capacitación: aprueba con 14 / 20.
- CTS mensual = (básico + asignación + 1/6 de gratificación) ÷ 12. Gratificación = (básico + asignación) ÷ 6 por mes + 9 %.

---

## 7. Aprendizajes

### 7.1 Producto y experiencia

- **El título del panel debe ser el hallazgo**, calculado con los datos («La rotación sigue sobre la meta…»), no el nombre de la pantalla.
- **Los datos de ejemplo se generan relativos a hoy.** Si se fijan fechas, a la semana las alertas ya no tienen sentido en la demo.
- **Un KPI sin meta no se lee.** Cada indicador lleva su meta y el color indica si se cumple: rojo malo, verde bueno.
- **Rotación sobre dotación promedio**, no sobre la dotación al cierre: si no, un mes con muchos ingresos esconde las bajas.
- **Las reglas de quién puede hacer qué se validan dos veces:** en la lista que se muestra y al enviar. Ejemplo: el cambio de turno filtra los compañeros y además rechaza el envío si no es un operativo activo de la misma sede.
- **Los nombres importan en la exposición.** «Días promedio abiertas» mide la antigüedad de las vacantes de hoy, no el tiempo de cobertura; «Pago por adelantado» confunde en una venta de vacaciones; «Vigente» suena raro en documentos que no vencen. Conviene revisarlos con quien expone.
- **Para mostrar una automatización hace falta un botón de demo** que provoque el evento y otro que lo deshaga. Sin eso, la demo depende de cargar datos a mano frente al público.

### 7.2 Diseño

- En una grilla CSS, un texto con `white-space: nowrap` empuja su tarjeta y se sale del borde. Solución: `min-width: 0` en la tarjeta y permitir que el texto baje de línea (`white-space: normal; overflow-wrap: anywhere`).
- Probar siempre a 1280 y 1500 px, y en celular. Un control por código (comparar el borde derecho de cada hijo con el de su tarjeta) detecta desbordes que la vista no muestra a simple vista.
- Encabezados fijos en tablas largas y KPI clicables ahorran mucha navegación.

### 7.3 Datos y Supabase

- **Una tabla genérica (`rec`) con un JSON por registro** permitió pasar del artefacto a la web sin reescribir la app. Las **vistas en español** dan nombres de columna legibles para SQL y para el Directorio.
- **Activar el tiempo real** (`supabase_realtime`) para que lo que pide un trabajador aparezca en la bandeja de otro sin recargar.
- **Solo la llave publicable** en la página. Las políticas RLS de la demo están abiertas: solo datos ficticios.
- El proyecto gratuito **se pausa tras 7 días sin uso**: ábrelo unos días antes de exponer; si dice *Paused*, **Restore**.
- **Triggers por instrucción, no por fila,** y **guardados en una sola instrucción** (`DB.bulk`): el aviso sale una vez y con los números finales.
- **Avisar solo al cruzar la meta** (guardar el estado anterior). Si se avisa en cada cambio, llegan decenas de correos.
- **Ignorar estados vacíos:** al restaurar los datos, la tabla queda vacía un instante; sin esa protección, la cobertura «cae» a 0 % y sale una alerta falsa.
- `pg_net` es asíncrono: el trigger no espera a Make. Las respuestas quedan en `net._http_response` y sirven para diagnosticar.
- **Secretos fuera del repositorio público:** la URL del webhook vive en `privado.alerta_dotacion`, un esquema sin acceso para `anon` ni `authenticated`.

### 7.4 GitHub y Render

- **Separar fuente y construcción:** `src/` en partes y un script que arma la página. Render reconstruye en cada despliegue, así que no hace falta subir `public/index.html` a mano (igual se sube, como respaldo).
- `config.js` se genera en Render con variables de entorno y está en `.gitignore`.
- `.gitattributes` con `*.sh text eol=lf`: si `build.sh` se guarda con saltos de línea de Windows, el despliegue en Render falla.
- Para la publicación automática, Render necesita permiso sobre el repositorio (**Git Deployment Credentials** y la app de Render en GitHub con acceso a ese repositorio). Sin eso, solo funciona el despliegue manual.
- Los sitios estáticos de Render **no se duermen**: la página abre al instante.

### 7.5 Make

- El plan gratuito permite **2 escenarios activos**. Antes de exponer, revisa cuáles están encendidos.
- El webhook responde **410** si no hay un escenario activo escuchando: es la primera pista cuando no llega nada.
- Poner el **filtro** en Make aunque Supabase ya decida: protege contra envíos de prueba o datos raros.
- En el cuerpo del correo, los elementos de una lista se llaman con índice desde 1: `{{1.sedes[1].sede}}`.

### 7.6 WhatsApp (lo que no funcionó y por qué)

- **CallMeBot** (gratuito) estaba lleno («the bot is currently full»): no da número de activación.
- **API oficial de Meta (WhatsApp Cloud API):**
  - Una app nueva sin portafolio de negocio quedó trabada en «This step needs two-factor authentication» aunque la verificación en dos pasos estaba activa.
  - Usar el número de prueba de otra app falló porque su cuenta de WhatsApp Business no estaba entre las que administra el usuario: «Viewer cannot access the provided Paid Message Account» y luego «Object … does not exist / missing permissions».
  - **Para que funcione:** el número de prueba debe pertenecer a una cuenta de WhatsApp Business **que tú administres**, el destinatario debe estar verificado en esa app, el token debe incluir esa cuenta, y fuera de la ventana de 24 h solo se pueden enviar **plantillas aprobadas** (por ejemplo `hello_world`).
- **Decisión:** para la demo, correo por Gmail (funciona en minutos). WhatsApp queda como siguiente paso: en Make basta cambiar el módulo de Gmail por **WhatsApp Business Cloud → Send a Message** cuando Meta habilite el número.

### 7.7 Trabajo con Claude

- Pedir cambios **pequeños y verificables** (una regla, un módulo) y revisar cada uno en la app antes del siguiente.
- Pedir que **verifique antes de sugerir** cuando hay pantallas de terceros (Meta, Render): varias veces la respuesta correcta dependía de lo que mostraba la cuenta del usuario, no de la documentación general.
- Las contraseñas, tokens y permisos de OAuth los pone siempre la persona dueña de la cuenta, no Claude.
- Guardar los IDs útiles (proyecto, servicio, escenario) en la guía: ahorran tiempo en cada cambio.

---

## 8. Cómo hacer cambios después

1. Edita `src/` (o pídeselo a Claude).
2. Arma y revisa en local:

   ```powershell
   python scripts/build.py
   ```

   ```powershell
   python -m http.server 8765 --directory public
   ```

   Abre `http://localhost:8765`. Sin `config.js` funciona en modo «Solo este navegador».
3. Sube:

   ```powershell
   git add .
   ```

   ```powershell
   git commit -m "Describe el cambio"
   ```

   ```powershell
   git push
   ```

4. Render publica en 20 a 60 segundos. En el navegador, **Ctrl + F5** para ver la versión nueva.

**Cambios en la base:** crea un archivo nuevo, por ejemplo `supabase/migrations/004_algo.sql`, y ejecútalo en el SQL Editor. No edites migraciones ya aplicadas.

**Volver a los datos de ejemplo:** gerencia → **Configuración → Restaurar datos de ejemplo** (borra y vuelve a sembrar para todos).

---

## 9. Lista de control final

- [ ] La web abre y muestra **Datos compartidos**.
- [ ] Un operativo pide vacaciones y la solicitud recorre AA → gerencia → ADM.
- [ ] Un operativo solo puede pedir cambio de turno con otro operativo de su sede, y solo el ADM lo aprueba.
- [ ] La planilla oculta los sueldos de gerencia a todos menos al GG.
- [ ] Registrar un cese exige motivo y el motivo aparece en el panel.
- [ ] **Simular 5 ceses** pone el KPI en rojo y llega el correo; **Deshacer la simulación** vuelve a 84 %.
- [ ] El escenario de Make está activo y su historial muestra «Success».
- [ ] Ningún texto se sale de su tarjeta a 1280 px, 700 px y 400 px, en tema claro y oscuro.
- [ ] Un `git push` se publica solo en Render.
- [ ] Supabase abierto en los últimos días (no pausado).
- [ ] Ningún dato real, token ni URL de webhook en el repositorio.

---

## 10. Pendientes y siguiente fase

- **WhatsApp** en vez de (o además de) correo, cuando Meta habilite un número de una cuenta que administres.
- Ingreso con **Supabase Auth** en lugar de PIN, y **políticas RLS por rol** en la base (hoy los permisos se aplican en pantalla).
- Tablas separadas por tema y archivos (CV, descansos médicos) en **Supabase Storage** con acceso restringido, cumpliendo la Ley 29733.
- Indicador de **tiempo de cobertura** (días del requerimiento al ingreso) junto a «Días promedio abiertas».
- Validar con el abogado y el contador los puntos de la **Hoja de ruta** (bono nocturno, base de aportes, tabla AFP vigente).

---

## Anexo A · Cuerpo del correo de alerta

Pegar en **Gmail → Send an email → Content** (Body type: Raw HTML):

```html
<div style="font-family:Arial,sans-serif;font-size:15px;color:#1f2328;max-width:560px"><h2 style="color:#b42318;margin:0 0 8px">La cobertura de dotación cayó bajo la meta</h2><p style="margin:0 0 14px">Cobertura actual: <b style="color:#b42318">{{1.cobertura}} %</b> · meta {{1.meta}} %<br>Personas activas: <b>{{1.activos}}</b> de <b>{{1.plazas}}</b> plazas aprobadas.<br>Faltan <b>{{1.faltan}}</b> personas para volver a la meta.</p><table style="border-collapse:collapse;margin:0 0 14px"><tr style="background:#f3f4f6"><th style="text-align:left;padding:6px 12px">Sede</th><th style="text-align:right;padding:6px 12px">Activos</th><th style="text-align:right;padding:6px 12px">Plazas</th><th style="text-align:right;padding:6px 12px">Cobertura</th></tr><tr><td style="padding:6px 12px">{{1.sedes[1].sede}}</td><td style="text-align:right;padding:6px 12px">{{1.sedes[1].activos}}</td><td style="text-align:right;padding:6px 12px">{{1.sedes[1].plazas}}</td><td style="text-align:right;padding:6px 12px">{{1.sedes[1].cobertura}} %</td></tr><tr><td style="padding:6px 12px">{{1.sedes[2].sede}}</td><td style="text-align:right;padding:6px 12px">{{1.sedes[2].activos}}</td><td style="text-align:right;padding:6px 12px">{{1.sedes[2].plazas}}</td><td style="text-align:right;padding:6px 12px">{{1.sedes[2].cobertura}} %</td></tr></table><p style="margin:0 0 14px">Revisa ceses y vacantes en la app: <a href="{{1.app}}">{{1.app}}</a></p><p style="color:#6b7280;font-size:12px;margin:0">Aviso automático · Supabase detectó el cambio y Make envió este correo · {{1.fecha_hora}} (hora de Lima)</p></div>
```

En el editor de Make, `{{1.cobertura}}` y los demás se insertan como variables del módulo 1 (Webhooks). Para que Make conozca la estructura, ejecuta el escenario una vez con **Run once** y dispara una prueba (paso 3.6); así aparecen los campos para elegirlos.

## Anexo B · Datos de la instancia original

| Pieza | Identificador |
|---|---|
| Web | https://rrhh-stragos.onrender.com |
| Repositorio | https://github.com/desarrollarestaurante-ccc/rrhh-stragos |
| Supabase | proyecto `syasgwzyegfgjyzxnung` (São Paulo) |
| Render | servicio `srv-dcd1504ipgvc739qrcgg` (sitio estático) |
| Make | zona us2, escenario 7398203 «RRHH Stragos · Alerta de dotación bajo la meta» |
| Artefacto de respaldo | https://claude.ai/artifact/LdDZGHV7RTv4hHa91RgJ3Q |
