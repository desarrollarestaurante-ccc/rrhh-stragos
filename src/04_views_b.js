
/* ========== Turnos ========== */
const lunes=o=>{const f=D(o*7);return addD(f,-dow(f))};
const SHIFTS=['19:00-03:00','18:00-02:00','20:00-04:00','17:00-01:00','15:00-23:00','10:00-18:00','08:00-11:30','DESC'];
function celda(e,f){const x=dia(e,f);if(x.k=='vac')return '<span class="cell vac">Vacaciones</span>';if(x.k=='dm')return '<span class="cell dm">DM</span>';if(x.k=='susp')return '<span class="cell dm">Suspensión</span>';
 const t=turnoDe(e,f);return '<span class="cell '+(t=='DESC'?'desc':'')+(esFer(f)?' fer':'')+'">'+(t=='DESC'?'Descanso':esc(t.replace('-',' a ')))+'</span>'}
function vTurnos(){
 const l=lunes(U.wk),dias=Array.from({length:7},(_,i)=>addD(l,i));const edit=rolIs('ADM','GO','GG');
 const sedes=SEDES.filter(s=>U.sede=='ALL'||s.id==U.sede);
 const grid=sedes.map(sd=>{const ps=activos().filter(e=>e.sede==sd.id).sort((a,b)=>pu(a.pu).a.localeCompare(pu(b.pu).a));const pub=S.pub.find(p=>p.id==sd.id+'_'+l);
  return '<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">'+esc(sd.n)+'</h2><span>'+(pub?tag('Publicado por '+nomU(pub.por)+' el '+fd(pub.f),'ok'):tag('Borrador','warn'))+(edit&&!pub?' <button class="btn s" data-act="publicar" data-s="'+sd.id+'" data-l="'+l+'">Publicar semana</button>':'')+'</span></div>'+
  '<div class="scroll"><table class="wk"><thead><tr><th>Persona</th>'+dias.map(f=>'<th>'+DSEM[dow(f)]+' '+fd(f)+(esFer(f)?'<br><span class="tag bad">Feriado</span>':'')+'</th>').join('')+'</tr></thead><tbody>'+
  ps.map(e=>'<tr><td><b class="sm">'+esc(e.n)+'</b><br><span class="mu sm">'+esc(pu(e.pu).n)+'</span></td>'+dias.map(f=>{const x=dia(e,f);
   if(edit&&f>=HOY&&!['vac','dm','susp'].includes(x.k)){const t=turnoDe(e,f);const L=SHIFTS.includes(t)?SHIFTS:[t,...SHIFTS];return '<td><select aria-label="Turno de '+esc(e.n)+' el '+fd(f)+'" data-ch="turno" data-id="'+e.id+'" data-f="'+f+'">'+L.map(s=>opt(s,s=='DESC'?'Descanso':s.replace('-',' a '),t)).join('')+'</select></td>'}
   return '<td>'+celda(e,f)+'</td>'}).join('')+'</tr>').join('')+'</tbody></table></div></div>'}).join('');
 const camb=S.sol.filter(s=>s.tipo=='turno').slice(-8).reverse();
 return '<h1>Turnos de la semana del '+fd(l)+'</h1><p class="lead">Edita las celdas desde hoy en adelante y publica la semana para que cada persona la vea en su portal. Vacaciones, descansos médicos y feriados se marcan solos.</p>'+
 '<div class="row"><button class="btn g" data-act="wk" data-d="-1">← Semana anterior</button><button class="btn g" data-act="wk" data-d="0">Esta semana</button><button class="btn g" data-act="wk" data-d="1">Semana siguiente →</button></div>'+grid+
 '<div class="card"><h2>Cambios de turno</h2>'+tbl(['Solicitud','Estado'],camb.map(s=>[esc(solTxt(s))+'<br><span class="mu sm">'+esc(s.d.mot||'')+'</span>',pasosHTML(s)]),'stack')+'</div>';
}

/* ========== Asistencia ========== */
function vAsis(){
 const w=ventana(mesDe(HOY));const ps=activos().filter(enSede);
 const T=tabs('at',[['res','Resumen del periodo'],['dia','Detalle por día'],['carga','Cargar marcas']]);let b='';
 if(U.at=='res'){const rows=ps.map(e=>{const r=resumenAsis(e,w.de,w.a);return {e,r}}).sort((a,b)=>b.r.min+b.r.falta*60-(a.r.min+a.r.falta*60));
  b='<p class="sm mu">Periodo del '+fdt(w.de)+' al '+fdt(w.a)+', con datos hasta ayer. Tolerancia: '+(LEG.tol||0)+' minutos.</p><div class="card">'+tbl(['Persona','Sede',{t:'Programados',n:1},{t:'Asistidos',n:1},{t:'Faltas',n:1},{t:'Tardanzas',n:1},{t:'Minutos',n:1},{t:'Incompletas',n:1},{t:'Vac/DM',n:1}],rows.map(({e,r})=>[empBtn(e),esc(sedeN(e.sede)),r.prog,r.asis,r.falta?'<b style="color:var(--bad)">'+r.falta+'</b>':0,r.tard,r.min,r.inc,r.vac+r.dm]),'stack')+'</div>'}
 if(U.at=='dia'){const rows=ps.map(e=>{const x=dia(e,U.ad);const lim=addD(U.ad,3);
   return [empBtn(e),esc(x.turno||'—'),x.m&&x.m.length?x.m.map(m2hm).join(' · '):'—',tag(x.t+(x.j?' (justificada)':''),{ok:'ok',tard:'warn',falta:'bad',inc:'warn',vac:'info',dm:'info',fj:'ok',susp:'bad'}[x.k]||''),
   ['tard','falta','inc'].includes(x.k)&&!x.j?(HOY<=lim?'<span class="sm mu">Justificar hasta '+fd(lim)+'</span>':'<span class="sm mu">Plazo vencido</span>'):'']});
  b='<div class="row"><label class="fld"><span>Día</span><input id="adia" type="date" data-ch="ad" value="'+U.ad+'" max="'+D(-1)+'"></label></div><div class="card">'+tbl(['Persona','Turno','Marcas','Estado','Justificación'],rows,'stack')+'</div>'}
 if(U.at=='carga')b='<div class="card"><h2>Importar marcas del huellero</h2><p class="sm mu">Pega el CSV exportado del huellero con columnas <b>código, fecha, hora</b> (una marca por línea, por ejemplo <code>E05,'+D(-1)+',19:02</code>). Las marcas de un mismo día reemplazan a las generadas.</p><form data-form="csv"><textarea id="csvt" name="t" placeholder="E05,'+D(-1)+',19:02&#10;E05,'+D(-1)+',23:01&#10;E05,'+D(-1)+',23:46&#10;E05,'+D(-1)+',03:05"></textarea><div class="row" style="margin-top:10px"><button class="btn">Procesar</button></div></form></div>';
 const pend=S.sol.filter(s=>s.tipo=='just'&&s.est=='En curso');
 return '<h1>Asistencia y huellero</h1><p class="lead">Las marcas llegan del huellero de cada sede y se cruzan con los turnos publicados, vacaciones, descansos médicos y feriados. Toda tardanza cuenta desde el minuto '+((LEG.tol||0)+1)+'; la persona tiene 3 días para justificar.</p>'+
 (pend.length?'<div class="note i">'+plural(pend.length,'justificación espera','justificaciones esperan')+' revisión en la bandeja del Administrador.</div>':'')+T+b;
}

