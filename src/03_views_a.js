
/* ========== Estado de interfaz y sesión ========== */
let CU=null;
let U={view:'panel',sede:'ALL',sel:null,tab:'datos',q:'',fa:'',fest:'Activo',wk:0,plm:mesDe(HOY),pt:'pre',rt:'vac',vf:'',at:'res',ad:D(-1),ae:'',pt2:'res',ct:'mat',dt:'memos'};
const VIEWS=[
 ['panel','Panel','General',['AA','ADM','GO','GG']],
 ['bandeja','Bandeja de aprobaciones','General',['AA','ADM','GO','GG']],
 ['portal','Mi portal','General',['OP','AA','ADM','GO','GG']],
 ['personal','Personal y file','Personas',['AA','ADM','GO','GG']],
 ['puestos','Puestos y plazas','Personas',['ADM','GO','GG']],
 ['recl','Reclutamiento e ingreso','Atracción',['ADM','GO','GG']],
 ['turnos','Turnos','Tiempo',['AA','ADM','GO','GG']],
 ['asis','Asistencia y huellero','Tiempo',['AA','ADM','GO','GG']],
 ['vac','Vacaciones','Tiempo',['AA','ADM','GO','GG']],
 ['dm','Descansos médicos','Tiempo',['AA','ADM','GO','GG']],
 ['planilla','Planilla mensual','Compensación',['ADM','GO','GG']],
 ['boletas','Boletas','Compensación',['AA','ADM','GO','GG']],
 ['prov','Provisiones CTS y gratificación','Compensación',['ADM','GO','GG']],
 ['capac','Capacitaciones y evaluaciones','Desarrollo',['AA','ADM','GO','GG']],
 ['disc','Disciplina y reconocimientos','Relaciones laborales',['ADM','GO','GG']],
 ['contratos','Contratos y renovaciones','Relaciones laborales',['ADM','GO','GG']],
 ['ceses','Salida o cese','Salida',['ADM','GO','GG']],
 ['sunafil','Cumplimiento SUNAFIL','Control',['ADM','GO','GG']],
 ['reportes','Reportes del 12 y 25','Control',['ADM','GO','GG']],
 ['config','Configuración','Control',['ADM','GO','GG']],
 ['ruta','Hoja de ruta','Control',['ADM','GO','GG']]];
const misVistas=()=>CU?VIEWS.filter(v=>v[3].includes(CU.rol)):[];
const tiene=id=>misVistas().some(v=>v[0]==id);
const rolIs=(...r)=>CU&&r.includes(CU.rol);
function verFile(e){if(!CU||!e)return false;if(CU.emp==e.id)return true;if(CU.rol=='GG')return true;if(e.pu=='GG')return false;return rolIs('AA','ADM','GO')}
function verSueldo(e){if(!CU||!e)return false;if(CU.emp==e.id)return true;if(esGer(e))return CU.rol=='GG';return rolIs('ADM','GO','GG')}
const verSalud=()=>rolIs('ADM','GO','GG');
const userDe=id=>USERS.find(u=>u.u==id);
const nomU=id=>{const u=userDe(id);return u?(EMP[u.emp]||{n:id}).n:id};

/* ========== Componentes ========== */
const tag=(t,k)=>'<span class="tag '+(k||'')+'">'+esc(t)+'</span>';
function tbl(heads,rows,cls){
 const H=heads.map(h=>typeof h=='string'?{t:h}:h);
 return '<div class="scroll'+(/fix/.test(cls||'')?' fix':'')+'"><table class="'+(cls||'')+'"><thead><tr>'+H.map(h=>'<th class="'+(h.n?'n':'')+'">'+esc(h.t)+'</th>').join('')+'</tr></thead><tbody>'+
 (rows.length?rows.map(r=>(r.tot?'<tr class="tot">':'<tr>')+(r.c||r).map((c,i)=>'<td data-l="'+esc(H[i]?H[i].t:'')+'" class="'+(H[i]&&H[i].n?'n':'')+'">'+(c??'')+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+H.length+'"><div class="empty">Sin registros para este filtro.</div></td></tr>')+'</tbody></table></div>'}
const tabs=(key,list)=>'<div class="tabs" role="tablist">'+list.map(([k,t])=>'<button role="tab" data-act="tab" data-k="'+key+'" data-v="'+k+'" aria-selected="'+(U[key]==k)+'">'+esc(t)+'</button>').join('')+'</div>';
const kpi=(l,v,d,dk,go)=>(go=go&&tiene(go)?go:null,go?'<button type="button" class="kpi go" data-act="go" data-v="'+go+'" title="Ver el detalle en su módulo">':'<div class="kpi">')+'<div class="l">'+esc(l)+(go?' <span class="arr" aria-hidden="true">→</span>':'')+'</div><div class="big">'+v+'</div>'+(d?'<div class="d '+(dk||'eq')+'">'+d+'</div>':'')+(go?'</button>':'</div>');
const empBtn=e=>e?(verFile(e)?'<a href="#personal" data-act="file" data-id="'+e.id+'">'+esc(e.n)+'</a>':esc(e.n)):'—';
const opt=(v,t,sel)=>'<option value="'+esc(v)+'"'+(String(sel)==String(v)?' selected':'')+'>'+esc(t)+'</option>';
const empOpts=(list,sel)=>list.map(e=>opt(e.id,e.n+' · '+pu(e.pu).n,sel)).join('');
const meter=(p,k)=>'<div class="meter" title="'+Math.round(p)+' %"><i class="'+(k||'')+'" style="width:'+Math.max(0,Math.min(100,p))+'%"></i></div>';
function docsReq(e){const p=pu(e.pu);return DOCS.map(d=>d[0]).filter(k=>{
 if(k=='antec')return['SEG','CAJ'].includes(e.pu);if(k=='hijos')return e.hijos>0;
 if(k=='carne')return['Salón','Cocina','Barra','Caja','Limpieza'].includes(p.a);return true})}
function docEst(e,k){const d=e.docs[k];if(!d||d.anul)return{k:'bad',t:'Falta'};if(d.v&&d.v<HOY)return{k:'bad',t:'Vencido'};if(d.v&&dd(HOY,d.v)<=30)return{k:'warn',t:'Vence '+fd(d.v)};return{k:'ok',t:'Vigente'}}
function docsPct(e){const r=docsReq(e);const ok=r.filter(k=>docEst(e,k).k!='bad').length;return{ok,tot:r.length,p:r.length?ok/r.length*100:100}}
function modal(t,html){document.getElementById('dlgT').textContent=t;document.getElementById('dlgB').innerHTML=html;const d=document.getElementById('dlg');if(!d.open)d.showModal();const f=d.querySelector('input,select,textarea');if(f)f.focus()}
function cerrar(){const d=document.getElementById('dlg');if(d.open)d.close()}
function confirmar(txt,fn){modal('Confirmar','<p>'+esc(txt)+'</p><div class="row"><button class="btn" data-act="okc">Sí, continuar</button><button class="btn g" data-act="close">Cancelar</button></div>');PEND=fn}
let PEND=null;
let TT=null;function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(TT);TT=setTimeout(()=>t.classList.remove('on'),2600)}
async function bajar(nombre,hojas){
 try{
  if(!window.XLSX){toast('La librería de Excel no cargó');return}
  const wb=XLSX.utils.book_new();hojas.forEach(([n,aoa])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),n.slice(0,30)));
  const buf=XLSX.write(wb,{bookType:'xlsx',type:'array'});
  const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
  if(dl){await dl.save({filename:nombre,data:new Blob([buf])});toast('Archivo listo: '+nombre);logA('Descargó '+nombre);return}
  const csv=hojas[0][1].map(r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(';')).join('\n');
  await navigator.clipboard.writeText(csv);toast('La descarga no está disponible aquí: se copió la tabla como CSV');
 }catch(e){toast(e&&e.code=='declined'?'Descarga cancelada':'No se pudo generar el archivo')}
}

