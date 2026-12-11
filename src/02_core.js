<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
<script>
(()=>{
'use strict';
/* ========== Utilidades ========== */
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const T0=new Date();T0.setHours(12,0,0,0);
const HOY=ymd(T0);
const D=o=>{const d=new Date(T0);d.setDate(d.getDate()+o);return ymd(d)};
const pd=s=>{const p=String(s).split('-').map(Number);return new Date(p[0],(p[1]||1)-1,p[2]||1,12)};
const dd=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const addM=(s,n)=>{const d=pd(s);d.setMonth(d.getMonth()+n);return ymd(d)};
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MESC=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const DSEM=['lun','mar','mié','jue','vie','sáb','dom'];
const dow=s=>(pd(s).getDay()+6)%7;
const fdt=s=>s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'—';
const fd=s=>s?s.slice(8,10)+'/'+s.slice(5,7):'—';
const mesTxt=m=>MES[+m.slice(5,7)-1]+' '+m.slice(0,4);
const mesDe=s=>s.slice(0,7);
const mesAdd=(m,n)=>addM(m+'-01',n).slice(0,7);
const ahora=()=>{const d=new Date();return ymd(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const soles=n=>'S/ '+(+n||0).toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2});
const s0=n=>'S/ '+Math.round(+n||0).toLocaleString('es-PE');
const r2=n=>Math.round(n*100)/100;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=p=>(p||'x')+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);
const ini=n=>String(n).split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const hm2m=s=>{const [h,m]=String(s).split(':').map(Number);return h*60+(m||0)};
const m2hm=m=>pad(Math.floor(((m%1440)+1440)%1440/60))+':'+pad(((m%60)+60)%60);
const plural=(n,a,b)=>n+' '+(n==1?a:b);
let sd=20261209;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;

/* ========== Catálogos ========== */
const R={OP:'Operativo',AA:'Asistente Administrativo',ADM:'Administrador',GO:'Gerente Operacional',GG:'Gerente General'};
const SEDES=[{id:'UC',n:'Ucello',dir:'San Borja',emp:'Stragos Ucello',reg:'Régimen general',huellero:'ZK-01 (salón)',est:'Activa'},{id:'AV',n:'Aviación',dir:'Av. Aviación',emp:'Stragos Aviación',reg:'Por confirmar',huellero:'ZK-02 (ingreso)',est:'Activa'}];
const sedeN=id=>(SEDES.find(s=>s.id==id)||{}).n||id;
const AREAS=['Gerencia','Administración','Salón','Caja','Barra','Cocina','Seguridad','Limpieza'];
const PUESTOS=[
{id:'GG',n:'Gerente General',a:'Gerencia',s:7500,pl:{UC:1,AV:0}},
{id:'GO',n:'Gerente Operacional',a:'Gerencia',s:4500,pl:{UC:1,AV:0}},
{id:'ADM',n:'Administrador',a:'Administración',s:2600,pl:{UC:1,AV:0}},
{id:'AA',n:'Asistente Administrativo',a:'Administración',s:1700,pl:{UC:1,AV:0}},
{id:'ENC',n:'Encargado de sede',a:'Salón',s:2400,pl:{UC:0,AV:1}},
{id:'MOZ',n:'Mozo',a:'Salón',s:1661,pl:{UC:4,AV:4}},
{id:'DJ',n:'DJ y anfitrión de karaoke',a:'Salón',s:1800,pl:{UC:1,AV:1}},
{id:'CAJ',n:'Cajero',a:'Caja',s:1700,pl:{UC:1,AV:1}},
{id:'BAR',n:'Bartender',a:'Barra',s:1800,pl:{UC:1,AV:1}},
{id:'COC',n:'Cocinero',a:'Cocina',s:1800,pl:{UC:2,AV:1}},
{id:'AYC',n:'Ayudante de cocina',a:'Cocina',s:1661,pl:{UC:1,AV:2}},
{id:'STW',n:'Steward',a:'Cocina',s:1661,pl:{UC:1,AV:1}},
{id:'SEG',n:'Seguridad',a:'Seguridad',s:1700,pl:{UC:1,AV:1}},
{id:'LIM',n:'Limpieza (part time)',a:'Limpieza',s:9,hora:true,pl:{UC:1,AV:1}}];
const GER=['GG','GO'];
const DOCS=[['ficha','Ficha de datos'],['dni','Copia de DNI'],['contrato','Contrato firmado'],['treg','Alta en T-Registro'],['boletaD','Acuerdo de boleta digital'],['rit','Cargo de entrega del RIT'],['dj','DJ de domicilio'],['svl','DJ de beneficiarios Vida Ley'],['tareas','Lista de tareas con cargo'],['sanc','Manual de sanciones con cargo'],['recibo','Recibo de servicios'],['cul','Certificado Único Laboral'],['antec','Antecedentes judiciales'],['carne','Carné de sanidad'],['exam','Examen médico ocupacional'],['hijos','DNI de hijos']];
const docN=k=>(DOCS.find(d=>d[0]==k)||[k,k])[1];
const MOT={Voluntario:['Mejor oferta salarial','Horario nocturno o turnos','Estudios','Motivos personales o familiares','Clima con el jefe directo','Mudanza'],Involuntario:['No superó el periodo de prueba','Término de contrato (no renovado)','Falta grave','Abandono de trabajo']};
const CURSOS=[
{id:'IND',n:'Inducción Stragos',p:'all',h:4},{id:'SST',n:'SST básico',p:'all',h:4},{id:'ACO',n:'Prevención del hostigamiento',p:'all',h:2},
{id:'BPM',n:'Manipulación de alimentos (BPM)',p:['MOZ','COC','AYC','STW','BAR','CAJ','ENC'],h:6},
{id:'SRV',n:'Servicio y venta sugerida',p:['MOZ','BAR','CAJ','ENC','DJ'],h:4},
{id:'ARQ',n:'Caja y arqueo',p:['CAJ','ENC'],h:3},{id:'CTL',n:'Coctelería estándar',p:['BAR'],h:6},
{id:'EXT',n:'Extintores y evacuación',p:['SEG','ENC','ADM'],h:2}];
const RIT=[['Leve','Tardanza reiterada (3 o más en el mes)','Llamada de atención escrita'],['Leve','Uniforme o presentación incompleta','Llamada de atención verbal'],['Grave','Falta injustificada','Amonestación escrita'],['Grave','Incumplimiento de BPM o higiene','Amonestación o suspensión de 1 día'],['Grave','Faltante de caja no justificado','Amonestación escrita y descuento autorizado'],['Muy grave','Maltrato a cliente o compañero','Suspensión de 1 a 3 días'],['Muy grave','Abandono de trabajo (más de 3 días)','Causal de despido, previo procedimiento']];
const FERIADOS=[['2026-12-08','Inmaculada Concepción'],['2026-12-09','Batalla de Ayacucho'],['2026-12-25','Navidad'],['2027-01-01','Año Nuevo'],['2027-03-25','Jueves Santo'],['2027-03-26','Viernes Santo'],['2027-05-01','Día del Trabajo'],['2027-06-07','Batalla de Arica'],['2027-06-29','San Pedro y San Pablo'],['2027-07-23','Día de la FAP'],['2027-07-28','Fiestas Patrias'],['2027-07-29','Fiestas Patrias'],['2027-08-06','Batalla de Junín'],['2027-08-30','Santa Rosa de Lima'],['2027-10-08','Combate de Angamos'],['2027-11-01','Todos los Santos'],['2027-12-08','Inmaculada Concepción'],['2027-12-09','Batalla de Ayacucho'],['2027-12-25','Navidad']];
const esFer=f=>FERIADOS.find(x=>x[0]==f);
const LEGAL0=[{id:'rmv',c:'Remuneración mínima vital (S/)',v:1230},{id:'noct',c:'Mínimo nocturno, RMV + 35 % (S/)',v:1660.5},{id:'asig',c:'Asignación familiar, 10 % RMV (S/)',v:123},{id:'ess',c:'EsSalud (%)',v:9},{id:'onp',c:'ONP (%)',v:13},{id:'afp',c:'AFP total estimado (%)',v:11.372},{id:'tol',c:'Tolerancia de tardanza (min)',v:0},{id:'ref',c:'Refrigerio (min)',v:45},{id:'dmTope',c:'Descanso médico cubierto por la empresa (días/año)',v:20},{id:'nota',c:'Nota aprobatoria de capacitación',v:14},{id:'reclu',c:'Reclutadora por puesto, sin IGV (S/)',v:850},{id:'garant',c:'Garantía de la reclutadora (días)',v:30}];

const USERS=[
{u:'jperez',pin:'1111',emp:'E05',rol:'OP'},{u:'lrobles',pin:'2222',emp:'E04',rol:'AA'},{u:'sadae',pin:'3333',emp:'E03',rol:'ADM'},
{u:'ccastillo',pin:'4444',emp:'E02',rol:'GO'},{u:'jdiego',pin:'5555',emp:'E01',rol:'GG'},{u:'cmendoza',pin:'6003',emp:'E06',rol:'OP'},
{u:'dquispe',pin:'6005',emp:'E07',rol:'OP'},{u:'rsalazar',pin:'6006',emp:'E08',rol:'OP'},{u:'mhuaman',pin:'6007',emp:'E09',rol:'OP'},
{u:'vtorres',pin:'6008',emp:'E10',rol:'OP'},{u:'jramos',pin:'6009',emp:'E11',rol:'OP'},{u:'rparedes',pin:'6010',emp:'E12',rol:'OP'}];

/* ========== Datos de ejemplo (relativos a hoy) ========== */
function seed(){
 const P=[
 ['E01','Juan Diego','GG','UC','2019-03-01','Indeterminado',null,'11:00','19:00',6,'AFP Prima',2],
 ['E02','Christopher Castillo','GO','UC','2021-06-01','Indeterminado',null,'15:00','23:00',0,'AFP Integra',0],
 ['E03','Sadae','ADM','UC','2024-12-01','Plazo fijo',D(112),'15:00','23:00',6,'AFP Habitat',1],
 ['E04','Lindsay Robles','AA','UC','2025-08-04','Plazo fijo',D(52),'10:00','18:00',6,'ONP',0],
 ['E05','José Miguel Pérez','BAR','UC','2024-05-02','Plazo fijo',D(21),'19:00','03:00',1,'AFP Integra',1],
 ['E06','Carlos Mendoza','COC','UC','2023-09-01','Indeterminado',null,'18:00','02:00',1,'AFP Profuturo',2],
 ['E07','Diana Quispe','MOZ','UC','2025-02-10','Plazo fijo',D(80),'19:00','03:00',2,'AFP Integra',0],
 ['E08','Renzo Salazar','MOZ','UC','2025-11-03','Plazo fijo',D(11),'19:00','03:00',3,'ONP',0],
 ['E09','Marco Huamán','COC','UC',D(-58),'Plazo fijo',D(34),'18:00','02:00',2,'AFP Habitat',0],
 ['E10','Valeria Torres','MOZ','UC',D(-79),'Plazo fijo',D(12),'19:00','03:00',4,'AFP Integra',1],
 ['E11','Jhon Ramos','STW','UC','2026-06-01','Plazo fijo',D(52),'18:00','02:00',0,'ONP',0],
 ['E12','Rosa Paredes','LIM','UC','2025-04-07','Part time',D(113),'08:00','11:30',6,'ONP',2],
 ['E13','Mariela Soto','MOZ','UC',D(-23),'Plazo fijo',D(68),'19:00','03:00',5,'AFP Integra',0],
 ['E14','Bruno León','SEG','UC','2024-02-12','Indeterminado',null,'20:00','04:00',1,'ONP',1],
 ['E15','Sebastián Núñez','DJ','UC','2025-06-02','Plazo fijo',D(174),'20:00','04:00',1,'AFP Integra',0],
 ['E16','Pedro Cárdenas','AYC','UC','2026-04-06','Plazo fijo',D(113),'18:00','02:00',3,'AFP Habitat',0],
 ['E17','Luis Vargas','ENC','AV','2023-04-03','Indeterminado',null,'17:00','01:00',0,'AFP Prima',2],
 ['E18','Andrea Flores','MOZ','AV','2025-10-06','Plazo fijo',D(52),'19:00','03:00',2,'AFP Integra',0],
 ['E19','Kevin Rojas','MOZ','AV','2026-08-03','Plazo fijo',D(52),'19:00','03:00',3,'ONP',0],
 ['E20','Gabriela Ríos','CAJ','AV','2024-10-01','Plazo fijo',D(21),'19:00','03:00',4,'AFP Integra',1],
 ['E21','Milagros Chávez','COC','AV','2022-07-04','Indeterminado',null,'18:00','02:00',1,'AFP Profuturo',1],
 ['E22','Piero Gutiérrez','AYC','AV','2026-07-06','Plazo fijo',D(27),'18:00','02:00',2,'ONP',0],
 ['E23','Fiorella Díaz','BAR','AV','2025-01-13','Plazo fijo',D(35),'19:00','03:00',1,'AFP Integra',0],
 ['E24','Óscar Medina','SEG','AV','2023-11-06','Indeterminado',null,'20:00','04:00',0,'ONP',3],
 ['E25','Carmen Huerta','LIM','AV','2025-09-01','Part time',D(83),'08:00','11:30',6,'ONP',1],
 ['E26','Wilmer Paz','STW','AV','2026-05-04','Plazo fijo',D(52),'18:00','02:00',4,'AFP Habitat',0]];
 const emp=P.map((p,i)=>{
  const e={id:p[0],n:p[1],pu:p[2],sede:p[3],ing:p[4],mod:p[5],fin:p[6],ti:p[7],tf:p[8],desc:p[9],sis:p[10],hijos:p[11],est:'Activo',
   dni:String(40000000+((i*7919)%9000000)).padStart(8,'4'),tel:'9'+String(10000000+(i*1234567)%89999999).slice(0,8),nac:(1978+(i*3)%24)+'-'+pad(1+i%12)+'-'+pad(3+i%25),docs:{},vac:{goz:0,ven:0,ade:0},contratos:[]};
  const pu=PUESTOS.find(x=>x.id==e.pu);
  const nuevo=dd(e.ing,HOY)<40;
  DOCS.forEach(([k])=>{
   if(k=='antec'&&!['SEG','CAJ'].includes(e.pu))return;
   if(k=='hijos'&&!e.hijos)return;
   if(k=='carne'&&!['Salón','Cocina','Barra','Caja','Limpieza'].includes(pu.a))return;
   const core=['ficha','dni','contrato','treg','boletaD','rit'].includes(k);
   const p=core?(nuevo?0.55:0.96):['carne','exam','dni','ficha'].includes(k)?(nuevo?0.3:0.93):(nuevo?0.25:0.62);
   if(rnd()<p)e.docs[k]={f:nuevo?addD(e.ing,2):addD(e.ing,5),arch:k+'_'+e.id+'.pdf',por:'Carga inicial'};
  });
  if(e.docs.carne)e.docs.carne.v=addD(HOY,[-8,14,25,120,200,300,160,240,90,330,280][i%11]);
  if(e.docs.exam)e.docs.exam.v=addM(e.docs.exam.f,24);
  const yrs=Math.floor(dd(e.ing,HOY)/365);
  e.vac.goz=Math.max(0,yrs*30-[4,10,18,26,32,8,15][i%7]);if(e.vac.goz>yrs*30)e.vac.goz=yrs*30;
  if(i==0)e.vac.goz=Math.max(0,yrs*30-42);
  if(e.mod!='Indeterminado'){const f1=e.ing;let a=f1,n=1;while(addM(a,6)<HOY&&n<5){e.contratos.push({n,ini:a,fin:addD(addM(a,6),-1),tipo:e.mod,firm:true});a=addM(a,6);n++}e.contratos.push({n,ini:a,fin:e.fin,tipo:e.mod,firm:!(i==12)})}
  else e.contratos.push({n:1,ini:e.ing,fin:null,tipo:'Indeterminado',firm:true});
  return e});
 emp[7].docs.carne={f:'2025-11-05',v:D(-8),arch:'carne_E08.pdf',por:'Carga inicial'};
 delete emp[12].docs.carne;delete emp[12].docs.contrato;
 /* Ex trabajadores para la rotación */
 const EX=[[5,'Raúl Ibáñez','MOZ','UC','Horario nocturno o turnos','Voluntario'],[5,'Lucía Mendoza','AYC','AV','Mejor oferta salarial','Voluntario'],
 [4,'Daniel Soria','MOZ','AV','Abandono de trabajo','Involuntario'],[4,'Karla Ponce','CAJ','UC','Estudios','Voluntario'],[4,'Iván Ruiz','AYC','AV','Mejor oferta salarial','Voluntario'],
 [3,'Mónica Lara','MOZ','UC','No superó el periodo de prueba','Involuntario'],[3,'César Tello','DJ','AV','Clima con el jefe directo','Voluntario'],
 [2,'Erick Salas','MOZ','AV','Horario nocturno o turnos','Voluntario'],[2,'Paola Vega','MOZ','UC','Mejor oferta salarial','Voluntario'],[2,'Hugo Ramos','AYC','AV','Abandono de trabajo','Involuntario'],[2,'Sofía Campos','CAJ','UC','Clima con el jefe directo','Voluntario'],
 [1,'Jorge Silva','MOZ','AV','Horario nocturno o turnos','Voluntario'],[1,'Elena Rojas','AYC','AV','Mejor oferta salarial','Voluntario'],[1,'Tomás Paredes','MOZ','UC','Abandono de trabajo','Involuntario'],[1,'Nadia Flores','CAJ','UC','Horario nocturno o turnos','Voluntario'],[1,'Mario Quispe','MOZ','AV','No superó el periodo de prueba','Involuntario'],
 [0,'Rubén Castro','MOZ','AV','Mejor oferta salarial','Voluntario']];
 const m0=mesDe(HOY);
 EX.forEach((x,i)=>{const m=mesAdd(m0,-x[0]);let day=Math.min(5+((i*7)%22),28);let f=m+'-'+pad(day);if(f>HOY)f=D(-3);
  emp.push({id:'X'+pad(i+1),n:x[1],pu:x[2],sede:x[3],ing:addM(f,-(3+i%9)),mod:'Plazo fijo',fin:f,ti:'19:00',tf:'03:00',desc:i%7,sis:'ONP',hijos:0,est:'Cesado',dni:String(41000000+i*1371),tel:'',nac:'1998-01-01',docs:{},vac:{goz:0,ven:0,ade:0},contratos:[],
   cese:{f,mot:x[4],tipo:x[5],det:'',recon:x[5]=='Voluntario',ent:x[5]=='Voluntario'}})});
 /* Solicitudes */
 const h=(t,u,a,c)=>({t,u,a,c:c||''});
 const sol=[
 {id:'S01',tipo:'vac',emp:'E05',por:'jperez',f:D(-1),paso:0,est:'En curso',d:{mod:'Gozadas',ini:D(20),dias:7},h:[h(D(-1)+' 10:12','jperez','Solicitó')]},
 {id:'S02',tipo:'vac',emp:'E06',por:'cmendoza',f:D(-4),paso:1,est:'En curso',d:{mod:'Venta',ini:D(0),dias:10},h:[h(D(-4)+' 18:40','cmendoza','Solicitó'),h(D(-3)+' 11:05','lrobles','Acuerdo firmado')]},
 {id:'S03',tipo:'vac',emp:'E17',por:'sadae',f:D(-6),paso:2,est:'En curso',d:{mod:'Adelanto',ini:D(30),dias:5},h:[h(D(-6)+' 16:00','sadae','Registró'),h(D(-5)+' 12:00','lrobles','Acuerdo firmado'),h(D(-4)+' 09:30','ccastillo','Aprobó')]},
 {id:'S04',tipo:'vac',emp:'E23',por:'sadae',f:D(-20),paso:3,est:'Aprobada',d:{mod:'Gozadas',ini:D(-3),dias:15},h:[h(D(-20)+' 10:00','sadae','Registró'),h(D(-19)+' 10:30','lrobles','Acuerdo firmado'),h(D(-18)+' 09:00','ccastillo','Aprobó'),h(D(-6)+' 17:00','sadae','Pago registrado')]},
 {id:'S05',tipo:'vacGG',emp:'E01',por:'jdiego',f:D(-2),paso:0,est:'En curso',d:{mod:'Gozadas',ini:D(40),dias:10},h:[h(D(-2)+' 12:00','jdiego','Solicitó')]},
 {id:'S06',tipo:'turno',emp:'E10',por:'vtorres',f:D(-1),paso:0,est:'En curso',d:{fecha:D(3),con:'E07',mot:'Examen en el instituto'},h:[h(D(-1)+' 20:15','vtorres','Solicitó')]},
 {id:'S07',tipo:'just',emp:'E08',por:'rsalazar',f:D(-1),paso:0,est:'En curso',d:{fecha:D(-2),cls:'Falta',mot:'Cita médica sin descanso médico'},h:[h(D(-1)+' 15:02','rsalazar','Solicitó')]},
 {id:'S08',tipo:'dm',emp:'E21',por:'lrobles',f:D(-2),paso:1,est:'Aprobada',d:{ini:D(-2),dias:6,orig:'EsSalud',citt:true},h:[h(D(-2)+' 09:00','lrobles','Registró'),h(D(-1)+' 10:00','sadae','Validó')]},
 {id:'S09',tipo:'dm',emp:'E21',por:'lrobles',f:mesDe(HOY).slice(0,4)+'-04-10',paso:1,est:'Aprobada',d:{ini:mesDe(HOY).slice(0,4)+'-04-10',dias:7,orig:'EsSalud',citt:true},h:[]},
 {id:'S10',tipo:'dm',emp:'E21',por:'lrobles',f:mesDe(HOY).slice(0,4)+'-08-03',paso:1,est:'Aprobada',d:{ini:mesDe(HOY).slice(0,4)+'-08-03',dias:4,orig:'Particular',citt:true},h:[]},
 {id:'S11',tipo:'dm',emp:'E07',por:'dquispe',f:D(-5),paso:0,est:'En curso',d:{ini:D(-6),dias:2,orig:'Particular',citt:false},h:[h(D(-5)+' 13:20','dquispe','Registró')]},
 {id:'S12',tipo:'memo',emp:'E08',por:'sadae',f:D(-5),paso:1,est:'En curso',d:{falta:'Tardanza reiterada (3 o más en el mes)',det:'Tres tardanzas en la quincena',desc:'Problemas de transporte en la noche; pido cambio de horario.'},h:[h(D(-5)+' 11:00','sadae','Registró memo'),h(D(-4)+' 19:00','rsalazar','Presentó descargo')]},
 {id:'S13',tipo:'memo',emp:'E22',por:'sadae',f:D(-1),paso:0,est:'En curso',d:{falta:'Falta injustificada',det:'No asistió ni avisó'},h:[h(D(-1)+' 12:00','sadae','Registró memo')]},
 {id:'S14',tipo:'memo',emp:'E20',por:'sadae',f:D(-30),paso:2,est:'Cerrada',d:{falta:'Faltante de caja no justificado',det:'Faltante de S/ 35 en el arqueo',desc:'Error de vuelto.',dec:'Amonestación escrita'},h:[]},
 {id:'S15',tipo:'memo',emp:'E11',por:'sadae',f:D(-9),paso:2,est:'Cerrada',d:{falta:'Incumplimiento de BPM o higiene',det:'Sin gorro ni guantes en zona de lavado',desc:'',dec:'Suspensión',susp:1,fsusp:D(-7)},h:[]},
 {id:'S16',tipo:'cese',emp:'E19',por:'sadae',f:D(-3),paso:1,est:'En curso',d:{f:D(12),tipo:'Voluntario',mot:'Horario nocturno o turnos',det:'Renuncia: consiguió trabajo de día',recon:true,chk:{carta:true}},h:[h(D(-3)+' 18:00','sadae','Registró la salida'),h(D(-2)+' 10:00','ccastillo','Aprobó')]},
 {id:'S17',tipo:'vacante',emp:'',por:'sadae',f:D(-18),paso:1,est:'Aprobada',d:{pu:'MOZ',sede:'AV',plazas:2,canal:'Reclutadora',cambios:1},h:[]},
 {id:'S18',tipo:'vacante',emp:'',por:'sadae',f:D(-9),paso:1,est:'Aprobada',d:{pu:'CAJ',sede:'UC',plazas:1,canal:'Bolsa de empleo'},h:[]},
 {id:'S19',tipo:'vacante',emp:'',por:'sadae',f:D(-25),paso:1,est:'Aprobada',d:{pu:'AYC',sede:'AV',plazas:1,canal:'Referidos'},h:[]},
 {id:'S20',tipo:'vacante',emp:'',por:'sadae',f:D(-1),paso:0,est:'En curso',d:{pu:'DJ',sede:'AV',plazas:1,canal:'Redes sociales'},h:[h(D(-1)+' 17:30','sadae','Registró el requerimiento')]}];
 const pm=mesAdd(mesDe(HOY),-1);
 sol.push({id:'PL'+pm.replace('-',''),tipo:'pl',emp:'',por:'sistema',f:pm+'-25',paso:4,est:'Aprobada',d:{mes:pm},h:[h(pm+'-26 10:00','sadae','Envió a gerencia'),h(pm+'-27 09:00','ccastillo','Aprobó'),h(pm+'-28 16:00','sadae','Retorno del contador con AFP y quinta'),h(addD(pm+'-01',30)+' 12:00','ccastillo','Pago registrado')]});
 sol.push({id:'PL'+mesDe(HOY).replace('-',''),tipo:'pl',emp:'',por:'sistema',f:HOY,paso:0,est:'En curso',d:{mes:mesDe(HOY)},h:[]});
 const cand=[
 ['C01','Ximena Paz','S17','Entrevista','Reclutadora'],['C02','Gonzalo Ríos','S17','Preselección','Reclutadora'],['C03','Alexis Cueva','S17','Postulado','Reclutadora'],['C04','Brenda Solís','S17','Referencias','Reclutadora'],
 ['C05','Martín Lozano','S18','Postulado','Bolsa de empleo'],['C06','Rocío Aguirre','S18','Entrevista','Bolsa de empleo'],['C07','Yuri Mamani','S18','Descartado','Bolsa de empleo'],
 ['C08','Franco Benítez','S19','Seleccionado','Referidos'],['C09','Noemí Arce','S19','Preselección','Referidos'],['C10','Hans Medina','S17','Postulado','Reclutadora']
 ].map((c,i)=>({id:c[0],n:c[1],vac:c[2],et:c[3],canal:c[4],f:D(-15+i),tel:'9'+(70000000+i*1111111),nota:c[3]=='Entrevista'||c[3]=='Referencias'||c[3]=='Seleccionado'?[15,0,0,17,0,14,0,16][i]||15:'',mot:c[3]=='Descartado'?'No tiene disponibilidad nocturna':''}));
 const capn=[];
 emp.filter(e=>e.est=='Activo').forEach((e,i)=>CURSOS.forEach((c,j)=>{if(c.p!='all'&&!c.p.includes(e.pu))return;
  if(dd(e.ing,HOY)<30&&c.id!='IND')return;const r=rnd();if(r<0.12)return;
  capn.push({id:e.id+'_'+c.id,emp:e.id,cur:c.id,nota:r<0.2?11+Math.floor(rnd()*3):14+Math.floor(rnd()*6),f:addD(HOY,-10-Math.floor(rnd()*150))})}));
 const bol=emp.filter(e=>e.est=='Activo').map((e,i)=>({id:e.id+'_'+pm.replace('-',''),emp:e.id,mes:pm,conf:i%4==3?null:addD(pm+'-01',31+(i%4))}));
 const ruta=[
 ['m1','Módulo de salida o cese con motivo obligatorio','Módulos',1],['m2','Capacitaciones y evaluaciones (falta el cuadro de Raúl)','Módulos',1],['m3','Seguimiento y disciplina: RIT, sanciones, memos','Módulos',1],['m4','RC y puntos: definir puntos y sanciones','Módulos',0],['m5','Documentos de ingreso faltantes en el file','Módulos',1],['m6','Tarjeta de provisiones (CTS y gratificación)','Módulos',1],['m7','Botón «Devolver al Administrador» en planilla','Módulos',1],['m8','Campo de asignación familiar en la carga de personal','Módulos',1],['m9','Propinas: reglas de reparto','Módulos',0],
 ['a1','Base de datos central y usuarios con permisos reales','App real',0],['a2','Almacenamiento seguro de documentos','App real',0],['a3','Historial inalterable, respaldos e integración con el ERP','App real',0],['a4','Configurar régimen de Aviación y Hashi Toshi','App real',0],['a5','Presentación para el Directorio','App real',0],
 ['d1','Legalidad del RC y del descuento por descanso médico no validado','Con Diego (abogado)',0],['d2','Límites de la venta de vacaciones','Con Diego (abogado)',0],['d3','Descanso sustitutorio y pago doble del feriado','Con Diego (abogado)',0],['d4','Retención de 5 años de comprobantes','Con Diego (abogado)',0],['d5','Contratación modal y part time (menos de 4 h)','Con Diego (abogado)',0],['d6','RIT, propinas y sanciones','Con Diego (abogado)',0],['d7','Adaptación de 5 días: riesgo de simulación; usar periodo de prueba','Con Diego (abogado)',0],['d8','Formato de no aprobación (borrador)','Con Diego (abogado)',0],['d9','Plazo de conservación de CV descartados (Ley 29733)','Con Diego (abogado)',0],
 ['c1','Bono nocturno doble (≈ S/ 202.16)','Con el contador',0],['c2','Si el RC entra en la base del aporte','Con el contador',0],['c3','Si la venta de vacaciones entra en la base del aporte','Con el contador',0],['c4','Tabla de AFP vigente','Con el contador',0],
 ['p1','Tope de 20 días de descanso médico: año calendario o móvil','Por confirmar',0],['p2','Cómo se cuentan las 48 horas (con o sin refrigerio)','Por confirmar',0],['p3','Sobrepago de 1.ª quincena en ingresos y ceses a mitad de mes','Por confirmar',0],['p4','Permiso sin goce tratado como suspensión','Por confirmar',0],['p5','Feriados 2027 (hoy estimados)','Por confirmar',0],['p6','Garantía de 3 cambios por vacante','Por confirmar',0],['p7','Si Christopher solo lee los files o también sube y anula','Por confirmar',0],['p8','Reasignar permisos del Gerente General (julio 2027)','Por confirmar',0],
 ['q1','Motivos de las últimas bajas (¿se repite alguno?)','Qué averiguar',1],['q2','Costo y garantía exactos en el contrato con la reclutadora','Qué averiguar',0],['q3','Vacantes abiertas por local en los últimos 6 meses','Qué averiguar',0]
 ].map(r=>({id:r[0],t:r[1],g:r[2],v:!!r[3]}));
 return{emp,sol,cand,capn,bol,ruta,pz:[],tc:[],pub:[],mk:[],legal:LEGAL0.map(x=>({...x})),log:[]};
}

/* ========== Almacén: semilla + cambios (compartidos o locales) ========== */
const LSK='stragos_rrhh_v2';
const SEED=seed();
let OV={};try{OV=JSON.parse(localStorage.getItem(LSK))||{}}catch(e){OV={}}
let S={};let DB=null;let SYNC='local';
const clone=o=>JSON.parse(JSON.stringify(o));
function rebuild(){
 S={};Object.keys(SEED).forEach(k=>S[k]=clone(SEED[k]));
 Object.keys(OV).forEach(key=>{const i=key.indexOf('__');const col=key.slice(0,i),id=key.slice(i+2);if(!S[col])S[col]=[];
  const a=S[col],j=a.findIndex(x=>x.id==id),v=OV[key];
  if(v&&v._del){if(j>=0)a.splice(j,1)}else if(j>=0)a[j]=v;else a.push(v)});
 S.log.sort((a,b)=>a.t<b.t?1:-1);
 buildIdx();
}
function saveLocal(){try{localStorage.setItem(LSK,JSON.stringify(OV))}catch(e){}}
function put(col,rec,why){
 const key=col+'__'+rec.id;OV[key]=clone(rec);saveLocal();
 if(DB){try{DB.collection('rec').doc(key).set({c:col,i:rec.id,j:JSON.stringify(rec),t:Date.now()}).catch(()=>toast('No se pudo guardar en la base compartida; quedó en este navegador'))}catch(e){}}
 if(why)logA(why);
 rebuild();render();
}
function logA(txt){const r={id:uid('L'),t:ahora(),u:CU?CU.u:'—',a:txt};const key='log__'+r.id;OV[key]=r;saveLocal();
 if(DB){try{DB.collection('rec').doc(key).set({c:'log',i:r.id,j:JSON.stringify(r),t:Date.now()}).catch(()=>{})}catch(e){}}}
async function resetAll(){
 const keys=Object.keys(OV);OV={};saveLocal();
 if(DB){for(const k of keys){try{await DB.collection('rec').doc(k).delete()}catch(e){}}}
 rebuild();render();toast('Se restauraron los datos de ejemplo');
}
async function conectar(){
 try{
  if(!window.claude||!window.claude.use)return;
  const db=await window.claude.use('db');if(!db){SYNC='local';paintSync();return}
  DB=db;SYNC='wait';paintSync();
  const tm=setTimeout(()=>{if(SYNC=='wait'){SYNC='local';paintSync()}},10000);
  db.collection('rec').onSnapshot(snap=>{clearTimeout(tm);
   const m={};(snap.docs||[]).forEach(d=>{try{const x=d.data();m[d.id]=JSON.parse(x.j)}catch(e){}});
   if(snap.metadata&&snap.metadata.fromCache&&!(snap.docs||[]).length)return;
   OV=m;saveLocal();SYNC='on';rebuild();render();paintSync();
  },err=>{clearTimeout(tm);DB=null;SYNC='local';paintSync()});
 }catch(e){SYNC='local';paintSync()}
}
function paintSync(){const el=document.getElementById('sync');if(!el)return;
 el.className='sync '+(SYNC=='on'?'on':SYNC=='wait'?'':'off');
 el.textContent=SYNC=='on'?'Datos compartidos':SYNC=='wait'?'Conectando…':'Solo este navegador';
 el.title=SYNC=='on'?'Lo que registres lo ven los demás usuarios con acceso a esta página':'Sin base compartida: los cambios se guardan solo en este navegador';}

/* ========== Índices y cálculos ========== */
let EMP={};let LEG={};
function buildIdx(){EMP={};S.emp.forEach(e=>EMP[e.id]=e);LEG={};S.legal.forEach(l=>LEG[l.id]=+l.v);genMarcas()}
const pu=id=>{const b=PUESTOS.find(p=>p.id==id)||{id,n:id,a:'—',s:0,pl:{}};const o=(S.pz||[]).find(x=>x.id==id);return o?{...b,s:+o.s,pl:{...b.pl,...o.pl}}:b};
const activos=()=>S.emp.filter(e=>e.est=='Activo');
const enSede=e=>U.sede=='ALL'||e.sede==U.sede;
const esGer=e=>GER.includes(e.pu);
const NO_OP=['GG','GO','ADM','AA','ENC']; /* gerencia, administración y encargado de sede */
const esOper=e=>!!e&&!NO_OP.includes(e.pu);
const sueldo=e=>e.sueldo||pu(e.pu).s;
const hora=e=>!!pu(e.pu).hora;

/* Marcas del huellero: generadas de forma determinista + importadas */
const MK={};
function genMarcas(){
 Object.keys(MK).forEach(k=>delete MK[k]);
 let s2=777;const rr=()=>(s2=s2*16807%2147483647)/2147483647;
 S.emp.filter(e=>e.est=='Activo').forEach((e,ei)=>{
  const out={};
  for(let o=-45;o<=0;o++){const f=D(o);if(f<e.ing)continue;
   const ti=hm2m(e.ti);let tf=hm2m(e.tf);if(tf<=ti)tf+=1440;
   const r=rr(),r2=rr(),r3=rr();
   if(o==0){continue}
   let late=r<0.13?3+Math.floor(r2*24):-(1+Math.floor(r2*8));
   if(e.id=='E08'&&r<0.3)late=6+Math.floor(r2*15);
   let m=[ti+late,ti+240,ti+240+45-Math.floor(r3*4),tf+Math.floor(r3*9)];
   if(tf-ti<300)m=[ti+late,tf+Math.floor(r3*6)];
   let falta=r3<0.025||(e.id=='E22'&&o==-2)||(e.id=='E08'&&o==-2);
   if(r2>0.975&&!falta&&m.length==4)m=[m[0],m[1],m[3]];
   out[f]=falta?[]:m;
  }
  MK[e.id]=out;});
 S.mk.forEach(x=>{if(!MK[x.emp])MK[x.emp]={};MK[x.emp][x.f]=x.m});
}
/* Estado del día para una persona */
function vacEn(eid,f){return S.sol.some(s=>(s.tipo=='vac'||s.tipo=='vacGG')&&s.emp==eid&&s.d.mod!='Venta'&&s.est=='Aprobada'&&f>=s.d.ini&&f<addD(s.d.ini,s.d.dias))}
function dmEn(eid,f){const s=S.sol.find(s=>s.tipo=='dm'&&s.emp==eid&&s.est!='Rechazada'&&f>=s.d.ini&&f<addD(s.d.ini,s.d.dias));return s||null}
function suspEn(eid,f){return S.sol.some(s=>s.tipo=='memo'&&s.emp==eid&&s.d.dec=='Suspensión'&&s.d.fsusp&&f>=s.d.fsusp&&f<addD(s.d.fsusp,s.d.susp||1))}
function turnoDe(e,f){
 const c=S.tc.find(x=>x.id==e.id+'_'+f);if(c)return c.v;
 if(dow(f)==e.desc)return 'DESC';return e.ti+'-'+e.tf;
}
function justOk(eid,f){return S.sol.some(s=>s.tipo=='just'&&s.emp==eid&&s.d.fecha==f&&s.est=='Aprobada')}
function dia(e,f){
 if(f<e.ing)return{k:'na',t:'—'};
 if(vacEn(e.id,f))return{k:'vac',t:'Vacaciones'};
 const dm=dmEn(e.id,f);if(dm)return{k:'dm',t:dm.est=='Aprobada'?'Descanso médico':'DM por validar'};
 if(suspEn(e.id,f))return{k:'susp',t:'Suspensión'};
 const tv=turnoDe(e,f);if(tv=='DESC')return{k:'desc',t:'Descanso'};
 if(f>=HOY)return{k:'prog',t:'Programado',turno:tv};
 const m=(MK[e.id]||{})[f];const [a,b]=tv.split('-');const ti=hm2m(a);
 if(!m||!m.length){return justOk(e.id,f)?{k:'fj',t:'Falta justificada',turno:tv}:{k:'falta',t:'Falta',turno:tv,m:[]}}
 const late=Math.max(0,m[0]-ti-(LEG.tol||0));
 const inc=!(m.length==4||m.length==2);
 const j=justOk(e.id,f);
 if(inc)return{k:'inc',t:'Marca incompleta',m,late,turno:tv,j};
 if(late>0)return{k:'tard',t:'Tardanza '+late+' min',m,late:j?0:late,turno:tv,j};
 return{k:'ok',t:'Asistió',m,late:0,turno:tv};
}
function resumenAsis(e,desde,hasta){
 const r={prog:0,asis:0,falta:0,tard:0,min:0,inc:0,vac:0,dm:0,susp:0,fer:0,horas:0};
 for(let f=desde;f<=hasta&&f<HOY;f=addD(f,1)){const x=dia(e,f);
  if(['ok','tard','inc','falta','fj'].includes(x.k))r.prog++;
  if(['ok','tard','inc'].includes(x.k)){r.asis++;if(esFer(f))r.fer++;
   if(x.m&&x.m.length>=2){const sal=x.m[x.m.length-1],ent=x.m[0];r.horas+=Math.max(0,(sal-ent-(x.m.length==4?(x.m[2]-x.m[1]):0))/60)}}
  if(x.k=='falta')r.falta++;if(x.k=='tard'){r.tard++;r.min+=x.late}if(x.k=='inc'){r.inc++;r.min+=x.late||0}
  if(x.k=='vac')r.vac++;if(x.k=='dm')r.dm++;if(x.k=='susp')r.susp++;}
 return r;
}
/* Periodo de planilla: del 26 del mes anterior al 25 */
const ventana=m=>({de:mesAdd(m,-1)+'-26',a:m+'-25'});

/* Vacaciones */
function mesesEntre(a,b){const A=pd(a),B=pd(b);let m=(B.getFullYear()-A.getFullYear())*12+B.getMonth()-A.getMonth();if(B.getDate()<A.getDate())m--;return Math.max(0,m)}
function vacSaldo(e){
 const meses=mesesEntre(e.ing,HOY),anios=Math.floor(meses/12);
 const ap=S.sol.filter(s=>(s.tipo=='vac'||s.tipo=='vacGG')&&s.emp==e.id&&s.est=='Aprobada');
 const enc=S.sol.filter(s=>(s.tipo=='vac'||s.tipo=='vacGG')&&s.emp==e.id&&s.est=='En curso');
 const sum=(arr,mod)=>arr.filter(s=>mod?s.d.mod==mod:true).reduce((t,s)=>t+(+s.d.dias),0);
 const ganados=anios*30;
 const goz=e.vac.goz+sum(ap,'Gozadas'),ven=e.vac.ven+sum(ap,'Venta'),ade=e.vac.ade+sum(ap,'Adelanto');
 const comp=sum(enc);
 const pend=Math.max(0,ganados-goz-ven);
 const mesPer=meses-anios*12;
 const adelantable=Math.max(0,Math.floor(Math.min(30,mesPer*2.5))-ade);
 const vendAnio=sum(ap.filter(s=>s.d.mod=='Venta'&&s.f.slice(0,4)==HOY.slice(0,4)));
 const vendible=Math.max(0,Math.min(15-vendAnio,pend));
 const vence=anios>=1?addM(e.ing,12*(anios+1)):null;
 const vencidos=Math.max(0,pend-30);
 return{ganados,goz,ven,ade,pend,adelantable,vendible,vence,comp,vencidos,meses};
}
/* Descanso médico */
function dmAnio(eid,y){return S.sol.filter(s=>s.tipo=='dm'&&s.emp==eid&&s.est=='Aprobada'&&s.d.ini.slice(0,4)==y).reduce((t,s)=>t+(+s.d.dias),0)}

/* Planilla mensual */
function plFila(e,m){
 const w=ventana(m),b=sueldo(e),a=resumenAsis(e,w.de,w.a);
 const y=m.slice(0,4),tope=LEG.dmTope||20;
 let dDM=0,dDMdesc=0;
 S.sol.filter(s=>s.tipo=='dm'&&s.emp==e.id&&s.d.ini<=w.a&&addD(s.d.ini,s.d.dias)>w.de).forEach(s=>{
  let n=0;for(let i=0;i<s.d.dias;i++){const f=addD(s.d.ini,i);if(f>=w.de&&f<=w.a)n++}
  if(s.est=='Rechazada'||(s.est=='En curso'&&s.d.orig=='Particular'&&!s.d.citt))dDMdesc+=n;else dDM+=n});
 const prev=S.sol.filter(s=>s.tipo=='dm'&&s.emp==e.id&&s.est=='Aprobada'&&s.d.ini.slice(0,4)==y&&s.d.ini<w.de).reduce((t,s)=>t+(+s.d.dias),0);
 const dmEmp=Math.max(0,Math.min(dDM,tope-prev)),dmSub=dDM-dmEmp;
 const dVac=a.vac,dSusp=a.susp;
 const dias=Math.max(0,30-dVac-dDM-dSusp-dDMdesc);
 const asig=e.hijos>0?(LEG.asig||123):0;
 let rem,vacP,dmP,fal,tar,fer;
 if(hora(e)){rem=r2(a.horas*b);vacP=0;dmP=0;fal=0;tar=r2(a.min*b/60);fer=0}
 else{const dia1=b/30;rem=r2(dia1*dias);vacP=r2(dia1*dVac);dmP=r2(dia1*dmEmp);fal=r2(dia1*a.falta);tar=r2(dia1/8/60*a.min);fer=r2(dia1*2*a.fer)}
 const bruto=r2(rem+vacP+dmP+asig+fer-fal-tar);
 const tasa=(e.sis=='ONP'?(LEG.onp||13):(LEG.afp||11.372))/100;
 const ap=r2(bruto*tasa),neto=r2(bruto-ap);
 const q1=hora(e)?0:r2(b/2*(1-tasa));
 const adel=S.sol.filter(s=>s.tipo=='vac'&&s.emp==e.id&&s.est=='Aprobada'&&s.d.mod!='Gozadas'&&mesDe(s.h.length?s.h[s.h.length-1].t:s.f)==m).reduce((t,s)=>t+r2(b/30*s.d.dias),0);
 const q2=r2(neto-q1);
 const ess=r2(Math.max(bruto*(LEG.ess||9)/100,(LEG.rmv||1230)*(LEG.ess||9)/100));
 return{e,b,a,dias,dVac,dDM,dmEmp,dmSub,dSusp,dDMdesc,asig,rem,vacP,dmP,fal,tar,fer,bruto,tasa,ap,neto,q1,q2,adel,ess,costo:r2(bruto+ess)};
}
/* Provisiones */
function prov(e){
 const b=hora(e)?0:sueldo(e),asig=e.hijos>0?(LEG.asig||123):0;
 const gratiMes=r2((b+asig)/6),bonif=r2(gratiMes*0.09);
 const ctsMes=r2((b+asig+(b+asig)/6)/12);
 const m=+HOY.slice(5,7);
 const mG=m<=6?m:m-6; // meses desde ene o jul
 const mC=m>=11?m-10:m<=4?m+2:m-4; // meses desde nov o may
 const trab=Math.max(0,mesesEntre(e.ing,HOY));
 const y=HOY.slice(0,4),desdeG=e.ing>y+'-07-01'?e.ing:y+'-07-01';
 const mGr=Math.min(6,Math.max(0,mesesEntre(desdeG,addD(y+'-12-31',1))));
 return{b,asig,gratiMes,bonif,ctsMes,gratiAc:r2((gratiMes+bonif)*Math.min(mG,trab)),ctsAc:r2(ctsMes*Math.min(mC,trab)),mGr,gratiDic:r2((b+asig)*mGr/6*1.09)};
}

/* ========== Flujos de aprobación ========== */
const FL={
 vac:{n:'Vacaciones',p:[{t:'Acuerdo firmado',r:['AA','ADM']},{t:'Aprobación de gerencia',r:['GO','GG']},{t:'Pago por adelantado',r:['ADM']}]},
 vacGG:{n:'Vacaciones del Gerente General',p:[{t:'Decisión de la Junta de accionistas',r:['GO'],acta:true}]},
 turno:{n:'Cambio de turno',p:[{t:'Aprobación del Administrador',r:['ADM']}]},
 just:{n:'Justificación de marca',p:[{t:'Revisión del Administrador',r:['ADM','GO']}]},
 dm:{n:'Descanso médico',p:[{t:'Validación (origen y CITT)',r:['ADM','GO','GG']}]},
 memo:{n:'Memo o sanción',p:[{t:'Descargo del trabajador (48 h)',r:['SELF']},{t:'Decisión de gerencia',r:['GO','GG'],dec:true}]},
 cese:{n:'Salida o cese',p:[{t:'Aprobación de gerencia',r:['GO','GG']},{t:'Documentos y entrega de activos',r:['AA','ADM'],chk:true},{t:'Liquidación del contador',r:['ADM'],monto:true},{t:'Pago y cierre',r:['GO','GG']}]},
 vacante:{n:'Requerimiento de personal',p:[{t:'Aprobación de gerencia',r:['GO','GG']}]},
 pl:{n:'Planilla mensual',p:[{t:'Preparar y enviar a gerencia',r:['ADM']},{t:'Aprobación de gerencia',r:['GO','GG'],dev:true},{t:'Envío al contador y retorno (AFP y quinta)',r:['ADM']},{t:'Pago',r:['GO','GG']}]}};
const CHK_CESE=[['carta','Carta de renuncia o comunicación de término'],['activos','Entrega de uniforme, fotocheck y llaves'],['casillero','Casillero liberado'],['entrev','Entrevista de salida'],['treg','Baja en T-Registro (contador)'],['cert','Certificado de trabajo'],['cts','Constancia de cese para la CTS']];
function puede(s,u){
 if(!u||!['En curso','Devuelta'].includes(s.est))return false;
 const st=FL[s.tipo].p[s.paso];if(!st)return false;
 if(st.r.includes('SELF'))return u.emp==s.emp;
 if(!st.r.includes(u.rol))return false;
 if(s.emp&&s.emp==u.emp)return false;
 if(s.por==u.u&&s.tipo!='pl')return false;
 return true;
}
function pasosHTML(s){const p=FL[s.tipo].p;return '<div class="steps">'+p.map((x,i)=>{
 let c=i<s.paso||s.est=='Aprobada'||s.est=='Cerrada'?'done':i==s.paso?(s.est=='Rechazada'?'rej':'cur'):'';
 return '<span class="st '+c+'">'+esc(x.t)+'</span>'}).join('')+'</div>'}
function estTag(s){const k={'En curso':'ac','Aprobada':'ok','Cerrada':'ok','Rechazada':'bad','Devuelta':'warn'}[s.est]||'';return '<span class="tag '+k+'">'+esc(s.est=='Aprobada'&&s.tipo=='dm'?'Validado':s.est)+'</span>'}
function solTxt(s){const e=EMP[s.emp];const n=e?e.n:'';const d=s.d;
 switch(s.tipo){
 case 'vac':case 'vacGG':return n+' · '+d.mod+' · '+plural(+d.dias,'día','días')+(d.mod!='Venta'?' desde '+fdt(d.ini):'');
 case 'turno':return n+' cambia el turno del '+fdt(d.fecha)+' con '+(EMP[d.con]||{n:'—'}).n;
 case 'just':return n+' · '+d.cls+' del '+fdt(d.fecha)+' · '+d.mot;
 case 'dm':return n+' · '+plural(+d.dias,'día','días')+' desde '+fdt(d.ini)+' · '+d.orig+(d.citt?' con CITT':' sin CITT');
 case 'memo':return n+' · '+d.falta;
 case 'cese':return n+' · '+d.tipo+': '+d.mot+' · último día '+fdt(d.f);
 case 'vacante':return pu(d.pu).n+' · '+sedeN(d.sede)+' · '+plural(+d.plazas,'plaza','plazas');
 case 'pl':return 'Planilla de '+mesTxt(d.mes);}
 return s.tipo}
function avanzar(s,acc,com,extra){
 const st=FL[s.tipo].p[s.paso];const x=clone(s);x.h.push({t:ahora(),u:CU.u,a:acc,c:com||''});
 if(extra)Object.assign(x.d,extra);
 x.paso++;x.est=x.paso>=FL[s.tipo].p.length?(s.tipo=='cese'||s.tipo=='memo'?'Cerrada':'Aprobada'):'En curso';
 put('sol',x,FL[s.tipo].n+': '+acc+' · '+solTxt(s));
 if(x.est!='En curso')alTerminar(x);
}
function alTerminar(s){
 if(s.tipo=='cese'){const e=clone(EMP[s.emp]);e.est='Cesado';e.fin=s.d.f;e.cese={f:s.d.f,mot:s.d.mot,tipo:s.d.tipo,det:s.d.det,recon:s.d.recon,ent:!!(s.d.chk||{}).entrev,monto:s.d.monto};put('emp',e,'Cese cerrado: '+e.n)}
 if(s.tipo=='turno'){const a=EMP[s.emp],b=EMP[s.d.con];if(a&&b){const ta=turnoDe(a,s.d.fecha),tb=turnoDe(b,s.d.fecha);
  put('tc',{id:a.id+'_'+s.d.fecha,emp:a.id,f:s.d.fecha,v:tb});put('tc',{id:b.id+'_'+s.d.fecha,emp:b.id,f:s.d.fecha,v:ta})}}
 if(s.tipo=='vacGG'&&s.d.acta){const e=clone(EMP[s.emp]);e.docs['acta_'+s.id]={f:HOY,arch:s.d.acta,por:CU.u,nombre:'Acta de Junta de accionistas'};put('emp',e)}
}
function rechazar(s,com){const x=clone(s);x.h.push({t:ahora(),u:CU.u,a:'Rechazó',c:com||''});x.est='Rechazada';put('sol',x,FL[s.tipo].n+': rechazada · '+solTxt(s))}
function devolver(s,com){const x=clone(s);x.h.push({t:ahora(),u:CU.u,a:'Devolvió al Administrador',c:com||''});x.paso=0;x.est='Devuelta';put('sol',x,'Planilla devuelta al Administrador')}
function nuevaSol(tipo,emp,d,txt){const s={id:uid('S'),tipo,emp,por:CU.u,f:HOY,paso:0,est:'En curso',d,h:[{t:ahora(),u:CU.u,a:txt||'Solicitó',c:''}]};put('sol',s,FL[tipo].n+': nueva · '+solTxt(s));return s}
const bandeja=()=>CU?S.sol.filter(s=>puede(s,CU)):[];