/* ========== Vacaciones ========== */
function vVac(){
 const ps=activos().filter(enSede);
 const rows=ps.map(e=>{const v=vacSaldo(e);return [empBtn(e),fdt(e.ing),v.ganados,v.goz,v.ven,'<b>'+v.pend+'</b>',v.adelantable,v.vendible,v.vence?fdt(v.vence):'—',v.vencidos?tag('Acumula más de 30','bad'):v.comp?tag(v.comp+' días en trámite','ac'):'']});
 const sol=S.sol.filter(s=>(s.tipo=='vac'||s.tipo=='vacGG')&&EMP[s.emp]&&enSede(EMP[s.emp])&&(s.tipo!='vacGG'||rolIs('GO','GG'))).sort((a,b)=>a.f<b.f?1:-1);
 const prox=sol.filter(s=>s.est!='Rechazada'&&s.d.mod!='Venta'&&addD(s.d.ini,s.d.dias)>=HOY).sort((a,b)=>a.d.ini<b.d.ini?-1:1);
 return '<h1>Vacaciones</h1><p class="lead">30 días por año completo. Adelanto de hasta 2.5 días por mes trabajado del periodo en curso, venta de hasta 15 días por año y pago por adelantado. Las vacaciones del Gerente General las decide la Junta de accionistas.</p>'+
 '<div class="row">'+(rolIs('AA','ADM','GO','GG')?'<button class="btn" data-act="nuevaVacacion">Registrar solicitud</button>':'')+'</div>'+
 '<div class="g2" style="margin-bottom:14px"><div class="card"><h2>Próximas salidas</h2>'+(prox.length?'<div class="list">'+prox.slice(0,6).map(s=>'<div class="li"><b class="disp nw" style="width:54px">'+fd(s.d.ini)+'</b><span class="grow sm">'+esc(EMP[s.emp].n)+' · '+plural(+s.d.dias,'día','días')+' ('+esc(s.d.mod.toLowerCase())+')</span>'+estTag(s)+'</div>').join('')+'</div>':'<div class="empty">Sin salidas programadas.</div>')+'</div>'+
 '<div class="card"><h2>Solicitudes</h2>'+tbl(['Detalle','Avance'],sol.slice(0,8).map(s=>[esc(solTxt(s)),pasosHTML(s)]),'stack')+'</div></div>'+
 '<div class="card"><h2>Saldos</h2>'+tbl(['Persona','Ingreso',{t:'Ganados',n:1},{t:'Gozados',n:1},{t:'Vendidos',n:1},{t:'Pendientes',n:1},{t:'Adelantables',n:1},{t:'Vendibles',n:1},'Vence el periodo','Alerta'],rows,'stack')+'</div>';
}
function formVac(eid,self){
 const ps=self?[EMP[eid]]:activos().filter(enSede).filter(e=>e.id!=CU.emp&&(e.pu!='GG'||false));
 return '<form data-form="vac"><div class="g2" style="gap:10px">'+(self?'<input type="hidden" name="emp" value="'+eid+'">':'<label class="fld" for="ve"><span>Trabajador</span><select id="ve" name="emp">'+empOpts(ps)+'</select></label>')+
 '<label class="fld" for="vm"><span>Modalidad</span><select id="vm" name="mod">'+['Gozadas','Adelanto','Venta'].map(m=>opt(m,m)).join('')+'</select></label><label class="fld" for="vi"><span>Desde (no aplica a venta)</span><input id="vi" name="ini" type="date" min="'+HOY+'" value="'+D(14)+'"></label><label class="fld" for="vd"><span>Días</span><input id="vd" name="dias" type="number" min="1" max="30" value="7" required></label></div>'+
 (self?'<p class="sm mu" style="margin-top:10px">Se valida contra tu saldo: pendientes para gozadas, adelantables para adelanto y vendibles para venta.</p>':'')+'<div class="row" style="margin-top:12px"><button class="btn">Enviar solicitud</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>';
}

/* ========== Descansos médicos ========== */
function vDM(){
 const y=HOY.slice(0,4),tp=LEG.dmTope||20;const det=verSalud();
 const L=S.sol.filter(s=>s.tipo=='dm'&&EMP[s.emp]&&enSede(EMP[s.emp])).sort((a,b)=>a.d.ini<b.d.ini?1:-1);
 const uso=activos().filter(enSede).map(e=>({e,u:dmAnio(e.id,y)})).filter(x=>x.u>0).sort((a,b)=>b.u-a.u);
 return '<h1>Descansos médicos</h1><p class="lead">La empresa cubre hasta '+tp+' días por año calendario; desde el día '+(tp+1)+' corresponde el subsidio de EsSalud. Un descanso particular no validado y sin CITT se descuenta, con ajuste retroactivo.'+(det?'':' Como Asistente puedes registrar descansos; el detalle lo ven el Administrador y la gerencia.')+'</p>'+
 '<div class="row"><button class="btn" data-act="nuevoDM">Registrar descanso médico</button></div>'+
 (det?'<div class="g2"><div class="card"><h2>Registros</h2>'+tbl(['Persona','Inicio',{t:'Días',n:1},'Origen','CITT','Estado'],L.map(s=>[empBtn(EMP[s.emp]),fdt(s.d.ini),s.d.dias,esc(s.d.orig),s.d.citt?'Sí':'No',estTag(s)]),'stack')+'</div>'+
 '<div class="card"><h2>Uso del tope en '+y+'</h2>'+(uso.length?uso.map(x=>'<div class="hb"><span>'+esc(x.e.n)+'</span>'+meter(x.u/tp*100,x.u>=tp?'bad':x.u>=tp-5?'warn':'')+'<b style="text-align:right">'+x.u+'</b></div>').join(''):'<div class="empty">Sin descansos validados este año.</div>')+'</div></div>':
 '<div class="card">'+tbl(['Persona','Inicio',{t:'Días',n:1},'Estado'],L.map(s=>[esc(EMP[s.emp].n),fdt(s.d.ini),s.d.dias,estTag(s)]),'stack')+'</div>');
}
function formDM(eid){const ps=eid?[EMP[eid]]:activos().filter(enSede);
 return '<form data-form="dm"><div class="g2" style="gap:10px">'+(eid?'<input type="hidden" name="emp" value="'+eid+'">':'<label class="fld" for="de"><span>Trabajador</span><select id="de" name="emp">'+empOpts(ps)+'</select></label>')+
 '<label class="fld" for="di"><span>Inicio</span><input id="di" name="ini" type="date" value="'+D(-1)+'" required></label><label class="fld" for="dn"><span>Días</span><input id="dn" name="dias" type="number" min="1" max="60" value="2" required></label>'+
 '<label class="fld" for="do"><span>Origen</span><select id="do" name="orig">'+['EsSalud','Particular','Clínica u hospital privado'].map(x=>opt(x,x)).join('')+'</select></label><label class="fld" for="dc"><span>¿Tiene CITT?</span><select id="dc" name="citt">'+opt('1','Sí')+opt('0','No')+'</select></label>'+
 '<label class="fld" for="df"><span>Certificado (menor a 250 KB)</span><input id="df" name="arch" type="file" accept=".pdf,image/*"></label></div><p class="sm mu" style="margin-top:10px">No se registra el diagnóstico (Ley 29733).</p><div class="row" style="margin-top:12px"><button class="btn">Registrar</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>'}