/* ========== Alertas e hitos ========== */
function alertas(){
 const A=[];const act=activos().filter(enSede);
 const sinCarne=[];
 const ceseEnCurso=id=>S.sol.some(s=>s.tipo=='cese'&&s.emp==id&&s.est=='En curso');
 act.forEach(e=>{
  if(e.fin&&!ceseEnCurso(e.id)){const n=dd(HOY,e.fin);if(n>=0&&n<=30)A.push({s:n<=15?'bad':'warn',t:'Contrato de '+e.n+' vence el '+fd(e.fin),d:'Decidir renovación ('+plural(n,'día','días')+')',v:'contratos',o:n})}
  const fp=addM(e.ing,3),np=dd(HOY,fp);if(np>=0&&np<=30)A.push({s:'warn',t:'Fin del periodo de prueba de '+e.n+' el '+fd(fp),d:'Evaluar continuidad antes de esa fecha',v:'contratos',o:np});
  if(docsReq(e).includes('carne')){const c=e.docs.carne;
   if(!c&&dd(e.ing,HOY)>7)sinCarne.push(e);
   else if(c&&c.v<HOY)A.push({s:'bad',t:'Carné de sanidad de '+e.n+' vencido',d:'Venció el '+fdt(c.v),v:'personal',id:e.id,o:2});
   else if(c&&dd(HOY,c.v)<=20)A.push({s:'warn',t:'Carné de sanidad de '+e.n+' vence el '+fd(c.v),d:'Programar renovación',v:'personal',id:e.id,o:dd(HOY,c.v)});}
  const dm=dmAnio(e.id,HOY.slice(0,4)),tp=LEG.dmTope||20;if(dm>=tp-5)A.push({s:dm>=tp?'bad':'warn',t:e.n+' lleva '+dm+' de '+tp+' días de descanso médico en el año',d:dm>=tp?'Desde aquí paga EsSalud (subsidio)':'Cerca del tope que cubre la empresa',v:'dm',o:5});
  const vs=vacSaldo(e);if(vs.vencidos>0)A.push({s:'bad',t:e.n+' acumula '+vs.pend+' días de vacaciones pendientes',d:'Más de un periodo sin gozar: riesgo de indemnización vacacional',v:'vac',o:3});
 });
 if(sinCarne.length>2)A.push({s:'bad',t:plural(sinCarne.length,'persona','personas')+' sin carné de sanidad',d:sinCarne.map(e=>e.n).join(', ')+'. Plazo de 1 semana desde el ingreso',v:'sunafil',o:1});else sinCarne.forEach(e=>A.push({s:'bad',t:e.n+' no tiene carné de sanidad',d:'Plazo de 1 semana desde el ingreso vencido',v:'personal',id:e.id,o:1}));
 const sinCore=act.filter(e=>['contrato','treg','boletaD','rit'].some(k=>docEst(e,k).k=='bad'));
 if(sinCore.length)A.push({s:'warn',t:plural(sinCore.length,'persona','personas')+' con documentos obligatorios faltantes',d:sinCore.slice(0,4).map(e=>e.n).join(', ')+(sinCore.length>4?'…':''),v:'sunafil',o:6});
 const m=+HOY.slice(5,7),d=+HOY.slice(8,10);
 if((m==12||m==7)&&d<=15){const tot=act.reduce((t,e)=>t+prov(e).gratiDic,0);A.push({s:'bad',t:'Pagar la gratificación de '+(m==12?'diciembre':'julio')+' hasta el 15/'+pad(m),d:'Monto estimado '+s0(tot)+' con bonificación del 9 %',v:'prov',o:0})}
 S.sol.filter(s=>s.tipo=='dm'&&s.est=='En curso').forEach(s=>{const e=EMP[s.emp];if(e&&enSede(e))A.push({s:'warn',t:'Descanso médico de '+e.n+' por validar',d:s.d.orig+(s.d.citt?' con CITT':' sin CITT: si no se valida, se descuenta'),v:'dm',o:4})});
 S.sol.filter(s=>s.tipo=='just'&&s.est=='En curso').forEach(s=>{const e=EMP[s.emp];if(e&&enSede(e))A.push({s:'info',t:'Justificación de '+e.n+' por revisar',d:s.d.cls+' del '+fd(s.d.fecha),v:'asis',o:7})});
 S.sol.filter(s=>s.tipo=='memo'&&s.est=='En curso'&&s.paso==0&&dd(s.f,HOY)>=2).forEach(s=>{const e=EMP[s.emp];if(e&&enSede(e))A.push({s:'warn',t:'Memo a '+e.n+' sin descargo en 48 h',d:'Pasar a decisión de gerencia',v:'disc',o:6})});
 const pl=S.sol.find(s=>s.id=='PL'+mesDe(HOY).replace('-',''));if(pl&&pl.est=='Devuelta')A.push({s:'warn',t:'La planilla del mes fue devuelta al Administrador',d:(pl.h[pl.h.length-1]||{}).c||'',v:'planilla',o:2});
 const bajas=act.length;const tot=activos().length;if(U.sede=='ALL'&&tot>=20)A.push({s:'info',t:'Con '+tot+' trabajadores corresponde Comité de SST',d:'Ley 29783: desde 20 trabajadores (paritario)',v:'sunafil',o:9});
 const reprob=S.capn.filter(c=>c.nota<(LEG.nota||14)&&EMP[c.emp]&&EMP[c.emp].est=='Activo'&&enSede(EMP[c.emp])).length;if(reprob)A.push({s:'info',t:plural(reprob,'evaluación desaprobada','evaluaciones desaprobadas')+' por reprogramar',d:'Nota mínima '+(LEG.nota||14),v:'capac',o:8});
 const ord={bad:0,warn:1,info:2};return A.sort((a,b)=>ord[a.s]-ord[b.s]||a.o-b.o);
}
function hitos(){
 const H=[];for(let o=0;o<=31;o++){const f=D(o),d=+f.slice(8,10),m=+f.slice(5,7);
  if(d==12)H.push([f,'Reporte del 12 (asistencia y capacitación)']);
  if(d==15)H.push([f,(m==12||m==7)?'Pago de quincena y gratificación':'Pago de 1.ª quincena']);
  if(d==25)H.push([f,'Corte de asistencia y reporte del 25']);
  if(addD(f,1).slice(8,10)=='01')H.push([f,'Pago de fin de mes y boletas']);
  const fe=esFer(f);if(fe)H.push([f,'Feriado: '+fe[1]]);
  if(m==5&&d==15||m==11&&d==15)H.push([f,'Depósito de CTS']);}
 return H.slice(0,8);
}
const bajasMes=m=>S.emp.filter(e=>e.cese&&mesDe(e.cese.f)==m&&enSede(e));
/* Rotación = bajas del mes ÷ dotación promedio del mes ((inicio + cierre) / 2) × 100 */
const dotEn=f=>S.emp.filter(e=>enSede(e)&&e.ing&&e.ing<=f&&(!e.cese||e.cese.f>f)).length;
const finMes=m=>{const f=addD(mesAdd(m,1)+'-01',-1);return f>HOY?HOY:f};
const dotIni=m=>dotEn(addD(m+'-01',-1));
const dotProm=m=>(dotIni(m)+dotEn(finMes(m)))/2;
const rotMes=m=>{const d=dotProm(m);return d?bajasMes(m).length/d*100:0};
const META_ROT=6.25;
const META_DOT=80; /* meta de cobertura de plazas: personas activas ÷ plazas aprobadas */

