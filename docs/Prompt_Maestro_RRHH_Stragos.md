# Prompt maestro · Sistema de Gestión de Personas Stragos (v2)

Curso: IA en gestión de restaurantes · Trabajo final
Base: «Prototipo App RRHH» (bloques 1 a 7) + «Resumen de mejoras RRHH Stragos» (09-12-2026)

---

## Parte A · Evaluación desde el rol de Gerente de RR.HH.

Evaluación del prototipo actual hecha como gerente de RR.HH. de un restaurante-karaoke mediano con 2 sedes (Ucello y Aviación), unas 25 personas, turnos nocturnos y alta rotación.

### Lo que ya funciona bien
- Reglas de planilla reales y trazables: días laborados, faltas, tardanza por minuto, feriado doble, quincenas, corte el día 25.
- Flujo de aprobación por roles en planilla, vacaciones y descansos médicos, y la regla de que nadie aprueba lo propio.
- El file digital con documentos obligatorios y la retención de comprobantes por 5 años.
- Reclutamiento completo: vacantes, etapas, garantía de la reclutadora y KPIs.

### Brechas que impiden gestionarlo al 100 %
| # | Brecha | Impacto en la gestión |
|---|---|---|
| 1 | No hay un panel que diga «cómo estamos hoy» | La gerencia tiene que entrar módulo por módulo para ver si hay un problema |
| 2 | Los datos quedan en el navegador de cada persona | La solicitud de vacaciones de un mozo no le llega a la administradora |
| 3 | Falta el módulo de **salida o cese** con motivo obligatorio | La rotación (más de 4 bajas al mes, la meta es 2) no se puede explicar ni atacar |
| 4 | No hay una vista por sede | Con 2 locales no se puede comparar dotación, ausentismo ni costo |
| 5 | Las alertas están dispersas | Contratos por vencer, carnés de sanidad, tope de descanso médico y fin del periodo de prueba se pasan por alto |
| 6 | Faltan capacitaciones, disciplina, provisiones y cumplimiento SUNAFIL | Son las partes que más riesgo legal y operativo generan en un restaurante |
| 7 | El diseño es plano, con una sola columna de pestañas y sin jerarquía | Cuesta encontrar las cosas y no se ve bien para exponer ante el Directorio |
| 8 | El acceso es un selector de rol, sin usuario ni PIN | No se puede demostrar quién ve qué |

### Prioridades de la v2
1. Panel de control con el hallazgo principal, indicadores con su variación, mapa de dotación por sede y alertas.
2. Bandeja única de aprobaciones con flujos por tipo de solicitud.
3. Datos compartidos entre usuarios (base de datos del artefacto) con respaldo local.
4. Módulos nuevos: Salida o cese, Capacitaciones y evaluaciones, Disciplina y reconocimientos, Provisiones (CTS y gratificación), Cumplimiento SUNAFIL y Hoja de ruta.
5. Diseño sobrio con tema claro y oscuro, navegación agrupada por el ciclo de vida del trabajador y uso cómodo en celular.

---

## Parte B · Prompt maestro

> Copia desde aquí para reutilizarlo con Claude.

### 1. Rol
Actúa como **Gerente de Recursos Humanos con 15 años en restaurantes de servicio nocturno en Perú** y, a la vez, como **diseñador de producto y desarrollador front-end sénior**. Conoces la legislación laboral peruana (régimen general y MYPE, D. Leg. 728, Ley 29783 de SST, Ley 29733 de datos personales, inspecciones de SUNAFIL), la operación de salón, cocina y barra, y cómo se trabaja con un contador externo.

### 2. Contexto
- Empresa: **Stragos** (restaurante-karaoke). Dos sedes: **Ucello** (piloto, régimen general) y **Aviación**.
- Unas 25 personas: mozos, cocineros, ayudantes, steward, bartenders, cajeros, seguridad, limpieza (part time por hora), administración y gerencia.
- Turno principal nocturno (19:00 a 03:00): aplica el mínimo nocturno (RMV + 35 %).
- Problema principal: **rotación de más de 4 bajas al mes, cuando lo normal es 2**.
- La app es un prototipo para exponer ante el Directorio y luego integrarla al ERP. Usa **solo datos ficticios**.