/* ========== Planilla ========== */
function vPlanilla(){
 const m=U.plm,w=ventana(m);const pl=S.sol.find(s=>s.id=='PL'+m.replace('-',''));
 const ps=S.emp.filter(e=>enSede(e)&&e.ing<=w.a&&(e.est=='Activo'||(e.cese&&e.cese.f>=w.de)));
 const F=ps.map(e=>plFila(e,m));const vis=F.filter(f=>esGer(f.e)?CU.rol=='GG':verSueldo(f.e));const oc=F.length-vis.length;
 const meses=[mesAdd(mesDe(HOY),-2),mesAdd(mesDe(HOY),-1),mesDe(HOY)];
 const T=tabs('pt',[['pre','Prepanilla (asistencia)'],['pla','Planilla'],['flu','Flujo y pagos']]);let b='';
 const sum=k=>r2(vis.reduce((t,f)=>t+f[k],0));
 if(U.pt=='pre')b='<div class="card">'+tbl(['Persona',{t:'Días lab.',n:1},{t:'Vac.',n:1},{t:'DM',n:1},{t:'DM a descontar',n:1},{t:'Susp.',n:1},{t:'Faltas',n:1},{t:'Min. tarde',n:1},{t:'Feriados trab.',n:1},{t:'Horas (por hora)',n:1}],F.map(f=>[esc(f.e.n),f.dias,f.dVac,f.dDM,f.dDMdesc,f.dSusp,f.a.falta,f.a.min,f.a.fer,hora(f.e)?f.a.horas.toFixed(1):'—']),'stack fix')+'</div>';
 if(U.pt=='pla')b='<div class="row"><button class="btn g" data-act="xlsPlanilla">Descargar Excel</button></div><div class="card">'+tbl(['Persona',{t:'Básico',n:1},{t:'Remun.',n:1},{t:'Vacac.',n:1},{t:'DM',n:1},{t:'Asig. fam.',n:1},{t:'Feriados',n:1},{t:'Faltas',n:1},{t:'Tardanza',n:1},{t:'Bruto',n:1},{t:'Aporte',n:1},{t:'Neto',n:1},{t:'1.ª quinc.',n:1},{t:'2.ª quinc.',n:1},{t:'EsSalud',n:1}],
  [...vis.map(f=>[esc(f.e.n)+'<br><span class="mu sm">'+esc(f.e.sis)+'</span>',hora(f.e)?soles(f.b)+'/h':soles(f.b),soles(f.rem),soles(f.vacP),soles(f.dmP),soles(f.asig),soles(f.fer),f.fal?'−'+soles(f.fal):'—',f.tar?'−'+soles(f.tar):'—','<b>'+soles(f.bruto)+'</b>',soles(f.ap),'<b>'+soles(f.neto)+'</b>',soles(f.q1),soles(f.q2),soles(f.ess)]),
  {tot:1,c:['Total'+(oc?' sin gerencia':''),'',soles(sum('rem')),soles(sum('vacP')),soles(sum('dmP')),soles(sum('asig')),soles(sum('fer')),soles(sum('fal')),soles(sum('tar')),soles(sum('bruto')),soles(sum('ap')),soles(sum('neto')),soles(sum('q1')),soles(sum('q2')),soles(sum('ess'))]}],'fix')+
  (oc?'<p class="sm mu" style="margin-top:8px">'+plural(oc,'fila de gerencia restringida','filas de gerencia restringidas')+': solo las ve el Gerente General.</p>':'')+'<details style="margin-top:10px"><summary class="sm">Fórmulas</summary><ul class="sm mu"><li>Días laborados = 30 − vacaciones − DM − suspensión. Remuneración = básico / 30 × días.</li><li>Falta = básico / 30. Tardanza = básico / 30 / 8 / 60 por minuto. Feriado trabajado = básico / 30 × 2.</li><li>DM: la empresa paga hasta '+(LEG.dmTope||20)+' días por año; el resto es subsidio de EsSalud.</li><li>Aporte: AFP '+(LEG.afp||11.372)+' % estimado (se reemplaza por el del contador) u ONP '+(LEG.onp||13)+' %.</li><li>1.ª quincena = básico / 2 − aporte. 2.ª quincena = neto − 1.ª quincena.</li></ul></details></div>';
 if(U.pt=='flu'){const st=pl?FL.pl.p:[];
  b='<div class="card"><h2>Planilla de '+mesTxt(m)+'</h2>'+(pl?pasosHTML(pl)+'<div class="row" style="margin-top:12px">'+(puede(pl,CU)?'<button class="btn" data-act="sact" data-id="'+pl.id+'" data-k="ok">'+esc(st[pl.paso].t)+'</button>'+(st[pl.paso].dev?'<button class="btn g" data-act="sact" data-id="'+pl.id+'" data-k="dev">Devolver al Administrador</button>':''):'<span class="mu sm">'+(pl.est=='Aprobada'?'Planilla pagada.':'Esperando: '+esc(st[pl.paso].t)+' ('+st[pl.paso].r.map(r=>R[r]).join(' o ')+')')+'</span>')+'</div>'+
  tbl(['Fecha','Usuario','Acción','Comentario'],pl.h.map(h=>[esc(h.t),esc(nomU(h.u)),esc(h.a),esc(h.c)]).reverse(),'stack'):'<div class="empty">No hay flujo para este mes.</div>')+'</div>'}
 return '<h1>Planilla de '+mesTxt(m)+'</h1><p class="lead">Corte de asistencia del '+fdt(w.de)+' al '+fdt(w.a)+'. Lo posterior pasa al mes siguiente como ajuste. Totales visibles: bruto '+soles(sum('bruto'))+', neto '+soles(sum('neto'))+', costo con EsSalud '+soles(sum('costo'))+'.</p>'+
 '<div class="row"><label class="fld"><span>Mes</span><select id="plm" data-ch="plm">'+meses.map(x=>opt(x,mesTxt(x),m)).join('')+'</select></label>'+(pl?'<span>'+estTag(pl)+'</span>':'')+'</div>'+T+b;
}

/* ========== Boletas ========== */
function boletaHTML(e,m){const f=plFila(e,m);
 return '<div class="boleta"><div class="row" style="justify-content:space-between"><b>'+esc(SEDES.find(s=>s.id==e.sede).emp)+'</b><span class="mu sm">Boleta de pago · '+mesTxt(m)+'</span></div><p class="sm">'+esc(e.n)+' · DNI '+esc(e.dni)+' · '+esc(pu(e.pu).n)+' · '+esc(e.sis)+'</p>'+
 '<table><tbody><tr><td>Remuneración ('+f.dias+' días)</td><td class="n">'+soles(f.rem)+'</td></tr>'+(f.vacP?'<tr><td>Vacaciones</td><td class="n">'+soles(f.vacP)+'</td></tr>':'')+(f.dmP?'<tr><td>Descanso médico</td><td class="n">'+soles(f.dmP)+'</td></tr>':'')+(f.asig?'<tr><td>Asignación familiar</td><td class="n">'+soles(f.asig)+'</td></tr>':'')+(f.fer?'<tr><td>Feriados trabajados</td><td class="n">'+soles(f.fer)+'</td></tr>':'')+(f.fal?'<tr><td>Faltas ('+f.a.falta+')</td><td class="n">−'+soles(f.fal)+'</td></tr>':'')+(f.tar?'<tr><td>Tardanzas ('+f.a.min+' min)</td><td class="n">−'+soles(f.tar)+'</td></tr>':'')+
 '<tr class="tot"><td>Total bruto</td><td class="n">'+soles(f.bruto)+'</td></tr><tr><td>Aporte '+esc(e.sis)+'</td><td class="n">−'+soles(f.ap)+'</td></tr><tr class="tot"><td>Neto a pagar</td><td class="n">'+soles(f.neto)+'</td></tr><tr><td class="mu">Aporte del empleador a EsSalud</td><td class="n mu">'+soles(f.ess)+'</td></tr></tbody></table></div>'}