/* ========== Acceso ========== */
function vLogin(err){
 const dots=Array.from({length:32},(_,i)=>'<i class="'+([5,13,19,26].includes(i)?'e':[9,22].includes(i)?'h':'')+'"></i>').join('');
 return '<div class="login"><section class="lp"><div class="brand" style="padding:0"><div class="logo">S</div><div><b>Stragos</b><small>Gestión de personas</small></div></div>'+
 '<div><h1>Todo el equipo de Ucello y Aviación en un solo lugar</h1><p>Turnos, asistencia, planilla, vacaciones, ingresos y salidas, con aprobaciones por rol y alertas antes de que algo venza.</p></div>'+
 '<div><div class="lmap" aria-hidden="true">'+dots+'</div><p class="sm" style="margin-top:10px">Prototipo con datos ficticios. No ingreses datos reales.</p></div></section>'+
 '<section class="lf"><h2>Ingresar</h2><form data-form="login"><div class="fld" style="margin-bottom:10px"><label for="lu">Usuario</label><input id="lu" name="u" autocomplete="username" required></div>'+
 '<div class="fld" style="margin-bottom:12px"><label for="lpin">PIN</label><input id="lpin" name="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="current-password" required></div>'+
 (err?'<div class="note b">'+esc(err)+'</div>':'')+'<button class="btn" style="width:100%">Entrar</button></form>'+
 '<p class="sm mu" style="margin:18px 0 0">Usuarios de prueba (toca uno para completar el usuario; el PIN se muestra solo en esta demo):</p><div class="users">'+
 USERS.map(u=>'<button type="button" data-act="pick" data-u="'+u.u+'">'+esc((SEED.emp.find(e=>e.id==u.emp)||{}).n||u.u)+'<small>'+esc(R[u.rol])+' · PIN '+u.pin+'</small></button>').join('')+'</div></section></div>';
}

/* ========== Marco ========== */
function shell(body){
 const vs=misVistas();let g='';const bc=bandeja().length;
 const nav=vs.map(v=>{let h='';if(v[2]!=g){g=v[2];h='<div class="ng">'+esc(g)+'</div>'}
  return h+'<button data-act="go" data-v="'+v[0]+'"'+(U.view==v[0]?' aria-current="page"':'')+'><span>'+esc(v[1])+'</span>'+(v[0]=='bandeja'&&bc?'<span class="cnt">'+bc+'</span>':'')+'</button>'}).join('');
 const e=EMP[CU.emp]||{n:CU.u};
 const th={auto:'Tema: auto',light:'Tema: claro',dark:'Tema: oscuro'}[THEME];
 return '<div class="app"><nav id="nav" aria-label="Módulos"><div class="brand"><div class="logo">S</div><div><b>Stragos</b><small>Gestión de personas</small></div></div>'+nav+'</nav><main>'+
 '<div class="top"><button class="btn g s menu" data-act="menu" aria-label="Abrir menú">Menú</button>'+
 (rolIs('OP')?'<span class="grow"></span>':'<label class="fld" style="flex-direction:row;align-items:center;gap:8px"><span class="hide-s">Sede</span><select id="fsede" data-ch="sede">'+opt('ALL','Todas las sedes',U.sede)+SEDES.map(s=>opt(s.id,s.n,U.sede)).join('')+'</select></label><span class="grow"></span>')+
 '<span id="sync" class="sync"></span><button class="btn g s" data-act="theme" title="Cambiar tema">'+th+'</button>'+
 '<span class="chip"><span class="av">'+esc(ini(e.n))+'</span><span class="nm sm"><b>'+esc(e.n)+'</b><br><span class="mu">'+esc(R[CU.rol])+'</span></span></span><button class="btn g s" data-act="logout">Salir</button></div>'+
 '<div class="view" id="view">'+body+'</div></main></div>';
}
let THEME='auto';try{THEME=localStorage.getItem('stragos_theme')||'auto'}catch(e){}
function applyTheme(){const r=document.documentElement;if(THEME=='auto')delete r.dataset.theme;else r.dataset.theme=THEME}