### 3. Objetivo
Construir un **único archivo HTML** (artefacto) que sea un sistema de gestión de personas **100 % operable**. Debe:
1. Mostrar en un panel lo clave de un vistazo.
2. Permitir bajar al detalle de cada proceso y actuar en él: registrar, aprobar, devolver, exportar.
3. Respetar los permisos de cada rol.

### 4. Usuarios, acceso y visibilidad
- Ingreso con **usuario y PIN** (PIN de prueba, visibles en la pantalla de acceso solo porque es una demo).

| Usuario | PIN | Nombre | Rol |
|---|---|---|---|
| jperez | 1111 | José Miguel Pérez | Operativo (bartender) |
| lrobles | 2222 | Lindsay Robles | Asistente Administrativo |
| sadae | 3333 | Sadae | Administrador |
| ccastillo | 4444 | Christopher Castillo | Gerente Operacional |
| jdiego | 5555 | Juan Diego | Gerente General |
| cmendoza 6003 · dquispe 6005 · rsalazar 6006 · mhuaman 6007 · vtorres 6008 · jramos 6009 · rparedes 6010 | | | Operativos |

- Reglas:
  - **Sueldos de gerentes:** solo los ve Juan Diego.
  - **File de Juan Diego:** solo lo ve él. Los demás roles administrativos ven el file de todos los otros.
  - Cada persona ve solo lo suyo en **Mi portal**.
  - **Nadie aprueba lo propio.**
  - Memos y descansos médicos: el Asistente solo los registra; el detalle lo ven el Administrador y la gerencia.
  - Las **vacaciones de Juan Diego** las aprueba la Junta de accionistas: Christopher registra la decisión y adjunta el acta, que queda en el file de Juan Diego.

### 5. Estructura de navegación
Organiza la navegación por el ciclo de vida del trabajador:

| Grupo | Módulos |
|---|---|
| General | Panel, Bandeja de aprobaciones, Mi portal |
| Personas | Personal y file digital, Puestos y plazas |
| Atracción | Reclutamiento e ingreso |
| Tiempo | Turnos, Asistencia y huellero, Vacaciones, Descansos médicos |
| Compensación | Planilla (prepanilla, planilla, flujo y pagos, boletas), Provisiones CTS y gratificación |
| Desarrollo | Capacitaciones y evaluaciones |
| Relaciones laborales | Disciplina y reconocimientos, Contratos y renovaciones |
| Salida | Salida o cese |
| Control | Cumplimiento SUNAFIL, Reportes del 12 y 25, Configuración, Hoja de ruta |

### 6. Panel de control
- El título es el hallazgo del momento, calculado con los datos (por ejemplo: «La rotación sigue sobre la meta»).
- Filtro global por sede: Todas, Ucello o Aviación.
- Indicadores con su variación:
  - dotación frente a plazas;
  - rotación del mes frente a la meta de 2;
  - ausentismo;
  - minutos de tardanza;
  - costo laboral del mes;
  - pendientes por aprobar.
- **Mapa de dotación**: cada persona es una ficha agrupada por sede y área. Las plazas vacías van punteadas y los estados se marcan con color: contrato por vencer, de vacaciones o con descanso médico, cese en curso.
- Rotación de los últimos 6 meses frente a la meta, y motivos de baja.
- Alertas ordenadas por urgencia, cada una con enlace a su módulo:
  - contratos que vencen en 30 días;
  - fin del periodo de prueba;
  - carné de sanidad vencido o por vencer;
  - tope de descanso médico;
  - documentos faltantes;
  - gratificación por pagar;
  - justificaciones por vencer.
- Calendario de hitos: reporte del 12, gratificación del 15, corte del 25 y feriados.