function vBoletas(){const m=mesAdd(mesDe(HOY),-1);
 const L=S.bol.filter(b=>EMP[b.emp]&&enSede(EMP[b.emp])&&verFile(EMP[b.emp]));const conf=L.filter(b=>b.conf).length;
 return '<h1>Boletas de '+mesTxt(m)+'</h1><p class="lead">'+conf+' de '+L.length+' personas confirmaron la lectura. La constancia de entrega es uno de los registros que pide SUNAFIL.</p><div class="card">'+
 tbl(['Persona','Mes','Confirmación','Ver'],L.map(b=>[esc(EMP[b.emp].n),mesTxt(b.mes),b.conf?tag('Leída el '+fd(b.conf),'ok'):tag('Pendiente','warn'),verSueldo(EMP[b.emp])?'<button class="btn g s" data-act="verBol" data-id="'+b.emp+'" data-m="'+b.mes+'">Ver boleta</button>':'<span class="mu sm">Restringida</span>']),'stack')+'</div>';
}

/* ========== Provisiones ========== */
function vProv(){
 const ps=activos().filter(enSede).filter(e=>!hora(e)&&verSueldo(e));
 const P=ps.map(e=>({e,p:prov(e)}));const t=k=>r2(P.reduce((s,x)=>s+x.p[k],0));
 const m=+HOY.slice(5,7);
 return '<h1>Provisiones de CTS y gratificación</h1><p class="lead">Cálculo mensual para reservar caja. Gratificación en julio y diciembre (hasta el 15) con bonificación extraordinaria del 9 %; CTS se deposita en mayo y noviembre. El personal part time de menos de 4 horas no genera estos beneficios.</p>'+
 (m==12||m==7?'<div class="note b">Gratificación de '+(m==12?'diciembre':'julio')+': pagar hasta el 15/'+pad(m)+'. Monto estimado '+soles(t('gratiDic'))+' para '+plural(P.length,'persona','personas')+'.</div>':'')+
 '<div class="kpis">'+kpi('Provisión mensual de gratificación',s0(t('gratiMes')+t('bonif')),'incluye bonificación 9 %')+kpi('Provisión mensual de CTS',s0(t('ctsMes')))+kpi('Gratificación acumulada',s0(t('gratiAc')),'semestre en curso')+kpi('CTS acumulada',s0(t('ctsAc')),'desde el último depósito')+'</div>'+
 '<div class="card">'+tbl(['Persona',{t:'Básico',n:1},{t:'Asig.',n:1},{t:'Grati / mes',n:1},{t:'Bonif. 9 %',n:1},{t:'CTS / mes',n:1},{t:'Meses sem.',n:1},{t:'Gratificación del semestre',n:1}],[...P.map(({e,p})=>[esc(e.n),soles(p.b),soles(p.asig),soles(p.gratiMes),soles(p.bonif),soles(p.ctsMes),p.mGr,'<b>'+soles(p.gratiDic)+'</b>']),{tot:1,c:['Total','','',soles(t('gratiMes')),soles(t('bonif')),soles(t('ctsMes')),'',soles(t('gratiDic'))]}],'stack fix')+'<p class="sm mu" style="margin-top:8px">Fórmulas: gratificación = (básico + asignación) / 6 por mes trabajado; CTS = (básico + asignación + 1/6 de gratificación) / 12 por mes. Validar con el contador.</p></div>';
}

/* ========== Capacitaciones ========== */
function vCapac(){
 const ps=activos().filter(enSede);const nm=LEG.nota||14;
 const T=tabs('ct',[['mat','Matriz por persona'],['cur','Cumplimiento por curso'],['reg','Registrar nota']]);let b='';
 if(U.ct=='mat')b='<div class="card"><div class="scroll fix"><table class="mx"><thead><tr><th>Persona</th>'+CURSOS.map(c=>'<th title="'+esc(c.n)+'">'+esc(c.id)+'</th>').join('')+'<th>Avance</th></tr></thead><tbody>'+ps.map(e=>{let ok=0,tt=0;
  return '<tr><td>'+empBtn(e)+'<br><span class="mu sm">'+esc(pu(e.pu).n)+'</span></td>'+CURSOS.map(c=>{if(c.p!='all'&&!c.p.includes(e.pu))return '<td class="mu">·</td>';tt++;const n=S.capn.find(x=>x.id==e.id+'_'+c.id);if(n&&n.nota>=nm)ok++;
   return '<td>'+(n?'<span class="tag '+(n.nota>=nm?'ok':'bad')+'">'+n.nota+'</span>':'<span class="tag warn">—</span>')+'</td>'}).join('')+'<td>'+meter(ok/tt*100,ok<tt?'warn':'')+'</td></tr>'}).join('')+'</tbody></table></div><p class="sm mu" style="margin-top:8px">'+CURSOS.map(c=>c.id+': '+c.n).join(' · ')+'. Nota aprobatoria: '+nm+'.</p></div>';
 if(U.ct=='cur')b='<div class="card">'+tbl(['Curso',{t:'Horas',n:1},{t:'Obligados',n:1},{t:'Aprobados',n:1},{t:'Desaprobados',n:1},{t:'Pendientes',n:1},'Cumplimiento'],CURSOS.map(c=>{const ob=ps.filter(e=>c.p=='all'||c.p.includes(e.pu));const ns=ob.map(e=>S.capn.find(x=>x.id==e.id+'_'+c.id));const ap=ns.filter(n=>n&&n.nota>=nm).length,de=ns.filter(n=>n&&n.nota<nm).length;
  return [esc(c.n),c.h,ob.length,ap,de,ob.length-ap-de,'<div style="display:flex;gap:8px;align-items:center">'+meter(ob.length?ap/ob.length*100:100,ap<ob.length?'warn':'')+'<span class="sm">'+Math.round(ob.length?ap/ob.length*100:100)+' %</span></div>']}),'stack fix')+'<p class="sm mu" style="margin-top:8px">SST exige al menos 4 capacitaciones al año (Ley 29783). El cuadro de puestos con exámenes lo enviará Raúl; esta matriz ya está lista para recibirlo.</p></div>';
 if(U.ct=='reg')b='<div class="card"><form data-form="nota"><div class="row"><label class="fld" for="ne"><span>Persona</span><select id="ne" name="emp">'+empOpts(ps)+'</select></label><label class="fld" for="nc"><span>Curso</span><select id="nc" name="cur">'+CURSOS.map(c=>opt(c.id,c.n)).join('')+'</select></label><label class="fld" for="nn"><span>Nota (0 a 20)</span><input id="nn" name="nota" type="number" min="0" max="20" required></label><label class="fld" for="nf"><span>Fecha</span><input id="nf" name="f" type="date" value="'+HOY+'"></label><button class="btn">Guardar nota</button></div></form></div>';
 return '<h1>Capacitaciones y evaluaciones</h1><p class="lead">Cursos obligatorios por puesto, notas y cumplimiento. Se adjuntan a los reportes del 12 y del 25.</p>'+T+b;
}