/* ========== Panel ========== */
function vPanel(){
 const act=activos().filter(enSede);
const plazas=PUESTOS.reduce((t,p)=>t+(U.sede=='ALL'?(pu(p.id).pl.UC||0)+(pu(p.id).pl.AV||0):(pu(p.id).pl[U.sede]||0)),0);
 const cob=plazas?act.length/plazas*100:0;
 const m0=mesDe(HOY),m1=mesAdd(m0,-1),m2=mesAdd(m0,-2);
 const meses=[5,4,3,2,1,0].map(k=>mesAdd(m0,-k));
 const bm=meses.map(m=>bajasMes(m).length);
 const b1=bajasMes(m1).length,b2=bajasMes(m2).length;
 const a14=act.map(e=>resumenAsis(e,D(-14),D(-1)));
 const prog=a14.reduce((t,r)=>t+r.prog+r.dm,0),aus=a14.reduce((t,r)=>t+r.falta+r.dm,0);
 const a28=act.map(e=>resumenAsis(e,D(-28),D(-15)));
 const prog2=a28.reduce((t,r)=>t+r.prog+r.dm,0),aus2=a28.reduce((t,r)=>t+r.falta+r.dm,0);
 const pA=prog?aus/prog*100:0,pA2=prog2?aus2/prog2*100:0;
 const w=ventana(m0),aw=act.map(e=>resumenAsis(e,w.de,w.a));const tmin=aw.reduce((t,r)=>t+r.min,0),tper=aw.filter(r=>r.min>0).length;
 const vis=act.filter(e=>!esGer(e)||CU.rol=='GG');
 const costo=vis.reduce((t,e)=>t+plFila(e,m0).costo,0),costo1=vis.reduce((t,e)=>t+plFila(e,m1).costo,0);
 const bc=bandeja().length,abiertas=S.sol.filter(s=>['En curso','Devuelta'].includes(s.est)).length;
 const al=alertas();const urg=al.filter(a=>a.s=='bad').length;
 const mot={};S.emp.filter(e=>e.cese&&meses.includes(mesDe(e.cese.f))&&enSede(e)).forEach(e=>{mot[e.cese.mot]=mot[e.cese.mot]||{n:0,t:e.cese.tipo};mot[e.cese.mot].n++});
 const motL=Object.entries(mot).sort((a,b)=>b[1].n-a[1].n);const totB=bm.reduce((a,b)=>a+b,0);
 const titulo=b1>2?'La rotación sigue sobre la meta: '+b1+' bajas en '+MES[+m1.slice(5)-1]+' frente a 2 esperadas':urg?'Hay '+plural(urg,'alerta urgente','alertas urgentes')+' por atender hoy':'El equipo está completo y en regla';
 const sub=(U.sede=='ALL'?'Ucello y Aviación':sedeN(U.sede))+' · corte al '+fdt(HOY)+(motL.length?' · Principal motivo de baja en 6 meses: '+motL[0][0].toLowerCase()+' ('+motL[0][1].n+' de '+totB+')':'');
 const k=[
  kpi('Dotación activa',(cob<META_DOT?'<span style="color:var(--bad)">'+act.length+'</span>':act.length)+' <span class="mu sm">/ '+plazas+'</span>',Math.round(cob)+' % de plazas cubiertas · meta '+META_DOT+' %'+(cob<META_DOT?' · bajo la meta':''),cob<META_DOT?'up':'dn','puestos'),
  kpi('Bajas del mes anterior',String(b1)+' <span class="mu sm">· rotación '+rotMes(m1).toFixed(1)+' %</span>',(b1-b2>=0?'+':'')+(b1-b2)+' frente a '+MESC[+m2.slice(5)-1]+' · meta '+String(META_ROT).replace('.',',')+' % al mes',rotMes(m1)>META_ROT?'up':'dn','ceses'),
  kpi('Ausentismo, 14 días',pA.toFixed(1)+' %',Math.abs(pA-pA2)<0.05?'igual que la quincena previa':(pA-pA2>0?'+':'−')+Math.abs(pA-pA2).toFixed(1)+' pts frente a la quincena previa',Math.abs(pA-pA2)<0.05?'eq':pA>pA2?'up':'dn','asis'),
  kpi('Tardanza en el periodo',tmin+' min',plural(tper,'persona','personas')+' desde el '+fd(w.de),tmin>120?'up':'eq','asis'),
  kpi('Costo laboral del mes',s0(costo),(costo>=costo1?'+':'−')+s0(Math.abs(costo-costo1))+' vs '+MESC[+m1.slice(5)-1]+(CU.rol=='GG'?'':' · sin gerencia'),'eq','planilla'),
  kpi('Pendientes por aprobar',String(bc),abiertas+' solicitudes en curso en total','eq','bandeja')].join('');
 const mx=Math.max(3,...bm);
 const bars='<div class="bars"><div class="meta" style="bottom:'+(2/mx*100)+'%"><span>Meta 2</span></div>'+bm.map((v,i)=>'<div class="c"><span class="v">'+v+'</span><div class="b'+(v>2?' hi':'')+'" style="height:'+(v/mx*100)+'%"></div></div>').join('')+'</div><div class="bx">'+meses.map(m=>'<span>'+MESC[+m.slice(5)-1]+'</span>').join('')+'</div>';
 const mm=motL.length?Math.max(...motL.map(x=>x[1].n)):1;
 const motH=motL.length?motL.map(([n,x])=>'<div class="hb"><span>'+esc(n)+'</span><span class="t"><i class="'+(x.t=='Involuntario'?'v':'')+'" style="width:'+(x.n/mm*100)+'%"></i></span><b class="n" style="text-align:right">'+x.n+'</b></div>').join('')+'<div class="legend"><span><i style="background:var(--ac)"></i>Voluntario</span><span><i style="background:#e8553d"></i>Involuntario</span></div>':'<div class="empty">Sin bajas en el periodo.</div>';
 const sedes=SEDES.filter(s=>U.sede=='ALL'||s.id==U.sede);
 const ceseC=id=>S.sol.some(s=>s.tipo=='cese'&&s.emp==id&&s.est=='En curso');
 const mapa=sedes.map(sd=>{const ps=activos().filter(e=>e.sede==sd.id);const pl=PUESTOS.reduce((t,p)=>t+(pu(p.id).pl[sd.id]||0),0);
  const rows=AREAS.map(a=>{const pp=PUESTOS.filter(p=>p.a==a&&(pu(p.id).pl[sd.id]||0)>0);if(!pp.length&&!ps.some(e=>pu(e.pu).a==a))return '';
   let seats='';pp.forEach(p=>{const gente=ps.filter(e=>e.pu==p.id);gente.forEach(e=>{
     const hoy=dia(e,HOY);let c='';let st='';if(ceseC(e.id)){c='bad';st='cese en curso'}else if(hoy.k=='vac'||hoy.k=='dm'){c='info';st=hoy.t.toLowerCase()}else if(e.fin&&dd(HOY,e.fin)<=30){c='warn';st='contrato vence '+fd(e.fin)}
     seats+='<button class="seat '+c+'" '+(verFile(e)?'data-act="file" data-id="'+e.id+'"':'')+' title="'+esc(e.n+' · '+p.n+(st?' · '+st:''))+'" aria-label="'+esc(e.n+', '+p.n+(st?', '+st:''))+'">'+esc(ini(e.n))+'</button>'});
    for(let i=gente.length;i<(pu(p.id).pl[sd.id]||0);i++)seats+='<span class="seat v" title="'+esc('Plaza vacante: '+p.n)+'">+</span>'});
   return '<div class="area"><span>'+esc(a)+'</span><div class="seats">'+seats+'</div></div>'}).join('');
  return '<div class="sede"><h3><span>'+esc(sd.n)+'</span><span class="mu sm">'+ps.length+' de '+pl+' plazas</span></h3>'+rows+'</div>'}).join('');
 const alH=al.length?al.slice(0,9).map(a=>'<div class="li"><span class="dot '+a.s+'"></span><div class="grow"><b class="sm" style="display:block">'+esc(a.t)+'</b><span class="mu sm">'+esc(a.d)+'</span></div><button class="btn g s" data-act="go" data-v="'+a.v+'"'+(a.id?' data-id="'+a.id+'"':'')+'>Ver</button></div>').join('')+(al.length>9?'<p class="sm mu" style="margin-top:8px">'+(al.length-9)+' alertas más en sus módulos.</p>':''):'<div class="empty">Sin alertas.</div>';
 let comp='';
 if(U.sede=='ALL'){comp='<div class="card"><h2>Comparativo por sede</h2>'+tbl(['Sede',{t:'Dotación',n:1},{t:'Cobertura',n:1},{t:'Ausentismo 14 d',n:1},{t:'Tardanza (min)',n:1},{t:'Bajas 6 meses',n:1},{t:'Costo del mes',n:1}],SEDES.map(sd=>{
  const ps=activos().filter(e=>e.sede==sd.id),pl=PUESTOS.reduce((t,p)=>t+(pu(p.id).pl[sd.id]||0),0);
  const r=ps.map(e=>resumenAsis(e,D(-14),D(-1)));const pg=r.reduce((t,x)=>t+x.prog+x.dm,0),au=r.reduce((t,x)=>t+x.falta+x.dm,0);
  const tm=ps.reduce((t,e)=>t+resumenAsis(e,w.de,w.a).min,0);const b6=S.emp.filter(e=>e.cese&&e.sede==sd.id&&meses.includes(mesDe(e.cese.f))).length;
  const cs=ps.filter(e=>!esGer(e)||CU.rol=='GG').reduce((t,e)=>t+plFila(e,m0).costo,0);
  return [esc(sd.n),ps.length+' / '+pl,Math.round(ps.length/pl*100)+' %',(pg?au/pg*100:0).toFixed(1)+' %',tm,b6,s0(cs)]}),'stack')+'</div>'}
 const pend={};S.sol.filter(s=>['En curso','Devuelta'].includes(s.est)).forEach(s=>{pend[s.tipo]=(pend[s.tipo]||0)+1});
 const pendH=Object.keys(pend).length?Object.entries(pend).map(([t,n])=>'<div class="hb"><span>'+esc(FL[t].n)+'</span><span class="t"><i style="width:'+(n/Math.max(...Object.values(pend))*100)+'%"></i></span><b style="text-align:right">'+n+'</b></div>').join(''):'<div class="empty">Nada en curso.</div>';
 return '<h1>'+esc(titulo)+'</h1><p class="lead">'+esc(sub)+'</p><div class="kpis">'+k+'</div>'+(rolIs('GO','GG')&&U.sede=='ALL'?(()=>{const ns=S.emp.filter(e=>e.simPrev).length;return '<div class="card" style="margin-bottom:14px"><h2>Simulación para la exposición</h2><p class="sm mu" style="margin:0 0 10px">'+(ns?'Hay '+ns+' ceses simulados. La cobertura está en '+Math.round(cob)+' % (meta '+META_DOT+' %). Si cayó bajo la meta, Supabase avisó a Make y Make envió el correo de alerta.':'Registra 5 ceses de prueba de una vez. Si la cobertura cae bajo la meta de '+META_DOT+' %, Supabase avisa a Make y Make envía un correo de alerta a gerencia.')+'</p><div class="row">'+(ns?'<button class="btn" data-act="simUndo">Deshacer la simulación</button>':'<button class="btn r" data-act="simCes">Simular 5 ceses</button>')+'</div></div>'})():'')+
 '<div class="gmap" style="margin-bottom:14px"><div class="card"><h2>Mapa de dotación hoy</h2><div class="'+(sedes.length>1?'g2':'')+'">'+mapa+'</div><div class="legend"><span><i style="background:var(--ac)"></i>En plantilla</span><span><i style="border:2px dashed var(--mu)"></i>Plaza vacante</span><span><i style="background:var(--info)"></i>Vacaciones o DM hoy</span><span><i style="box-shadow:0 0 0 3px var(--warn) inset"></i>Contrato vence en 30 días</span><span><i style="box-shadow:0 0 0 3px var(--bad) inset"></i>Cese en curso</span></div></div>'+
 '<div class="card"><h2>Alertas ('+al.length+')</h2><div class="list">'+alH+'</div></div></div>'+
 '<div class="g3" style="margin-bottom:14px"><div class="card"><h2>Bajas por mes</h2>'+bars+'<p class="sm mu" style="margin:8px 0 0">'+totB+' bajas en 6 meses; '+bm.filter(v=>v>2).length+' meses sobre la meta. Rotación mensual promedio: '+(meses.reduce((t,m)=>t+rotMes(m),0)/6).toFixed(1)+' % sobre la dotación promedio de cada mes.</p></div><div class="card"><h2>Motivos de baja, 6 meses</h2>'+motH+'</div>'+
 '<div class="card"><h2>Próximos hitos</h2><div class="list">'+hitos().map(([f,t])=>'<div class="li"><b class="disp nw" style="width:54px">'+fd(f)+'</b><span class="grow sm">'+esc(t)+'</span><span class="mu sm nw">'+(f==HOY?'hoy':dd(HOY,f)+' d')+'</span></div>').join('')+'</div></div></div>'+
 '<div class="g2">'+(comp||'<div></div>')+'<div class="card"><h2>Solicitudes en curso por tipo</h2>'+pendH+'<div class="row" style="margin-top:12px"><button class="btn" data-act="go" data-v="bandeja">Abrir mi bandeja ('+bc+')</button></div></div></div>';
}

