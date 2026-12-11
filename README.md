# RRHH Stragos

App de gestión de personas para un restaurante con dos sedes (Ucello y Aviación): panel con KPI, mapa de dotación, bandeja de aprobaciones, personal y file, reclutamiento (kanban), turnos, asistencia, vacaciones, descansos médicos, planilla, provisiones de CTS y gratificación, capacitaciones, disciplina, contratos, ceses con rotación, SUNAFIL, reportes y portal del trabajador.

Trabajo final del curso «IA en gestión de restaurantes». **Solo datos ficticios.**

**Web:** https://rrhh-stragos.onrender.com · se publica sola en cada `git push` a `main`.

## Cómo está armado

| Pieza | Dónde | Qué hace |
|---|---|---|
| Código fuente | `src/` | La app dividida en 5 partes: estilos, núcleo y reglas, vistas, vistas 2 y eventos. |
| Construcción | `scripts/build.py` | Une `src/` en una sola página `public/index.html` y le agrega la conexión a Supabase. |
| Base de datos | `supabase/migrations/` | Tabla `rec`, catálogos (`cat_*`) y vistas en español: `empleados`, `solicitudes`, `candidatos`, `ceses`, `capacitaciones`, `rotacion_mensual`, `dotacion_por_sede`, etc. |
| Publicación | `render.yaml`, `build.sh` | Render construye y publica el sitio estático en cada `git push` a `main`. |
| Documentación | `docs/` | Prompt maestro y guía de publicación. |

## Modificar la app

1. Edita los archivos de `src/` (o pídeselo a Claude).
2. Prueba en tu computadora:
   ```powershell
   python scripts/build.py
   ```
   y abre `public/index.html` en el navegador. Sin `config.js` funciona en modo «Solo este navegador».
3. Sube el cambio:
   ```powershell
   git add .
   git commit -m "Describe el cambio"
   git push
   ```
4. Render publica la nueva versión en 1 a 2 minutos.

Para generar la versión de Claude Artifacts: `python scripts/build.py --artifact` (queda en `dist/`).

## Cambios en la base de datos

Agrega un archivo nuevo en `supabase/migrations/` (por ejemplo `003_nueva_vista.sql`) y ejecútalo en Supabase (SQL Editor o con Claude y el conector de Supabase). No edites migraciones ya aplicadas.

## Seguridad

Es una demo: las políticas de Supabase permiten leer y escribir a cualquiera con el enlace, los PIN son de prueba y los permisos por rol se aplican en la pantalla. Para datos reales hace falta Supabase Auth y políticas por rol (ver `docs/GUIA_PUBLICACION.md`).