/* ========== Disciplina y reconocimientos ========== */
function puntos(e){const w=ventana(mesDe(HOY)),r=resumenAsis(e,w.de,w.a);let p=0;const det=[];
 if(r.prog>=5&&r.tard==0&&r.falta==0){p+=10;det.push('Puntualidad perfecta +10')}
 const ap=S.capn.filter(c=>c.emp==e.id&&c.nota>=(LEG.nota||14)&&dd(c.f,HOY)<=60).length;if(ap){p+=5*ap;det.push('Capacitación aprobada +'+5*ap)}
 if(r.tard){p-=2*r.tard;det.push('Tardanzas −'+2*r.tard)}if(r.falta){p-=5*r.falta;det.push('Faltas −'+5*r.falta)}
 const mm=S.sol.filter(s=>s.tipo=='memo'&&s.emp==e.id&&s.d.dec&&s.d.dec!='Archivar sin sanción'&&dd(s.f,HOY)<=60).length;if(mm){p-=10*mm;det.push('Memo con sanción −'+10*mm)}
 return{p,det}}
function vDisc(){
 const T=tabs('dt',[['memos','Memos y sanciones'],['rit','Reglamento interno (RIT)'],['pts','Reconocimientos y puntos']]);let b='';
 if(U.dt=='memos'){const L=S.sol.filter(s=>s.tipo=='memo'&&EMP[s.emp]&&enSede(EMP[s.emp])).sort((a,b)=>a.f<b.f?1:-1);
  b='<div class="row"><button class="btn" data-act="nuevoMemo">Registrar memo</button></div><div class="card">'+tbl(['Fecha','Persona','Falta','Descargo','Decisión','Avance'],L.map(s=>[fdt(s.f),empBtn(EMP[s.emp]),esc(s.d.falta)+'<br><span class="mu sm">'+esc(s.d.det||'')+'</span>',esc(s.d.desc||'—'),esc(s.d.dec||'—')+(s.d.dec=='Suspensión'?' ('+(s.d.susp||1)+' d desde '+fd(s.d.fsusp)+')':''),pasosHTML(s)]),'stack')+'<p class="sm mu" style="margin-top:8px">El trabajador presenta su descargo desde su portal en 48 horas. Las suspensiones se descuentan en la planilla del periodo.</p></div>'}
 if(U.dt=='rit')b='<div class="note">Borrador para revisar con Diego antes de aplicarlo. Toda sanción requiere memo escrito, plazo de descargo y decisión documentada.</div><div class="card">'+tbl(['Gravedad','Falta','Sanción sugerida'],RIT.map(r=>[tag(r[0],r[0]=='Leve'?'warn':'bad'),esc(r[1]),esc(r[2])]),'stack')+'</div>';
 if(U.dt=='pts'){const L=activos().filter(enSede).map(e=>({e,...puntos(e)})).sort((a,b)=>b.p-a.p);
  b='<div class="note">Esquema de puntos en borrador: primero hay que definir puntos y sanciones con la gerencia y validar con Diego si el RC puede atarse a ellos.</div><div class="card">'+tbl(['#','Persona',{t:'Puntos',n:1},'Detalle'],L.map((x,i)=>[i+1,empBtn(x.e),'<b>'+x.p+'</b>',esc(x.det.join(' · ')||'Sin movimientos')]),'stack')+'</div>'}
 return '<h1>Disciplina y reconocimientos</h1><p class="lead">Memos con descargo y decisión de gerencia, reglamento interno con escala de sanciones y un esquema de reconocimiento por puntos.</p>'+T+b;
}

/* ========== Contratos ========== */
function vContratos(){
 const ps=activos().filter(enSede).filter(e=>e.fin&&dd(HOY,e.fin)<=60).sort((a,b)=>a.fin<b.fin?-1:1);
 const prueba=activos().filter(enSede).filter(e=>{const n=dd(HOY,addM(e.ing,3));return n>=0&&n<=45});
 const ceseC=id=>S.sol.some(s=>s.tipo=='cese'&&s.emp==id&&s.est=='En curso');
 return '<h1>Contratos y renovaciones</h1><p class="lead">Ciclo mensual: el Administrador decide; la renovación por defecto es de 3 meses. No renovar abre el flujo de salida con el motivo «Término de contrato».</p>'+
 '<div class="card"><h2>Vencen en los próximos 60 días ('+ps.length+')</h2>'+tbl(['Persona','Puesto','Modalidad','Vence',{t:'Días',n:1},'Contratos previos','Decisión'],ps.map(e=>[empBtn(e),esc(pu(e.pu).n),esc(e.mod),fdt(e.fin),dd(HOY,e.fin),e.contratos.length,ceseC(e.id)?tag('Salida en curso','bad'):(rolIs('ADM','GO','GG')?'<button class="btn s" data-act="renovar" data-id="'+e.id+'">Renovar 3 meses</button> <button class="btn r s" data-act="noRenovar" data-id="'+e.id+'">No renovar</button>':'')]),'stack')+'</div>'+
 '<div class="card"><h2>Fin del periodo de prueba (próximos 45 días)</h2>'+tbl(['Persona','Ingreso','Fin del periodo de prueba','Capacitación'],prueba.map(e=>{const n=S.capn.filter(c=>c.emp==e.id).length;return [empBtn(e),fdt(e.ing),fdt(addM(e.ing,3)),n?plural(n,'curso','cursos'):tag('Sin cursos','warn')]}),'stack')+'<p class="sm mu" style="margin-top:8px">Dentro del periodo de prueba se puede terminar sin expresar causa, pagando lo trabajado y los beneficios proporcionales (validar con Diego).</p></div>';
}