/* ========== Bandeja ========== */
function solCard(s,acciones){
 const st=FL[s.tipo].p[s.paso];const last=s.h[s.h.length-1];
 return '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><span>'+tag(FL[s.tipo].n,'ac')+' '+estTag(s)+'</span><span class="sm mu">'+fdt(s.f)+(s.por&&s.por!='sistema'?' · por '+esc(nomU(s.por)):'')+'</span></div>'+
 '<p style="margin-bottom:8px"><b>'+esc(solTxt(s))+'</b>'+(s.d.mot&&s.tipo=='turno'?'<br><span class="sm mu">'+esc(s.d.mot)+'</span>':'')+(s.d.desc?'<br><span class="sm mu">Descargo: '+esc(s.d.desc)+'</span>':'')+'</p>'+pasosHTML(s)+
 (last?'<p class="sm mu" style="margin:8px 0 0">Último movimiento: '+esc(last.a)+' por '+esc(nomU(last.u))+' el '+esc(last.t)+(last.c?' · «'+esc(last.c)+'»':'')+'</p>':'')+
 (acciones&&st?'<div class="row" style="margin:12px 0 0"><button class="btn" data-act="sact" data-id="'+s.id+'" data-k="ok">'+esc(st.t)+'</button>'+(st.r.includes('SELF')?'':'<button class="btn r" data-act="sact" data-id="'+s.id+'" data-k="no">Rechazar</button>')+(st.dev?'<button class="btn g" data-act="sact" data-id="'+s.id+'" data-k="dev">Devolver al Administrador</button>':'')+'</div>':'')+'</div>';
}
function vBandeja(){
 const mine=bandeja();const env=S.sol.filter(s=>s.por==CU.u&&s.est!='Aprobada'&&s.est!='Cerrada').slice(-6);
 const seg=S.sol.filter(s=>['En curso','Devuelta'].includes(s.est)&&!puede(s,CU)&&(!s.emp||(EMP[s.emp]&&enSede(EMP[s.emp])))).filter(s=>s.tipo!='dm'||verSalud());
 return '<h1>'+(mine.length?'Tienes '+plural(mine.length,'solicitud','solicitudes')+' por resolver':'Tu bandeja está al día')+'</h1><p class="lead">Aquí llega solo lo que le toca a tu rol en cada flujo. Nadie puede aprobar lo propio; cada acción queda en el historial con fecha, usuario y comentario.</p>'+
 (mine.length?mine.map(s=>solCard(s,true)).join(''):'<div class="empty" style="margin-bottom:14px">No hay nada esperando tu aprobación.</div>')+
 '<details class="card"><summary>Seguimiento: '+plural(seg.length,'solicitud en curso','solicitudes en curso')+' en otros pasos</summary><div style="margin-top:12px">'+
 tbl(['Tipo','Detalle','Paso actual','Estado'],seg.map(s=>[esc(FL[s.tipo].n),esc(solTxt(s)),esc((FL[s.tipo].p[s.paso]||{}).t||'—'),estTag(s)]),'stack')+'</div></details>'+
 (env.length?'<div class="card"><h2>Lo que registraste</h2>'+tbl(['Tipo','Detalle','Estado'],env.map(s=>[esc(FL[s.tipo].n),esc(solTxt(s)),estTag(s)]),'stack')+'</div>':'');
}
function abrirAccion(id,k){
 const s=S.sol.find(x=>x.id==id);if(!s||!puede(s,CU)){toast('Esta solicitud ya no está en tu paso');return}
 const st=FL[s.tipo].p[s.paso];let extra='';
 if(k=='ok'){
  if(st.acta)extra='<div class="fld" style="margin-bottom:10px"><label for="aacta">Acta de Junta de accionistas (obligatoria, PDF menor a 250 KB)</label><input id="aacta" name="acta" type="file" accept=".pdf,image/*" required></div><div class="fld" style="margin-bottom:10px"><label for="adec">Decisión de la Junta</label><select id="adec" name="dec">'+opt('Aprobó','Aprobó')+opt('Rechazó','Rechazó')+'</select></div>';
  if(st.chk)extra='<p class="sm mu">Marca lo recibido. Todo debe estar completo para pasar a la liquidación.</p>'+CHK_CESE.map(([c,t])=>'<label class="row" style="margin:0 0 6px;align-items:center"><input type="checkbox" name="chk_'+c+'"'+((s.d.chk||{})[c]?' checked':'')+'> '+esc(t)+'</label>').join('')+'<label class="row" style="align-items:center"><input type="checkbox" name="recon"'+(s.d.recon?' checked':'')+'> Recontratable</label>';
  if(st.monto)extra='<div class="fld" style="margin-bottom:10px"><label for="amonto">Monto de liquidación enviado por el contador (S/)</label><input id="amonto" name="monto" type="number" step="0.01" min="0" required></div>';
  if(st.dec)extra='<div class="fld" style="margin-bottom:10px"><label for="adec2">Decisión</label><select id="adec2" name="dec">'+['Archivar sin sanción','Llamada de atención escrita','Amonestación escrita','Suspensión'].map(x=>opt(x,x)).join('')+'</select></div><div class="fld" style="margin-bottom:10px"><label for="asusp">Días de suspensión (si aplica)</label><input id="asusp" name="susp" type="number" min="1" max="3" value="1"></div>';
  if(st.r.includes('SELF'))extra='<div class="fld" style="margin-bottom:10px"><label for="ades">Tu descargo</label><textarea id="ades" name="desc" required></textarea></div>';
 }
 const titulo={ok:st.t,no:'Rechazar',dev:'Devolver al Administrador'}[k];
 modal(titulo,'<p><b>'+esc(solTxt(s))+'</b></p><form data-form="sact" data-id="'+s.id+'" data-k="'+k+'">'+extra+'<div class="fld" style="margin-bottom:12px"><label for="acom">Comentario'+(k=='ok'?' (opcional)':' (obligatorio)')+'</label><textarea id="acom" name="com"'+(k=='ok'?'':' required')+'></textarea></div><div class="row"><button class="btn'+(k=='no'?' r':'')+'">Confirmar</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>');
}

