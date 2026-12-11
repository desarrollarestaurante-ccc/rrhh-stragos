# Guía para publicar RRHH Stragos con Supabase, Render y GitHub

## Para la exposición: links finales

| Qué | Link |
|---|---|
| **App web (la que se presenta)** | https://rrhh-stragos.onrender.com |
| Artefacto en Claude (versión de respaldo) | https://claude.ai/artifact/LdDZGHV7RTv4hHa91RgJ3Q |
| Código en GitHub | https://github.com/desarrollarestaurante-ccc/rrhh-stragos |
| Base de datos en Supabase | https://supabase.com/dashboard/project/syasgwzyegfgjyzxnung |
| Vista del KPI en Supabase | Table Editor → vista `kpi_dotacion` |
| Sitio en Render | https://dashboard.render.com/static/srv-dcd1504ipgvc739qrcgg |
| Escenario de Make (alerta de dotación) | https://us2.make.com/3032103/scenarios/7398203/edit |

**Usuarios de prueba (PIN ficticios):** Christopher Castillo, Gerente Operacional, PIN 4444 · Juan Diego, Gerente General, PIN 5555 · Sedes, Administrador, PIN 3333 · Lindsay Robles, Asistente Administrativa, PIN 2222 · José Miguel Pérez, Operativo, PIN 1111.

### Demo de la alerta: 5 ceses → KPI en rojo → correo de alerta

La automatización une las cuatro herramientas:

```
App (Render) ──guarda──▶ Supabase ──si la cobertura cruza bajo 80 %──▶ Make ──▶ Gmail (desarrollarestaurante@gmail.com)
```

- **KPI:** «Dotación activa» del dashboard = personas activas ÷ plazas aprobadas. **Meta: 80 %.** Hoy: 26 de 31 (84 %), en verde.
- **Disparador:** cada vez que cambia la tabla `rec`, Supabase recalcula la cobertura (`privado.revisar_dotacion`). Solo avisa cuando **cruza** la meta hacia abajo: no repite el mensaje mientras siga bajo la meta.
- **Make:** recibe el aviso por webhook, filtra «cobertura < meta» y envía un correo con la cobertura, cuántas personas faltan y el detalle por sede.
- **Siguiente paso: WhatsApp.** El mismo escenario puede enviar por WhatsApp (API oficial de Meta) al 940164366: solo falta que Meta habilite el número de prueba de la app, que quedó bloqueado por la verificación en dos pasos.

**Guion (2 minutos):**

1. **Antes de exponer:** abre Gmail (desarrollarestaurante@gmail.com) en otra pestaña. Si la app ya tiene ceses simulados, pulsa **Deshacer la simulación**.
2. Ingresa como **Christopher (PIN 4444)**. Muestra el KPI «Dotación activa 26 / 31 · 84 % · meta 80 %» en verde.
3. Pulsa **Simular 5 ceses** (tarjeta «Simulación para la exposición», debajo de los KPI) y confirma.
4. El KPI cambia a **21 / 31 · 68 % · bajo la meta**, en rojo. En unos segundos llega el correo «🚨 Alerta RRHH Stragos: dotación en 67.7 %»: muéstralo.
5. Opcional: abre Supabase → vista `kpi_dotacion` («Bajo la meta») y el historial de ejecuciones del escenario en Make.
6. Al terminar, pulsa **Deshacer la simulación**. La cobertura vuelve a 84 % y la alerta queda lista para la próxima demo.

**Si el correo no llega:** revisa que el escenario esté activo en Make (interruptor en ON) y mira su historial. El plan gratuito de Make permite 2 escenarios activos: para activar este se pausó «New scenario».

## Lo que ya está publicado

| Pieza | Dónde |
|---|---|
| Web pública | https://rrhh-stragos.onrender.com |
| Código (GitHub, público) | https://github.com/desarrollarestaurante-ccc/rrhh-stragos |
| Base de datos (Supabase) | Proyecto `rrhh-stragos`, región São Paulo |
| Sitio estático (Render) | Servicio `rrhh-stragos` |

**Capa semántica en Supabase.** La app guarda cada registro en la tabla `rec`, y la base lo expone con vistas en español que puedes abrir en el Table Editor o consultar con SQL:

| Vista | Qué muestra |
|---|---|
| `empleados` | Trabajadores con puesto, área, sede, contrato, turno, estado y datos de cese |
| `ceses` | Salidas con motivo, tipo, permanencia y si fue rotación temprana (< 90 días) |
| `rotacion_mensual`, `rotacion_mensual_por_sede` | Bajas, dotación promedio y rotación % frente a la meta de 6,25 % |
| `dotacion_por_sede` | Plazas, activos y vacantes por sede y puesto |
| `kpi_dotacion` | Cobertura de plazas frente a la meta de 80 % («En meta» o «Bajo la meta») |
| `solicitudes` | Todas las solicitudes con su paso pendiente, último movimiento e historial |
| `candidatos` | Candidatos por vacante, etapa, canal y motivo de desestimación |
| `capacitaciones` | Notas por trabajador y curso, aprobado con 14 |
| `boletas`, `cambios_turno`, `marcas_importadas` | Constancias de lectura, turnos modificados y marcas cargadas por CSV |
| `puestos`, `parametros_legales`, `hoja_de_ruta`, `auditoria` | Configuración, pendientes del proyecto y quién hizo qué |

Los catálogos de referencia son tablas `cat_sedes`, `cat_puestos`, `cat_cursos` y `cat_tipos_solicitud`. Todo está en `supabase/migrations/`.

Ejemplo en el SQL Editor:

```sql
select mes, dotacion_promedio, bajas, rotacion_pct, lectura from rotacion_mensual;
```

**Publicación automática:** GitHub está conectado a Render (Account settings → Git Deployment Credentials, con acceso solo a `rrhh-stragos`), así que cada `git push` a `main` se publica solo. Si alguna vez no ocurre: servicio → **Manual Deploy → Deploy latest commit**.

Lo que sigue es el paso a paso para montarlo desde cero, por ejemplo en otra cuenta.

---
Al terminar tendrás la app en una dirección pública, por ejemplo `https://rrhh-stragos.onrender.com`. Todos los que la abran verán los mismos datos, y lo que registre uno le aparecerá a los demás al instante.

**Tiempo estimado:** 30 a 40 minutos. **Costo:** S/ 0, con los planes gratuitos de las tres herramientas.

---

## 0. Cómo encajan las tres herramientas

```
GitHub  ──(código)──▶  Render  ──(página web)──▶  Navegador de cada usuario
                                                        │
                                                        ▼
                                            Supabase (base de datos compartida)
```

| Herramienta | Qué hace en este proyecto |
|---|---|
| **GitHub** | Guarda el código de la app. Cada vez que subes un cambio, Render lo publica solo. |
| **Render** | Publica la app como **sitio estático**: entrega el `index.html` a quien abra el enlace. |
| **Supabase** | Base de datos PostgreSQL en la nube. Guarda solicitudes, ingresos, ceses, marcas, etc., y avisa en tiempo real a los otros navegadores. |

La app sigue siendo **una sola página**. Lo único nuevo es que, en vez de guardar en la base de Claude, guarda en una tabla de Supabase llamada `rec`.

## Archivos de la carpeta `web_rrhh_stragos`

| Archivo | Para qué sirve |
|---|---|
| `public/index.html` | La app, ya preparada para Supabase. |
| `supabase/migrations/` | Crean la tabla, los catálogos, las vistas, los permisos y el tiempo real. Se ejecutan una sola vez, en orden. |
| `build.sh` | Render lo ejecuta al publicar. Escribe `public/config.js` con la dirección y la llave de Supabase. |
| `render.yaml` | Le dice a Render cómo publicar el sitio («Blueprint»). |
| `.gitignore` | Evita que `config.js` se suba a GitHub. |
| `README.md` | Descripción corta del repositorio. |

---

## 1. Supabase: crear la base de datos

1. Entra a **supabase.com** → **Start your project** → inicia sesión con tu cuenta de GitHub. Así las tres herramientas quedan con la misma cuenta.
2. **New project**:
   - **Name:** `rrhh-stragos`
   - **Database password:** usa el botón **Generate a password** y guárdala en un lugar seguro. La app no la necesita, pero Supabase te la puede pedir después.
   - **Region:** `South America (São Paulo)`, la más cercana a Lima.
   - **Plan:** Free.
   - Pulsa **Create new project** y espera 1 a 2 minutos a que termine de prepararse.
3. Crea la tabla:
   - En el menú izquierdo abre **SQL Editor** → **New query**.
   - Abre `supabase/migrations/001_base_y_catalogos.sql`, copia **todo** su contenido, pégalo y pulsa **Run**.
   - Repite con `002_vistas_semanticas.sql`. En ambos debe aparecer «Success».