/* ========== Salida o cese ========== */
function vCeses(){
 const m0=mesDe(HOY);const meses=[5,4,3,2,1,0].map(k=>mesAdd(m0,-k));
 const ex=S.emp.filter(e=>e.cese&&enSede(e)).sort((a,b)=>a.cese.f<b.cese.f?1:-1);const ex6=ex.filter(e=>meses.includes(mesDe(e.cese.f)));
 const enc=S.sol.filter(s=>s.tipo=='cese'&&['En curso','Devuelta'].includes(s.est)&&EMP[s.emp]&&enSede(EMP[s.emp]));
 const dot=activos().filter(enSede).length;const vol=ex6.filter(e=>e.cese.tipo=='Voluntario').length;
 const rProm=meses.reduce((t,m)=>t+rotMes(m),0)/meses.length;
 const rotT='<div class="card" style="margin-bottom:14px"><h2>Rotación por mes</h2>'+tbl(['Mes',{t:'Personas al inicio',n:1},{t:'Personas al cierre',n:1},{t:'Dotación promedio',n:1},{t:'Bajas',n:1},{t:'Rotación',n:1}],meses.map(m=>{const r=rotMes(m);return [MES[+m.slice(5)-1]+' '+m.slice(0,4)+(m==m0?' <span class="mu sm">(en curso)</span>':''),dotIni(m),dotEn(finMes(m)),dotProm(m).toFixed(1),bajasMes(m).length,'<b style="color:var(--'+(r>META_ROT?'bad':'ok')+')">'+r.toFixed(1)+' %</b>']}),'stack')+'<p class="sm mu">Rotación = bajas del mes ÷ ((personas al inicio + personas al cierre) ÷ 2) × 100. Meta: 6,25 % al mes, que equivale a 75 % al año.</p></div>';
 const ten=ex6.length?Math.round(ex6.reduce((t,e)=>t+mesesEntre(e.ing,e.cese.f),0)/ex6.length):0;
 const porP={};ex6.forEach(e=>{const n=pu(e.pu).n;porP[n]=(porP[n]||0)+1});
 return '<h1>Salida o cese</h1><p class="lead">Cada salida exige un motivo, el checklist de documentos y activos, la liquidación que envía el contador y la entrevista de salida. Así el indicador de rotación explica por qué se va la gente.</p>'+
 '<div class="row"><button class="btn" data-act="cese">Registrar salida</button></div>'+
 '<div class="kpis">'+kpi('Bajas en 6 meses',String(ex6.length),(ex6.length/6).toFixed(1)+' por mes · meta 2',ex6.length/6>2?'up':'dn')+kpi('Rotación mensual promedio',rProm.toFixed(1)+' %','bajas ÷ dotación promedio del mes · meta 6,25 %',rProm>META_ROT?'up':'dn')+kpi('Rotación anualizada',Math.round(rProm*12)+' %','promedio mensual × 12 · meta 75 %',rProm*12>75?'up':'dn')+kpi('Voluntarias',vol+' de '+ex6.length,Math.round(vol/Math.max(1,ex6.length)*100)+' %')+kpi('Permanencia promedio',ten+' meses','de quienes se fueron',ten<6?'up':'eq')+'</div>'+rotT+
 '<div class="g2" style="margin-bottom:14px"><div class="card"><h2>Salidas en curso ('+enc.length+')</h2>'+(enc.length?enc.map(s=>'<div class="li"><div class="grow"><b>'+esc(solTxt(s))+'</b>'+pasosHTML(s)+'<span class="sm mu">Checklist: '+CHK_CESE.filter(c=>(s.d.chk||{})[c[0]]).length+' de '+CHK_CESE.length+'</span></div></div>').join(''):'<div class="empty">Sin salidas en curso.</div>')+'</div>'+
 '<div class="card"><h2>Bajas por puesto, 6 meses</h2>'+Object.entries(porP).sort((a,b)=>b[1]-a[1]).map(([n,v])=>'<div class="hb"><span>'+esc(n)+'</span><span class="t"><i style="width:'+(v/Math.max(...Object.values(porP))*100)+'%"></i></span><b style="text-align:right">'+v+'</b></div>').join('')+'<p class="sm mu" style="margin-top:8px">Mozos y ayudantes de cocina concentran las salidas; el turno nocturno y la oferta salarial son los motivos que más se repiten.</p></div></div>'+
 '<div class="card"><h2>Historial de bajas</h2>'+tbl(['Persona','Puesto','Sede','Ingreso','Cese','Tipo','Motivo','Recontratable'],ex.map(e=>[esc(e.n),esc(pu(e.pu).n),esc(sedeN(e.sede)),fdt(e.ing),fdt(e.cese.f),tag(e.cese.tipo,e.cese.tipo=='Voluntario'?'ac':'bad'),esc(e.cese.mot),e.cese.recon?'Sí':'No']),'stack')+'</div>';
}
function formCese(eid,mo){const ps=activos().filter(enSede).filter(e=>e.id!=CU.emp&&!S.sol.some(s=>s.tipo=='cese'&&s.emp==e.id&&s.est=='En curso')&&verFile(e));
 return '<form data-form="cese"><div class="g2" style="gap:10px"><label class="fld" for="ce"><span>Trabajador</span><select id="ce" name="emp">'+empOpts(ps,eid)+'</select></label><label class="fld" for="cf"><span>Último día de trabajo</span><input id="cf" name="f" type="date" value="'+D(15)+'" required></label>'+
 '<label class="fld" for="cm"><span>Motivo (obligatorio)</span><select id="cm" name="mot" required>'+opt('','Elige un motivo')+Object.entries(MOT).map(([t,l])=>'<optgroup label="'+t+'">'+l.map(x=>opt(t+'|'+x,x,mo)).join('')+'</optgroup>').join('')+'</select></label><label class="fld" for="cr"><span>Recontratable</span><select id="cr" name="recon">'+opt('1','Sí')+opt('0','No')+'</select></label></div>'+
 '<label class="fld" for="cd" style="margin-top:10px"><span>Detalle (qué pasó, qué se pudo evitar)</span><textarea id="cd" name="det" required></textarea></label><div class="row" style="margin-top:12px"><button class="btn">Registrar salida</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>'}

/* ========== SUNAFIL ========== */
function vSunafil(){
 const ps=activos().filter(enSede);const tot=activos().length;
 const ob=[['contrato','Contrato firmado y registrado'],['treg','Alta en T-Registro'],['boletaD','Acuerdo de boleta digital'],['rit','Entrega del RIT con cargo'],['exam','Examen médico ocupacional'],['carne','Carné de sanidad vigente'],['svl','Seguro Vida Ley: DJ de beneficiarios']];
 const rows=ob.map(([k,t])=>{const ap=ps.filter(e=>docsReq(e).includes(k));const ok=ap.filter(e=>docEst(e,k).k!='bad');const p=ap.length?ok.length/ap.length*100:100;
  return [esc(t),ok.length+' / '+ap.length,'<div style="display:flex;gap:8px;align-items:center">'+meter(p,p<80?'bad':p<100?'warn':'')+'<span class="sm">'+Math.round(p)+' %</span></div>',esc(ap.filter(e=>docEst(e,k).k=='bad').map(e=>e.n).join(', ')||'—')]});
 const sst=CURSOS.find(c=>c.id=='SST');const sstOk=ps.filter(e=>{const n=S.capn.find(x=>x.id==e.id+'_SST');return n&&n.nota>=(LEG.nota||14)}).length;
 const bolC=S.bol.filter(b=>b.conf).length,bolT=S.bol.length;
 const all=rows.length;const glob=Math.round(ob.reduce((t,[k])=>{const ap=ps.filter(e=>docsReq(e).includes(k));return t+(ap.length?ap.filter(e=>docEst(e,k).k!='bad').length/ap.length:1)},0)/ob.length*100);
 return '<h1>Cumplimiento SUNAFIL: '+glob+' % de los registros en regla</h1><p class="lead">Lo que pediría un inspector, calculado con el file digital de cada persona. Cada fila dice quién falta.</p>'+
 '<div class="kpis">'+kpi('Cumplimiento documental',glob+' %','',glob<90?'up':'dn')+kpi('Capacitación SST aprobada',sstOk+' / '+ps.length)+kpi('Boletas con constancia',bolC+' / '+bolT)+kpi('Registro de asistencia','Huellero','2 sedes conectadas')+'</div>'+
 '<div class="card">'+tbl(['Obligación','En regla','Avance','Falta'],rows,'stack')+'</div>'+
 '<div class="card"><h2>Seguridad y salud en el trabajo</h2>'+tbl(['Requisito','Estado'],[['Comité de SST (desde 20 trabajadores; hoy '+tot+')',tot>=20?tag('Corresponde: conformar por elección','bad'):tag('Supervisor de SST','ok')],['Plan y programa anual de SST',tag('Por elaborar','warn')],['IPERC por puesto (cocina, barra, salón)',tag('Por elaborar','warn')],['4 capacitaciones de SST al año',tag(sstOk+' aprobados en el curso básico','warn')],['Registro de accidentes e incidentes',tag('Plantilla lista','ok')],['Exámenes médicos ocupacionales',tag('Ver fila de examen médico','info')]],'stack')+'</div>';
}