/* ========== Personal y file ========== */
function vPersonal(){
 if(U.sel&&EMP[U.sel]&&verFile(EMP[U.sel]))return vFicha(EMP[U.sel]);
 let L=S.emp.filter(e=>verFile(e)&&enSede(e));
 if(U.fest!='Todos')L=L.filter(e=>e.est==U.fest);
 if(U.fa)L=L.filter(e=>pu(e.pu).a==U.fa);
 if(U.q){const q=U.q.toLowerCase();L=L.filter(e=>(e.n+' '+pu(e.pu).n+' '+e.dni).toLowerCase().includes(q))}
 L.sort((a,b)=>a.n.localeCompare(b.n));
 const rows=L.map(e=>{const dp=docsPct(e);const al=[];
  if(e.est=='Cesado')al.push(tag('Cesado '+fd(e.cese&&e.cese.f),''));
  else{if(e.fin&&dd(HOY,e.fin)<=30)al.push(tag('Contrato vence '+fd(e.fin),'warn'));if(dd(e.ing,HOY)<90)al.push(tag('Periodo de prueba','info'));const dh=dia(e,HOY);if(dh.k=='vac'||dh.k=='dm')al.push(tag(dh.t,'info'))}
  return ['<b>'+empBtn(e)+'</b>',esc(pu(e.pu).n),esc(sedeN(e.sede)),fdt(e.ing),esc(e.mod)+(e.fin?' · '+fd(e.fin):''),'<div style="display:flex;gap:8px;align-items:center">'+meter(dp.p,dp.p<70?'bad':dp.p<100?'warn':'')+'<span class="sm nw">'+dp.ok+'/'+dp.tot+'</span></div>',al.join(' ')||tag('En regla','ok')]});
 return '<h1>Personal y file digital</h1><p class="lead">'+plural(L.length,'persona','personas')+' en la vista. El file reúne datos, contrato, documentos con semáforo, asistencia, vacaciones, salud, disciplina y capacitación.'+(CU.rol!='GG'?' El file del Gerente General solo lo ve él.':'')+'</p>'+
 '<div class="row"><label class="fld w"><span>Buscar</span><input id="fq" data-ch="q" value="'+esc(U.q)+'" placeholder="Nombre, puesto o DNI"></label><label class="fld"><span>Área</span><select id="fa" data-ch="fa">'+opt('','Todas',U.fa)+AREAS.map(a=>opt(a,a,U.fa)).join('')+'</select></label><label class="fld"><span>Estado</span><select id="fest" data-ch="fest">'+['Activo','Cesado','Todos'].map(x=>opt(x,x,U.fest)).join('')+'</select></label>'+
 (rolIs('ADM','GO','GG')?'<button class="btn" data-act="nuevoEmp">Nuevo trabajador</button>':'')+'<button class="btn g" data-act="xlsPersonal">Descargar Excel</button></div>'+
 '<div class="card">'+tbl(['Nombre','Puesto','Sede','Ingreso','Contrato','Documentos','Estado'],rows,'stack')+'</div>';
}
function vFicha(e){
 const p=pu(e.pu);const dp=docsPct(e);const vs=vacSaldo(e);
 const T=[['datos','Datos'],['contrato','Contrato'],['docs','Documentos ('+dp.ok+'/'+dp.tot+')'],['asis','Asistencia'],['vacf','Vacaciones']];
 if(verSalud()||CU.emp==e.id)T.push(['salud','Salud']);if(rolIs('ADM','GO','GG'))T.push(['discf','Disciplina']);T.push(['capf','Capacitación'],['hist','Historial']);
 if(!T.some(t=>t[0]==U.tab))U.tab='datos';
 let body='';
 if(U.tab=='datos')body='<div class="g2"><div class="card"><h2>Datos personales</h2><dl class="kv"><dt>DNI</dt><dd>'+esc(e.dni)+' <span class="mu sm">(ficticio)</span></dd><dt>Nacimiento</dt><dd>'+fdt(e.nac)+'</dd><dt>Teléfono</dt><dd>'+esc(e.tel||'—')+'</dd><dt>Hijos</dt><dd>'+e.hijos+(e.hijos?' · recibe asignación familiar':'')+'</dd><dt>Sistema de pensiones</dt><dd>'+esc(e.sis)+'</dd></dl></div>'+
  '<div class="card"><h2>Puesto y jornada</h2><dl class="kv"><dt>Puesto</dt><dd>'+esc(p.n)+'</dd><dt>Área</dt><dd>'+esc(p.a)+'</dd><dt>Sede</dt><dd>'+esc(sedeN(e.sede))+'</dd><dt>Turno base</dt><dd>'+esc(e.ti+' a '+e.tf)+' · descanso '+DSEM[e.desc]+'</dd><dt>Remuneración</dt><dd>'+(verSueldo(e)?(hora(e)?soles(sueldo(e))+' por hora':soles(sueldo(e))+' mensual'):'<span class="mu">Restringido</span>')+'</dd><dt>Ingreso</dt><dd>'+fdt(e.ing)+' · '+Math.floor(vs.meses/12)+' a '+(vs.meses%12)+' m</dd></dl>'+(rolIs('ADM','GO','GG')&&e.est=='Activo'?'<div class="row" style="margin:12px 0 0"><button class="btn g" data-act="editEmp" data-id="'+e.id+'">Editar datos</button>'+(e.id!=CU.emp?'<button class="btn r" data-act="cese" data-id="'+e.id+'">Registrar salida</button>':'')+'</div>':'')+'</div></div>';
 if(U.tab=='contrato')body='<div class="card"><h2>Contratos</h2>'+tbl(['N.º','Tipo','Inicio','Fin','Firmado'],e.contratos.map(c=>[c.n,esc(c.tipo),fdt(c.ini),c.fin?fdt(c.fin):'Indeterminado',c.firm?tag('Firmado','ok'):tag('Falta firma','bad')]))+'<p class="sm mu" style="margin-top:10px">Periodo de prueba hasta el '+fdt(addM(e.ing,3))+'. '+(e.fin?'Vence el '+fdt(e.fin)+' ('+plural(dd(HOY,e.fin),'día','días')+').':'')+'</p>'+(e.cese?'<div class="note">Cesó el '+fdt(e.cese.f)+' · '+esc(e.cese.tipo)+': '+esc(e.cese.mot)+(e.cese.recon?' · recontratable':'')+'</div>':'')+'</div>';
 if(U.tab=='docs'){const req=docsReq(e);const ext=Object.keys(e.docs).filter(k=>!req.includes(k));
  const sube=rolIs('AA','ADM','GO','GG');
  body='<div class="card"><h2>Documentos obligatorios</h2>'+tbl(['Documento','Estado','Archivo','Fecha','Acción'],req.map(k=>{const d=e.docs[k],s=docEst(e,k);
   return [esc(docN(k))+(k=='carne'?' <span class="mu sm">(plazo 1 semana)</span>':''),tag(s.t,s.k),d&&!d.anul?esc(d.arch):'—',d&&!d.anul?fdt(d.f):'—',sube?'<label class="btn g s">Subir<input type="file" hidden data-ch="doc" data-id="'+e.id+'" data-k="'+k+'" accept=".pdf,image/*"></label>'+(d&&!d.anul&&rolIs('ADM','GO','GG')?' <button class="btn r s" data-act="anularDoc" data-id="'+e.id+'" data-k="'+k+'">Anular</button>':''):'']}),'stack')+
   '<p class="sm mu" style="margin-top:10px">En el prototipo solo se guarda el nombre del archivo (máximo 250 KB). Los documentos reales irán a un almacenamiento seguro.</p></div>'+
   (ext.length?'<div class="card"><h2>Otros documentos</h2>'+tbl(['Documento','Archivo','Fecha'],ext.map(k=>[esc(e.docs[k].nombre||docN(k)),esc(e.docs[k].arch),fdt(e.docs[k].f)]))+'</div>':'')}
 if(U.tab=='asis'){const rows=[];for(let o=-14;o<=0;o++){const f=D(o),x=dia(e,f);rows.push([DSEM[dow(f)]+' '+fd(f),esc(x.turno||turnoDe(e,f).replace('DESC','Descanso')),x.m&&x.m.length?x.m.map(m2hm).join(' · '):'—',tag(x.t,{ok:'ok',tard:'warn',falta:'bad',inc:'warn',vac:'info',dm:'info',desc:'',fj:'ok',prog:'',susp:'bad'}[x.k]||'')])}
  const r=resumenAsis(e,ventana(mesDe(HOY)).de,HOY);
  body='<div class="kpis">'+kpi('Asistencias',String(r.asis))+kpi('Faltas',String(r.falta))+kpi('Tardanzas',r.tard+' · '+r.min+' min')+kpi('Marcas incompletas',String(r.inc))+'</div><div class="card"><h2>Últimos 15 días</h2>'+tbl(['Día','Turno','Marcas','Estado'],rows.reverse(),'stack')+'</div>'}
 if(U.tab=='vacf')body='<div class="kpis">'+kpi('Ganados',String(vs.ganados))+kpi('Gozados',String(vs.goz))+kpi('Pendientes',String(vs.pend),vs.vence?'Periodo vence '+fd(vs.vence):'',vs.vencidos?'up':'eq')+kpi('Adelantables',String(vs.adelantable),'2.5 por mes completo')+kpi('Vendibles',String(vs.vendible),'hasta 15 por año')+'</div><div class="card">'+tbl(['Modalidad','Días','Inicio','Estado'],S.sol.filter(s=>(s.tipo=='vac'||s.tipo=='vacGG')&&s.emp==e.id).map(s=>[esc(s.d.mod),s.d.dias,s.d.mod=='Venta'?'—':fdt(s.d.ini),pasosHTML(s)]),'stack')+'</div>';
 if(U.tab=='salud'){const y=HOY.slice(0,4),u=dmAnio(e.id,y),tp=LEG.dmTope||20;body='<div class="card"><h2>Descansos médicos '+y+'</h2><div class="row" style="align-items:center">'+meter(u/tp*100,u>=tp?'bad':u>=tp-5?'warn':'')+'<b>'+u+' de '+tp+' días</b></div>'+tbl(['Inicio','Días','Origen','CITT','Estado'],S.sol.filter(s=>s.tipo=='dm'&&s.emp==e.id).map(s=>[fdt(s.d.ini),s.d.dias,esc(s.d.orig),s.d.citt?'Sí':'No',estTag(s)]),'stack')+'<p class="sm mu" style="margin-top:8px">Datos de salud protegidos por la Ley 29733: no se registra el diagnóstico.</p></div>'}
 if(U.tab=='discf')body='<div class="card"><h2>Memos y sanciones</h2>'+tbl(['Fecha','Falta','Decisión','Estado'],S.sol.filter(s=>s.tipo=='memo'&&s.emp==e.id).map(s=>[fdt(s.f),esc(s.d.falta),esc(s.d.dec||'—')+(s.d.susp&&s.d.dec=='Suspensión'?' ('+s.d.susp+' d)':''),estTag(s)]),'stack')+'</div>';
 if(U.tab=='capf')body='<div class="card"><h2>Capacitaciones del puesto</h2>'+tbl(['Curso','Horas','Nota','Fecha','Estado'],CURSOS.filter(c=>c.p=='all'||c.p.includes(e.pu)).map(c=>{const n=S.capn.find(x=>x.id==e.id+'_'+c.id);return [esc(c.n),c.h,n?n.nota:'—',n?fdt(n.f):'—',n?(n.nota>=(LEG.nota||14)?tag('Aprobado','ok'):tag('Desaprobado','bad')):tag('Pendiente','warn')]}),'stack')+'</div>';
 if(U.tab=='hist'){const H=[];S.sol.filter(s=>s.emp==e.id).forEach(s=>s.h.forEach(h=>H.push([h.t,FL[s.tipo].n,h.a,nomU(h.u),h.c])));H.push([e.ing,'Ingreso','Alta en planilla','Carga inicial','']);H.sort((a,b)=>a[0]<b[0]?1:-1);
  body='<div class="card">'+tbl(['Fecha','Proceso','Acción','Usuario','Comentario'],H.map(h=>h.map(esc)),'stack')+'</div>'}
 return '<button class="btn g s" data-act="back" style="margin-bottom:12px">← Volver a la lista</button><div class="prof"><span class="av">'+esc(ini(e.n))+'</span><div><h1 style="margin:0">'+esc(e.n)+'</h1><span class="mu">'+esc(p.n)+' · '+esc(sedeN(e.sede))+' · '+esc(e.mod)+'</span></div><span style="flex:1"></span>'+(e.est=='Activo'?tag('Activo','ok'):tag('Cesado',''))+'</div>'+tabs('tab',T)+body;
}
function formEmp(e){
 const x=e||{n:'',pu:'MOZ',sede:U.sede=='ALL'?'UC':U.sede,ing:HOY,mod:'Plazo fijo',fin:addM(HOY,3),ti:'19:00',tf:'03:00',desc:0,sis:'AFP Integra',hijos:0,tel:'',dni:''};
 const f=(id,l,inp)=>'<label class="fld" for="'+id+'"><span>'+l+'</span>'+inp+'</label>';
 return '<form data-form="emp" data-id="'+(e?e.id:'')+'"><div class="g2" style="gap:10px">'+
 f('en','Nombres y apellidos','<input id="en" name="n" required value="'+esc(x.n)+'">')+f('edni','DNI (ficticio)','<input id="edni" name="dni" inputmode="numeric" maxlength="8" value="'+esc(x.dni)+'">')+
 f('epu','Puesto','<select id="epu" name="pu">'+PUESTOS.map(p=>opt(p.id,p.n,x.pu)).join('')+'</select>')+f('esd','Sede','<select id="esd" name="sede">'+SEDES.map(s=>opt(s.id,s.n,x.sede)).join('')+'</select>')+
 f('eing','Ingreso','<input id="eing" name="ing" type="date" value="'+x.ing+'">')+f('emod','Modalidad','<select id="emod" name="mod">'+['Plazo fijo','Inicio de actividad','Part time','Indeterminado'].map(m=>opt(m,m,x.mod)).join('')+'</select>')+
 f('efin','Fin de contrato','<input id="efin" name="fin" type="date" value="'+(x.fin||'')+'">')+f('esis','Pensiones','<select id="esis" name="sis">'+['AFP Integra','AFP Prima','AFP Habitat','AFP Profuturo','ONP'].map(m=>opt(m,m,x.sis)).join('')+'</select>')+
 f('eti','Entrada','<input id="eti" name="ti" type="time" value="'+x.ti+'">')+f('etf','Salida','<input id="etf" name="tf" type="time" value="'+x.tf+'">')+
 f('edesc','Día de descanso','<select id="edesc" name="desc">'+DSEM.map((d,i)=>opt(i,d,x.desc)).join('')+'</select>')+f('ehij','Hijos (asignación familiar)','<input id="ehij" name="hijos" type="number" min="0" max="9" value="'+x.hijos+'">')+
 f('etel','Teléfono','<input id="etel" name="tel" value="'+esc(x.tel)+'">')+(e&&verSueldo(e)?f('esu','Remuneración (S/)','<input id="esu" name="sueldo" type="number" step="0.01" value="'+sueldo(e)+'">'):'')+
 '</div><div class="row" style="margin-top:14px"><button class="btn">Guardar</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>';
}