4. Comprueba que quedó bien:
   - **Table Editor** → aparecen la tabla `rec` (vacía), los catálogos `cat_*` y las vistas. La primera vez que alguien abra la web, la app carga ahí sus datos de ejemplo.
   - **Database → Publications** → `supabase_realtime` → la tabla `rec` está activada.
5. Copia los dos datos de conexión. Pulsa el botón **Connect** de la barra superior o ve a **Project Settings → API Keys**:
   - **Project URL:** algo como `https://abcdxyz.supabase.co`.
   - **Publishable key:** empieza con `sb_publishable_…`. Si tu proyecto solo muestra las llaves antiguas, usa la **anon public** (empieza con `eyJ…`); funciona igual.
   - ⚠️ **Nunca** uses la **secret key** ni la **service_role**: esas saltan todos los permisos y no deben ir en una página web.

Guarda la URL y la llave publicable: las pegarás en Render en el paso 3.

---

## 2. GitHub: subir el código

### Opción A, desde el navegador (sin instalar nada)

1. Entra a **github.com** → botón **+** (arriba a la derecha) → **New repository**.
2. **Repository name:** `rrhh-stragos`. Elige **Public** o **Private**: Render funciona con los dos. **No** marques «Add a README», porque ya tienes uno.
3. **Create repository**.
4. En la página del repositorio vacío, pulsa **uploading an existing file**.
5. Abre la carpeta `web_rrhh_stragos` en el Explorador de Windows, selecciona **todo su contenido** (las carpetas `public` y `supabase` y los archivos sueltos) y arrástralo a la página. GitHub respeta las carpetas.
6. Abajo, en **Commit changes**, escribe «Primera versión» y pulsa **Commit changes**.
7. Comprueba que en el repositorio aparecen `src/`, `scripts/`, `public/index.html`, `supabase/migrations/`, `build.sh`, `render.yaml` y `README.md`.

### Opción B, con Git desde la terminal

Abre PowerShell en la carpeta `web_rrhh_stragos` y ejecuta, uno por uno:

```powershell
git init
```

```powershell
git add .
```

```powershell
git commit -m "Primera versión"
```

```powershell
git branch -M main
```

```powershell
git remote add origin https://github.com/TU_USUARIO/rrhh-stragos.git
```

```powershell
git push -u origin main
```

Cambia `TU_USUARIO` por tu usuario de GitHub.

---

## 3. Render: publicar el sitio

### Opción A, con el Blueprint (recomendada: lee `render.yaml`)

1. Entra a **render.com** → **Get Started** → inicia sesión con **GitHub** y autoriza el acceso al repositorio `rrhh-stragos`. Puedes darle acceso solo a ese repositorio.
2. En el panel: **New +** → **Blueprint**.
3. Elige el repositorio `rrhh-stragos`. Render detecta `render.yaml` y muestra el servicio **rrhh-stragos** de tipo *Static Site*.
4. Te pide dos valores:
   - `SUPABASE_URL` → pega la **Project URL** del paso 1.
   - `SUPABASE_KEY` → pega la **Publishable key** del paso 1.
5. Pulsa **Apply**. Render clona el repositorio, ejecuta `bash build.sh` y publica la carpeta `public`. Tarda 1 a 2 minutos.
6. En el registro (**Logs**) debe aparecer `config.js generado` y luego **Your site is live 🎉**.
7. Abre el servicio: arriba verás tu dirección, por ejemplo `https://rrhh-stragos.onrender.com`.

### Opción B, manual (si prefieres no usar el Blueprint)

1. **New +** → **Static Site** → elige el repositorio `rrhh-stragos`.
2. Completa:
   - **Name:** `rrhh-stragos`
   - **Branch:** `main`
   - **Build Command:** `bash build.sh`
   - **Publish Directory:** `public`
3. En **Environment Variables** agrega `SUPABASE_URL` y `SUPABASE_KEY` con los valores del paso 1.
4. **Create Static Site**.

> Los sitios estáticos de Render **no se duermen**: la página abre al instante aunque nadie la haya usado en días.

---

## 4. Probar que todo funciona

1. Abre tu dirección de Render. Debe aparecer la pantalla de ingreso de Stragos.
2. Entra con un usuario de prueba, por ejemplo Christopher (`ccastillo`, PIN `4444`).
3. Arriba a la derecha, la etiqueta debe decir **Datos compartidos** en verde. Si dice **Solo este navegador**, revisa la sección 6.
4. **Prueba con dos personas:**
   - En tu computadora entra como José Miguel (`jperez`, PIN `1111`) y solicita vacaciones.
   - En el celular, o en una ventana de incógnito, entra como Lindsay (`lrobles`, PIN `2222`): la solicitud aparece en su bandeja sin recargar la página.