/* ========== Reportes ========== */
function datosReporte(k){
 const ps=activos().filter(enSede);const w=ventana(mesDe(HOY));const hasta=k=='12'?mesDe(HOY)+'-12':HOY;
 const r=ps.map(e=>({e,a:resumenAsis(e,w.de,hasta<HOY?hasta:D(-1))}));
 const L=['Reporte del '+k+' · '+(U.sede=='ALL'?'Ucello y Aviación':sedeN(U.sede))+' · '+fdt(HOY),'',
 'Dotación: '+ps.length+' personas activas.',
 'Asistencia del periodo (desde '+fdt(w.de)+'): '+r.reduce((t,x)=>t+x.a.falta,0)+' faltas, '+r.reduce((t,x)=>t+x.a.tard,0)+' tardanzas ('+r.reduce((t,x)=>t+x.a.min,0)+' min), '+r.reduce((t,x)=>t+x.a.inc,0)+' marcas incompletas.',
 'Más tardanzas: '+r.filter(x=>x.a.min).sort((a,b)=>b.a.min-a.a.min).slice(0,3).map(x=>x.e.n+' ('+x.a.min+' min)').join(', ')+'.',
 'Descansos médicos en curso: '+ps.filter(e=>dia(e,HOY).k=='dm').map(e=>e.n).join(', ')+'.',
 'Vacaciones en curso: '+(ps.filter(e=>dia(e,HOY).k=='vac').map(e=>e.n).join(', ')||'ninguna')+'.',
 'Capacitación: '+S.capn.filter(c=>c.nota<(LEG.nota||14)).length+' evaluaciones desaprobadas por reprogramar.',
 'Bajas del mes: '+bajasMes(mesDe(HOY)).length+'; salidas en curso: '+S.sol.filter(s=>s.tipo=='cese'&&s.est=='En curso').length+'.',
 'Contratos que vencen en 30 días: '+(ps.filter(e=>e.fin&&dd(HOY,e.fin)<=30&&dd(HOY,e.fin)>=0).map(e=>e.n+' ('+fd(e.fin)+')').join(', ')||'ninguno')+'.',
 'Pendientes de aprobación: '+S.sol.filter(s=>s.est=='En curso').length+'.'];
 return{L,r}}
function vReportes(){const d12=datosReporte('12'),d25=datosReporte('25');
 const card=(k,d)=>'<div class="card"><h2>Reporte del '+k+'</h2><pre class="prompt" style="max-height:none">'+esc(d.L.join('\n'))+'</pre><div class="row" style="margin-top:10px"><button class="btn g" data-act="copiar" data-k="'+k+'">Copiar texto</button><button class="btn g" data-act="xlsRep" data-k="'+k+'">Descargar Excel</button></div></div>';
 return '<h1>Reportes del 12 y del 25</h1><p class="lead">El del 12 cierra la primera quincena; el del 25 acompaña el corte de asistencia. Incluyen asistencia, salud, vacaciones, capacitación, salidas y pendientes.</p><div class="g2">'+card('12',d12)+card('25',d25)+'</div>'+
 '<div class="card"><h2>Exportaciones</h2><div class="row"><button class="btn g" data-act="xlsPersonal">Personal</button><button class="btn g" data-act="xlsAsis">Asistencia del periodo</button><button class="btn g" data-act="xlsPlanilla">Planilla del mes</button><button class="btn g" data-act="xlsCeses">Bajas y motivos</button></div></div>';
}