/* ========== Puestos ========== */
function vPuestos(){
 const rows=PUESTOS.map(p0=>{const p=pu(p0.id);const oc=s=>activos().filter(e=>e.pu==p.id&&e.sede==s).length;
  const pl=(p.pl.UC||0)+(p.pl.AV||0),o=oc('UC')+oc('AV');const noct=!p.hora&&p.a!='Gerencia'&&p.a!='Administración'&&p.s<(LEG.noct||1660.5);
  const ver=!GER.includes(p.id)||CU.rol=='GG';
  return [esc(p.n),esc(p.a),ver?(p.hora?soles(p.s)+'/h':soles(p.s)):'<span class="mu">Restringido</span>',(p.pl.UC||0)+' / '+oc('UC'),(p.pl.AV||0)+' / '+oc('AV'),pl-o>0?tag((pl-o)+' vacante'+(pl-o>1?'s':''),'warn'):tag('Completo','ok'),noct&&ver?tag('Bajo mínimo nocturno','bad'):'',rolIs('GO','GG')?'<button class="btn g s" data-act="editPu" data-id="'+p.id+'">Editar</button>':'']});
 return '<h1>Puestos y plazas</h1><p class="lead">Catálogo de puestos con sueldo de referencia y plazas aprobadas por sede (aprobadas / ocupadas). Si un puesto nocturno queda por debajo del mínimo nocturno (S/ '+(LEG.noct||1660.5)+'), se marca en rojo.</p><div class="card">'+tbl(['Puesto','Área',{t:'Sueldo',n:1},{t:'Ucello',n:1},{t:'Aviación',n:1},'Cobertura','Control',''],rows,'stack')+'</div>';
}

