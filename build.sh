#!/usr/bin/env bash
# Render ejecuta este script en cada despliegue.
# 1) Reconstruye public/index.html desde src/ (si hay Python; si no, usa el que está en el repositorio).
# 2) Escribe public/config.js con SUPABASE_URL y SUPABASE_KEY (variables de entorno de Render, no van a GitHub).
set -euo pipefail
if command -v python3 >/dev/null 2>&1; then python3 scripts/build.py; else echo "Sin Python: se publica public/index.html del repositorio"; fi
: "${SUPABASE_URL:?Falta la variable SUPABASE_URL en Render}"
: "${SUPABASE_KEY:?Falta la variable SUPABASE_KEY en Render}"
printf 'window.STRAGOS_CFG={url:"%s",key:"%s"};\n' "$SUPABASE_URL" "$SUPABASE_KEY" > public/config.js
echo "config.js generado"