5. En Supabase, **Table Editor → rec**: verás una fila por cada cambio (`sol__…`, `log__…`).
6. Prueba **Descargar Excel** en Planilla: ahora baja un `.xlsx` normal con el navegador.

---

## 5. Cómo actualizar la app después

Cuando cambies algo en la app (por ejemplo, con Claude):

1. Edita los archivos de `src/` y genera la página para revisarla:

   ```powershell
   python scripts/build.py
   ```

2. Sube los cambios a GitHub con `git add .`, `git commit -m "Cambio X"` y `git push`.
3. Render vuelve a construir la página desde `src/` y la publica en 1 a 2 minutos.

**Para volver a los datos de ejemplo:** entra como gerencia → **Configuración → Restaurar datos de ejemplo**. Esto borra las filas de Supabase para todos los usuarios.

---

## 6. Si algo no funciona

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| El despliegue falla con «Falta la variable SUPABASE_URL» | No se cargaron las variables en Render | Render → servicio → **Environment** → agrégalas → **Manual Deploy → Deploy latest commit**. |
| La etiqueta dice «Solo este navegador» | `config.js` no se generó o la llave está mal | Abre `https://TU-SITIO.onrender.com/config.js`: debe mostrar tu URL y tu llave. Si no, revisa las variables. |
| Aviso «No se pudo conectar a Supabase» | El SQL no se ejecutó, o el proyecto está pausado | Ejecuta de nuevo las migraciones. En Supabase, si el proyecto dice *Paused*, pulsa **Restore**. |
| Los cambios se guardan pero no aparecen en el otro navegador sin recargar | La tabla no está en el tiempo real | En el SQL Editor ejecuta `alter publication supabase_realtime add table public.rec;` |
| Error 401 o «permission denied» en la consola del navegador | Faltan los permisos para `anon` | Ejecuta de nuevo `001_base_y_catalogos.sql`. |
| La página carga sin estilos ni Excel | Sin internet o una red que bloquea los CDN | Prueba en otra red. La app usa Google Fonts, SheetJS y supabase-js desde internet. |

---

## 7. Seguridad y límites: decirlo en la exposición

Esta publicación es una **demo**. Funciona para mostrar el flujo completo, pero **no** está lista para datos reales:

- **La llave publicable es visible** para cualquiera que abra la página; está hecha para eso. Lo que protege los datos son las políticas de Supabase (RLS), y para la demo están abiertas: cualquiera con el enlace puede leer y escribir. **Solo datos ficticios:** no cargar DNI, sueldos ni nombres reales.
- **Los PIN son de prueba** y se muestran en la pantalla de ingreso. La restricción por rol, como que el Administrador no vea sueldos de gerencia, se aplica en la pantalla, no en la base de datos.
- **Supabase gratuito** pausa los proyectos que pasan una semana sin actividad. Si eso ocurre, se reactivan con **Restore** en el panel. Ábrelo unos días antes de la exposición.

**Qué haría falta para usarlo de verdad** (siguiente fase):

1. Ingreso con **Supabase Auth** (correo y contraseña, o enlace mágico) en lugar de PIN, con contraseñas cifradas.
2. Tablas separadas por tema (`empleados`, `solicitudes`, `planilla`…) y **políticas RLS por rol**, por ejemplo: «solo el rol GG lee sueldos de gerencia» y «cada trabajador solo ve sus propias filas».
3. Datos de salud y CV en **Supabase Storage** con acceso restringido, cumpliendo la Ley 29733: registro del banco de datos, consentimiento y plazos de conservación.
4. Respaldos automáticos (plan Pro) y un dominio propio, por ejemplo `rrhh.stragos.pe`.

---

## 8. Lista de control antes de exponer

- [ ] La dirección de Render abre y muestra **Datos compartidos**.
- [ ] Probaste una solicitud de punta a punta con dos usuarios en dos dispositivos.
- [ ] Restauraste los datos de ejemplo, para empezar la demo limpia.
- [ ] Abriste Supabase en los últimos días, para que no esté pausado.
- [ ] Tienes a mano la tabla de usuarios y PIN de prueba.
- [ ] Puedes explicar en una frase cada herramienta: GitHub guarda el código, Render lo publica y Supabase guarda los datos compartidos.