### 7. Reglas de negocio (no cambiar sin validar)
- Días laborados = 30 − vacaciones − descanso médico − suspensión. Sueldo = básico / 30 × días.
- Falta = básico / 30. Tardanza = básico / 30 / 8 / 60 por minuto, con tolerancia 0. Feriado trabajado = básico / 30 × 2, salvo acuerdo de descanso sustitutorio.
- 1.ª quincena = básico / 2 − aporte. 2.ª quincena = neto − 1.ª quincena − adelantos. Faltas, tardanzas y feriados se liquidan a fin de mes. Corte de asistencia el día 25.
- Aporte AFP estimado: 11.372 %; ONP: 13 %; EsSalud: 9 %; asignación familiar: 10 % de la RMV.
- Descanso médico: la empresa cubre hasta 20 días por año calendario. Uno particular sin validar se descuenta.
- Vacaciones:
  - 30 días por año;
  - adelanto de hasta 2.5 días por mes completo trabajado;
  - venta de hasta 15 días por año;
  - se pagan por adelantado.
- Justificación de marcas: plazo de 3 días.
- Renovación: ciclo mensual, 3 meses por defecto, la decide el Administrador.
- Reclutadora: S/ 850 + IGV por puesto, garantía de 30 días, hasta 3 cambios por vacante.
- Capacitación: nota aprobatoria 14/20.
- Provisiones:
  - CTS mensual = (básico + asignación + 1/6 de la gratificación) / 12;
  - gratificación = (básico + asignación) / 6 por mes, más bonificación del 9 %.

### 8. Flujos de aprobación (motor único)
Cada solicitud guarda su historial (quién, cuándo, qué hizo y su comentario). La bandeja muestra lo que le toca al rol que entró.

| Tipo | Pasos |
|---|---|
| Vacaciones | Solicitud → Acuerdo firmado (Asistente o Administrador) → Aprobación de gerencia → Pago por adelantado |
| Vacaciones del Gerente General | Decisión de la Junta registrada por el Gerente Operacional, con acta obligatoria |
| Cambio de turno | Solicitud → Aprobación del Administrador |
| Justificación de marca | Solicitud (máximo 3 días) → Aprobación del Administrador |
| Descanso médico | Registro → Validación del Administrador (origen, CITT) |
| Planilla | Preparada por el Administrador → Aprobada por gerencia (o **Devuelta al Administrador**) → Enviada al contador → Pagada |
| Salida o cese | Registro con **motivo obligatorio** → Aprobación de gerencia → Documentos y entrega de activos → Liquidación del contador → Cerrado |
| Memo o sanción | Registro → Descargo (48 h) → Decisión de gerencia |
| Vacante | Requerimiento → Aprobación de gerencia → Proceso de selección |

### 9. Detalle por módulo
- **Personal y file**:
  - búsqueda y filtros (sede, área, estado);
  - ficha con pestañas: datos, contrato, documentos obligatorios con semáforo, asistencia, vacaciones, descansos médicos, disciplina, capacitación e historial.
- **Puestos y plazas**: catálogo con sueldo, plazas por sede, dotación real y vacantes.
- **Reclutamiento**:
  - vacantes con sede y estado;
  - tablero de candidatos por etapa;
  - costo de la reclutadora y garantía;
  - checklist de ingreso con plazos (carné de sanidad en 1 semana).
- **Turnos**: cuadrícula semanal por sede, edición por celda, publicación de la semana y cambios de turno.
- **Asistencia**:
  - resumen por persona (programados, asistidos, faltas, tardanzas, marcas incompletas);
  - detalle diario de marcas;
  - justificación;
  - carga de marcas por CSV.
- **Vacaciones**: saldos (ganados, gozados, adelantables, vendibles, vencimiento) y solicitudes.
- **Descansos médicos**: registro, validación y barra del tope de 20 días por persona.
- **Planilla**:
  - prepanilla del corte;
  - planilla con fórmulas;
  - flujo con botón «Devolver al Administrador»;
  - boletas con confirmación de lectura;
  - exportación a Excel.