/* ========== Configuración ========== */
function vConfig(){const ed=rolIs('GO','GG');
 return '<h1>Configuración</h1><p class="lead">Empresas y sedes, parámetros legales que usan los cálculos, feriados, usuarios y la matriz de permisos.'+(ed?'':' Solo la gerencia puede editar los parámetros.')+'</p>'+
 '<div class="g2"><div class="card"><h2>Sedes</h2>'+tbl(['Sede','Empresa','Régimen','Huellero','Estado'],SEDES.map(s=>[esc(s.n),esc(s.emp),esc(s.reg),esc(s.huellero),tag(s.est,'ok')]),'stack')+'<p class="sm mu" style="margin-top:8px">Hashi Toshi SAC (pequeña empresa) queda pendiente de configurar.</p></div>'+
 '<div class="card"><h2>Parámetros legales</h2><form data-form="legal">'+tbl(['Parámetro',{t:'Valor',n:1}],S.legal.map(l=>[esc(l.c),ed?'<input name="'+l.id+'" type="number" step="0.001" value="'+l.v+'" style="width:110px;text-align:right" aria-label="'+esc(l.c)+'">':l.v]))+(ed?'<div class="row" style="margin-top:10px"><button class="btn">Guardar parámetros</button></div>':'')+'</form></div></div>'+
 '<div class="card"><h2>Usuarios</h2>'+tbl(['Usuario','Nombre','Rol','PIN'],USERS.map(u=>[esc(u.u),esc((EMP[u.emp]||{}).n||''),esc(R[u.rol]),'••••']),'stack')+'<p class="sm mu" style="margin-top:8px">En la aplicación real los PIN se guardan cifrados y cada persona puede cambiarlo.</p></div>'+
 '<div class="card"><h2>Matriz de permisos</h2><div class="scroll"><table class="mx"><thead><tr><th>Módulo</th>'+Object.keys(R).map(r=>'<th>'+esc(R[r])+'</th>').join('')+'</tr></thead><tbody>'+VIEWS.map(v=>'<tr><td>'+esc(v[1])+'</td>'+Object.keys(R).map(r=>'<td>'+(v[3].includes(r)?'<span class="tag ok">Sí</span>':'<span class="mu">—</span>')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><ul class="sm mu" style="margin-top:10px"><li>Sueldos de gerencia: solo el Gerente General.</li><li>File del Gerente General: solo él.</li><li>Nadie aprueba lo propio.</li><li>Memos y descansos médicos: el Asistente registra; el detalle lo ven el Administrador y la gerencia.</li></ul></div>'+
 '<div class="card"><h2>Feriados</h2>'+tbl(['Fecha','Feriado'],FERIADOS.filter(f=>f[0]>=D(-30)).map(f=>[fdt(f[0])+' · '+DSEM[dow(f[0])],esc(f[1])]),'stack')+'<p class="sm mu" style="margin-top:8px">Los de 2027 son estimados: confirmar con el calendario oficial.</p></div>'+
 (ed?'<div class="card"><h2>Datos de demostración</h2><p class="sm mu">Borra todo lo registrado y vuelve a los datos de ejemplo, para todos los usuarios.</p><button class="btn r" data-act="reset">Restaurar datos de ejemplo</button></div>':'')+
 '<details class="card"><summary>Registro de auditoría ('+S.log.length+')</summary><div style="margin-top:10px">'+tbl(['Fecha','Usuario','Acción'],S.log.slice(0,80).map(l=>[esc(l.t),esc(nomU(l.u)),esc(l.a)]),'stack')+'</div></details>';
}

/* ========== Hoja de ruta ========== */
function vRuta(){const g=[...new Set(S.ruta.map(r=>r.g))];const done=S.ruta.filter(r=>r.v).length;
 return '<h1>Hoja de ruta: '+done+' de '+S.ruta.length+' puntos resueltos</h1><p class="lead">Pendientes del proyecto, validaciones con el abogado y el contador, y lo que falta para pasar de prototipo a aplicación real. Marca cada punto cuando se cierre.</p>'+
 '<div class="g2">'+g.map(x=>{const L=S.ruta.filter(r=>r.g==x);return '<div class="card"><h2>'+esc(x)+' <span class="mu sm">'+L.filter(r=>r.v).length+'/'+L.length+'</span></h2>'+L.map(r=>'<label class="row" style="margin:0 0 8px;align-items:flex-start;flex-wrap:nowrap"><input type="checkbox" data-ch="ruta" data-id="'+r.id+'"'+(r.v?' checked':'')+(rolIs('GO','GG','ADM')?'':' disabled')+'> <span class="sm"'+(r.v?' style="text-decoration:line-through;color:var(--mu)"':'')+'>'+esc(r.t)+'</span></label>').join('')+'</div>'}).join('')+'</div>'+
 '<details class="card"><summary>Prompt maestro usado para construir esta versión</summary><pre class="prompt">'+esc(PROMPT)+'</pre><div class="row" style="margin-top:10px"><button class="btn g" data-act="copiarPrompt">Copiar prompt</button></div></details>';
}

/* ========== Mi portal ========== */
function vPortal(){
 const e=EMP[CU.emp];if(!e)return '<div class="empty">Tu usuario no tiene ficha.</div>';
 const v=vacSaldo(e);const w=ventana(mesDe(HOY)),r=resumenAsis(e,w.de,w.a);
 let prox=null;for(let o=0;o<14&&!prox;o++){const f=D(o),x=dia(e,f);if(x.k=='prog')prox={f,t:x.turno}}
 const mis=S.sol.filter(s=>s.emp==e.id&&s.tipo!='pl').sort((a,b)=>a.f<b.f?1:-1);
 const memoPend=S.sol.filter(s=>s.tipo=='memo'&&s.emp==e.id&&puede(s,CU));
 const bol=S.bol.filter(b=>b.emp==e.id).sort((a,b)=>a.mes<b.mes?1:-1);
 const caps=CURSOS.filter(c=>c.p=='all'||c.p.includes(e.pu));
 const just=[];for(let o=-3;o<0;o++){const f=D(o),x=dia(e,f);if(['tard','falta','inc'].includes(x.k)&&!x.j&&!S.sol.some(s=>s.tipo=='just'&&s.emp==e.id&&s.d.fecha==f&&s.est!='Rechazada'))just.push({f,x})}
 const sem=Array.from({length:7},(_,i)=>D(i));
 return '<h1>Hola, '+esc(e.n.split(' ')[0])+'</h1><p class="lead">'+esc(pu(e.pu).n)+' · '+esc(sedeN(e.sede))+'. Aquí ves solo tu información y haces tus solicitudes.</p>'+
 (memoPend.length?'<div class="note b">Tienes un memo por responder: '+esc(memoPend[0].d.falta)+'. <button class="btn s" data-act="sact" data-id="'+memoPend[0].id+'" data-k="ok">Presentar descargo</button></div>':'')+
 (just.length?'<div class="note">Tienes '+plural(just.length,'marca','marcas')+' por justificar (plazo de 3 días). '+just.map(j=>'<button class="btn s g" data-act="justif" data-f="'+j.f+'" data-c="'+esc(j.x.k=='falta'?'Falta':j.x.k=='tard'?'Tardanza':'Marca incompleta')+'">'+fd(j.f)+': '+esc(j.x.t)+'</button>').join(' ')+'</div>':'')+
 '<div class="kpis">'+kpi('Próximo turno',prox?fd(prox.f)+' <span class="sm mu">'+esc(prox.t.replace('-',' a '))+'</span>':'—')+kpi('Vacaciones pendientes',String(v.pend),'adelantables '+v.adelantable+' · vendibles '+v.vendible)+kpi('Tardanzas del periodo',r.tard+' · '+r.min+' min',r.falta?plural(r.falta,'falta','faltas'):'sin faltas',r.min?'up':'dn')+kpi('Última boleta',bol[0]?MESC[+bol[0].mes.slice(5)-1]+' '+bol[0].mes.slice(0,4):'—',bol[0]?(bol[0].conf?'leída':'por confirmar'):'',bol[0]&&!bol[0].conf?'up':'eq')+'</div>'+
 '<div class="card"><h2>Solicitar</h2><div class="row" style="margin:0"><button class="btn" data-act="pVac">Vacaciones</button><button class="btn g" data-act="pTurno">Cambio de turno</button><button class="btn g" data-act="pDM">Descanso médico</button><button class="btn g" data-act="justif" data-f="'+D(-1)+'" data-c="Tardanza">Justificar una marca</button></div></div>'+
 '<div class="g2" style="margin-bottom:14px"><div class="card"><h2>Mis turnos, próximos 7 días</h2><div class="list">'+sem.map(f=>'<div class="li"><b class="disp nw" style="width:76px">'+DSEM[dow(f)]+' '+fd(f)+'</b><span class="grow">'+celda(e,f)+'</span></div>').join('')+'</div></div>'+
 '<div class="card"><h2>Mis solicitudes</h2>'+(mis.length?'<div class="list">'+mis.slice(0,8).map(s=>'<div class="li"><div class="grow"><b class="sm">'+esc(FL[s.tipo].n)+'</b> '+estTag(s)+'<br><span class="sm mu">'+esc(solTxt(s))+'</span>'+(s.est=='En curso'||s.est=='Devuelta'?'<br><span class="sm mu">Ahora: '+esc((FL[s.tipo].p[s.paso]||{}).t||'')+'</span>':'')+'</div></div>').join('')+'</div>':'<div class="empty">Aún no tienes solicitudes.</div>')+'</div></div>'+
 '<div class="g2"><div class="card"><h2>Mis boletas</h2>'+tbl(['Mes','Estado',''],bol.map(b=>[mesTxt(b.mes),b.conf?tag('Leída','ok'):tag('Por confirmar','warn'),'<button class="btn g s" data-act="verBol" data-id="'+e.id+'" data-m="'+b.mes+'">Ver</button>'+(b.conf?'':' <button class="btn s" data-act="confBol" data-id="'+b.id+'">Confirmar lectura</button>')]))+'</div>'+
 '<div class="card"><h2>Mis capacitaciones</h2>'+tbl(['Curso','Nota'],caps.map(c=>{const n=S.capn.find(x=>x.id==e.id+'_'+c.id);return [esc(c.n),n?tag(n.nota+(n.nota>=(LEG.nota||14)?' · aprobado':' · desaprobado'),n.nota>=(LEG.nota||14)?'ok':'bad'):tag('Pendiente','warn')]}))+'</div></div>';
}