/* ========== Reclutamiento ========== */
const ETAPAS=['Postulado','Preselección','Entrevista','Referencias','Seleccionado','Ingreso'];
function vRecl(){
 const vacs=S.sol.filter(s=>s.tipo=='vacante'&&(U.sede=='ALL'||s.d.sede==U.sede));
 const T=tabs('rt',[['vac','Vacantes'],['cand','Candidatos'],['onb','Ingreso y adaptación'],['kpi','Indicadores']]);
 let b='';
 if(U.rt=='vac'){b='<div class="row"><button class="btn" data-act="nuevaVac">Nuevo requerimiento</button></div><div class="card">'+tbl(['Puesto','Sede',{t:'Plazas',n:1},'Canal','Abierta',{t:'Días',n:1},{t:'Candidatos',n:1},'Estado'],vacs.map(v=>{const c=S.cand.filter(x=>x.vac==v.id);const ing=c.filter(x=>x.et=='Ingreso').length;
  return [esc(pu(v.d.pu).n),esc(sedeN(v.d.sede)),ing+' / '+v.d.plazas,esc(v.d.canal),fdt(v.f),dd(v.f,HOY),c.filter(x=>x.et!='Descartado').length,v.est=='Aprobada'?(ing>=v.d.plazas?tag('Cubierta','ok'):tag('Abierta','ac')):pasosHTML(v)]}),'stack')+'</div>'}
 if(U.rt=='cand'){const ab=vacs.filter(v=>v.est=='Aprobada');const C=S.cand.filter(c=>ab.some(v=>v.id==c.vac)&&(!U.vf||c.vac==U.vf));
  b='<div class="row"><label class="fld"><span>Vacante</span><select id="fvac" data-ch="vf">'+opt('','Todas',U.vf)+ab.map(v=>opt(v.id,pu(v.d.pu).n+' · '+sedeN(v.d.sede),U.vf)).join('')+'</select></label><button class="btn" data-act="nuevoCand">Nuevo candidato</button></div><div class="kan">'+
  [...ETAPAS,'Descartado'].map((et,i)=>{const cs=C.filter(c=>c.et==et);return '<div class="col'+(et=='Descartado'?' dsc':'')+'" data-et="'+et+'"><h3><span>'+(et=='Descartado'?'Desestimados':et)+'</span><span class="mu">'+cs.length+'</span></h3>'+cs.map(c=>{const v=S.sol.find(x=>x.id==c.vac);
   return '<div class="kc"'+(et!='Ingreso'?' draggable="true" data-cid="'+c.id+'" title="Arrastra para cambiar de etapa"':'')+'><b>'+esc(c.n)+'</b><span class="mu">'+esc(pu(v.d.pu).n)+' · '+esc(sedeN(v.d.sede))+'</span><br><span class="mu">'+esc(c.canal)+(c.nota?' · nota '+esc(c.nota):'')+'</span>'+(et=='Descartado'?'<br><span class="sm" style="color:var(--bad)">'+esc(c.mot||'Sin motivo')+'</span>':'')+'<div class="row">'+
   (et=='Descartado'?'<button class="btn g s" data-act="reponerC" data-id="'+c.id+'">Reponer en '+esc(c.prev||'Postulado')+'</button>':
   (i>0&&et!='Ingreso'?'<button class="btn g s" data-act="mvC" data-id="'+c.id+'" data-d="-1" aria-label="Etapa anterior">←</button>':'')+(i<4?'<button class="btn g s" data-act="mvC" data-id="'+c.id+'" data-d="1" aria-label="Etapa siguiente">→</button>':'')+
   (et=='Seleccionado'?'<button class="btn s" data-act="ingresoC" data-id="'+c.id+'">Registrar ingreso</button>':'')+(et!='Ingreso'?'<button class="btn r s" data-act="descC" data-id="'+c.id+'">Desestimar</button>':''))+'</div></div>'}).join('')+(cs.length?'':'<p class="sm mu" style="padding:6px">Suelta aquí un candidato.</p>')+'</div>'}).join('')+'</div>'+
  '<p class="sm mu" style="margin-top:8px">Arrastra las tarjetas entre etapas, hacia «Desestimados» (pide el motivo) o de vuelta desde ahí para reponer al candidato. En celular usa las flechas. Conservar los CV de desestimados solo el plazo que se defina con Diego (Ley 29733).</p>'}
 if(U.rt=='onb'){const N=activos().filter(e=>enSede(e)&&dd(e.ing,HOY)<=60);
  b='<div class="note">Adaptación de 5 días: quien entra a planilla ya es trabajador desde el primer día. Usar el periodo de prueba de 3 meses en lugar de cerrar con recibo por honorarios (validar con Diego).</div>'+(N.length?N.map(e=>{const req=docsReq(e);const ind=S.capn.find(x=>x.id==e.id+'_IND');const dias=dd(e.ing,HOY);
   return '<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">'+empBtn(e)+'</h2><span class="mu sm">'+esc(pu(e.pu).n)+' · '+esc(sedeN(e.sede))+' · ingresó hace '+plural(dias,'día','días')+'</span></div>'+
   tbl(['Tarea','Plazo','Estado'],[...req.map(k=>{const s=docEst(e,k);const pl=k=='carne'?addD(e.ing,7):k=='exam'?addD(e.ing,30):e.ing;return [esc(docN(k)),fd(pl),s.k=='bad'&&pl<HOY?tag('Atrasado','bad'):tag(s.t,s.k)]}),['Inducción Stragos',fd(addD(e.ing,5)),ind?tag('Aprobada','ok'):tag('Pendiente','warn')],['Evaluación de periodo de prueba',fd(addM(e.ing,3)),tag(dias>80?'Por decidir':'En curso',dias>80?'warn':'')]],'stack')+'</div>'}).join(''):'<div class="empty">No hay ingresos en los últimos 60 días.</div>')}
 if(U.rt=='kpi'){const ab=vacs.filter(v=>v.est=='Aprobada');const abiertas=ab.filter(v=>S.cand.filter(c=>c.vac==v.id&&c.et=='Ingreso').length<v.d.plazas);
  const rec=ab.filter(v=>v.d.canal=='Reclutadora');const costo=rec.reduce((t,v)=>t+v.d.plazas*(LEG.reclu||850)*1.18,0);
  const tiempo=abiertas.length?Math.round(abiertas.reduce((t,v)=>t+dd(v.f,HOY),0)/abiertas.length):0;
  const ex=S.emp.filter(e=>e.cese&&dd(e.cese.f,HOY)<=183&&enSede(e));const temp=ex.filter(e=>dd(e.ing,e.cese.f)<90).length;
  const can={};S.cand.forEach(c=>{can[c.canal]=can[c.canal]||{t:0,i:0};can[c.canal].t++;if(c.et=='Ingreso'||c.et=='Seleccionado')can[c.canal].i++});
  b='<div class="kpis">'+kpi('Vacantes abiertas',String(abiertas.length))+kpi('Días promedio abiertas',String(tiempo),'meta: 15 días',tiempo>15?'up':'dn')+kpi('Costo reclutadora',s0(costo),'S/ '+(LEG.reclu||850)+' + IGV por puesto')+kpi('Rotación temprana',temp+' de '+ex.length,'bajas con menos de 90 días, 6 meses',temp/Math.max(1,ex.length)>0.3?'up':'eq')+'</div>'+
  '<div class="g2"><div class="card"><h2>Efectividad por canal</h2>'+tbl(['Canal',{t:'Candidatos',n:1},{t:'Seleccionados',n:1},{t:'Conversión',n:1}],Object.entries(can).map(([k,v])=>[esc(k),v.t,v.i,Math.round(v.i/v.t*100)+' %']))+'</div><div class="card"><h2>Garantía de la reclutadora</h2>'+
  tbl(['Vacante','Cambios usados','Garantía'],rec.map(v=>[esc(pu(v.d.pu).n+' · '+sedeN(v.d.sede)),(v.d.cambios||0)+' de 3',(LEG.garant||30)+' días desde cada ingreso']))+'<p class="sm mu" style="margin-top:8px">Confirmar en el contrato si los 3 cambios son por vacante.</p></div></div>'}
 return '<h1>Reclutamiento e ingreso</h1><p class="lead">Del requerimiento aprobado al primer día: vacantes, candidatos por etapa, checklist de ingreso con plazos e indicadores de costo y rotación temprana.</p>'+T+b;
}