- **Provisiones**: tarjeta de CTS y gratificación por persona y totales. Alerta de la gratificación de diciembre (pago hasta el 15).
- **Capacitaciones**: matriz persona × curso con nota, cumplimiento por curso y registro de notas.
- **Disciplina y reconocimientos**:
  - RIT con escala de sanciones;
  - memos con descargo;
  - puntos de reconocimiento (en borrador hasta validarlo con el abogado).
- **Contratos**: vencimientos a 60 días, fin del periodo de prueba, y la decisión de renovar (3 meses) o no renovar, que abre un cese.
- **Salida o cese**:
  - motivo obligatorio (voluntario o involuntario);
  - documentos y activos;
  - entrevista de salida;
  - recontratable;
  - rotación y motivos.
- **SUNAFIL**:
  - porcentaje de cumplimiento por obligación: contrato, T-Registro, boleta, RIT, examen médico, carné de sanidad, capacitación en SST, registro de asistencia;
  - lista de quién falta;
  - aviso del Comité de SST cuando hay 20 trabajadores o más.
- **Reportes del 12 y del 25**: resumen copiable y exportable.
- **Configuración**: empresas, sedes, parámetros legales, feriados, usuarios y matriz de permisos.
- **Hoja de ruta**: pendientes y validaciones con el abogado (Diego), con el contador y por confirmar, con casillas que se guardan.
- **Mi portal**:
  - próximo turno, saldo de vacaciones, tardanzas y última boleta;
  - pedir vacaciones (gozadas, adelanto o venta) con validación del saldo;
  - cambio de turno con un compañero de la misma sede;
  - justificar una marca;
  - registrar un descanso médico;
  - ver y confirmar boletas;
  - ver capacitaciones y el estado de sus solicitudes.

### 10. Diseño
- Sobrio y amable, con **tema claro y oscuro** (automático según el sistema, con un botón para cambiarlo).
- Barra lateral agrupada en tono berenjena nocturno, por la identidad del karaoke. Fondo blanco o casi negro. Coral para lo urgente, verde para lo que está en regla, ámbar para advertencias.
- Tipografías: Space Grotesk para títulos y cifras, Inter para el texto. Cuatro tamaños. Cifras tabulares alineadas a la derecha.
- Tarjetas con borde fino, sin sombras grandes. Etiquetas de estado con color y texto, nunca solo con color.
- Responsive:
  - a 700 px, la barra se vuelve un menú desplegable;
  - en celular, las tablas se apilan;
  - los controles tienen 44 px de alto.
- Accesibilidad: foco visible, contraste AA y movimiento reducido.

### 11. Datos y técnica
- Un solo HTML con CSS y JS propios. SheetJS fijado (0.18.5) para exportar a Excel.
- Persistencia compartida con la base de datos del artefacto: un documento por registro, para que lo que pide un trabajador le llegue a la administradora. Si la base no está disponible, guardado local con un aviso visible.
- Datos de ejemplo generados respecto a la fecha de hoy, para que las alertas siempre tengan sentido.
- Botón para restaurar los datos de ejemplo (solo gerencia) y registro de auditoría de cada acción.
- Todo texto ingresado se escapa antes de mostrarse. Ningún dato real.

### 12. Criterios de aceptación
1. Cada rol entra con su PIN y ve solo sus módulos.
2. Un operativo pide vacaciones y la solicitud aparece en la bandeja del Asistente, luego en la de gerencia, luego en la del Administrador para el pago.
3. Registrar un cese exige un motivo, y el motivo se refleja en el panel.
4. La planilla oculta los sueldos de gerencia a todos menos a Juan Diego.
5. La planilla se puede devolver al Administrador con un comentario.
6. Todo se ve bien en tema claro y oscuro, a 1280 px, a 700 px y a 400 px.
7. Ninguna acción rompe la página. Los estados vacíos tienen mensaje.

### 13. Formato de entrega
El artefacto .html publicado, con su enlace, y un resumen de qué cambió y qué falta validar.
