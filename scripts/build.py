# Construye la app RRHH Stragos a partir de los archivos de src/.
#
#   python scripts/build.py              -> public/index.html  (versión web con Supabase; la que publica Render)
#   python scripts/build.py --artifact   -> dist/RRHH_Stragos_artifact.html (versión para Claude Artifacts)
#
# Para modificar la app: edita src/, ejecuta este script, revisa y sube los cambios a GitHub.
# Render también lo ejecuta en cada despliegue (ver build.sh).
import io, json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RAIZ, 'scripts'))
from web import a_web


def leer(*ruta):
    return io.open(os.path.join(RAIZ, *ruta), encoding='utf-8').read()


PARTES = ['01_head.html', '02_core.js', '03_views_a.js', '04_views_b.js', '05_events.js']
html = ''.join(leer('src', p) for p in PARTES)

# El prompt maestro se muestra dentro de la app, en «Hoja de ruta»
md = leer('docs', 'Prompt_Maestro_RRHH_Stragos.md')
i = md.find('### 1. Rol')
prompt = md[i:].strip() if i >= 0 else md
html = html.replace('__PROMPT__', json.dumps(prompt, ensure_ascii=False).replace('<', '\\u003c'))

if '--artifact' in sys.argv:
    os.makedirs(os.path.join(RAIZ, 'dist'), exist_ok=True)
    salida = os.path.join(RAIZ, 'dist', 'RRHH_Stragos_artifact.html')
else:
    html = a_web(html)
    salida = os.path.join(RAIZ, 'public', 'index.html')

io.open(salida, 'w', encoding='utf-8', newline='\n').write(html)
print('Listo:', os.path.relpath(salida, RAIZ), len(html), 'caracteres')
