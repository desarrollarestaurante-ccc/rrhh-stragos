
/* ========== Render ========== */
const VF={panel:vPanel,bandeja:vBandeja,portal:vPortal,personal:vPersonal,puestos:vPuestos,recl:vRecl,turnos:vTurnos,asis:vAsis,vac:vVac,dm:vDM,planilla:vPlanilla,boletas:vBoletas,prov:vProv,capac:vCapac,disc:vDisc,contratos:vContratos,ceses:vCeses,sunafil:vSunafil,reportes:vReportes,config:vConfig,ruta:vRuta};
const PROMPT=__PROMPT__;
function render(err){
 const root=document.getElementById('root');
 if(!CU){root.innerHTML=vLogin(err);return}
 if(!tiene(U.view))U.view=misVistas()[0][0];
 let body='';try{body=VF[U.view]()}catch(x){console.error(x);body='<div class="note b">No se pudo mostrar este módulo. Vuelve al panel o recarga la página.</div>'}
 root.innerHTML=shell(body);paintSync();
}
function ir(v,id){U.view=v;if(v=='personal')U.sel=id||null;if(id&&v=='personal')U.tab='datos';try{history.replaceState(null,'','#'+v)}catch(e){}const n=document.getElementById('nav');if(n)n.classList.remove('open');render();window.scrollTo(0,0)}
function putMany(col,recs,why){const t=Date.now();recs.forEach(r=>{const key=col+'__'+r.id;OV[key]=clone(r);if(DB&&!DB.bulk){try{DB.collection('rec').doc(key).set({c:col,i:r.id,j:JSON.stringify(r),t}).catch(()=>{})}catch(e){}}});if(DB&&DB.bulk){try{DB.bulk(recs.map(r=>({c:col,i:r.id,j:r,t}))).catch(()=>toast('No se pudo guardar en la base compartida'))}catch(e){}}saveLocal();if(why)logA(why);rebuild();render()}
const fdata=f=>{const o={};new FormData(f).forEach((v,k)=>{o[k]=v});return o};
const fileOk=(inp)=>{const f=inp&&inp.files&&inp.files[0];if(!f)return null;if(f.size>250*1024){toast('El archivo pesa más de 250 KB');return false}return f.name};

/* ========== Clics ========== */
const ACT={
 close:()=>cerrar(),
 okc:()=>{const f=PEND;PEND=null;cerrar();if(f)f()},
 pick:el=>{const i=document.getElementById('lu');i.value=el.dataset.u;document.getElementById('lpin').focus()},
 go:el=>ir(el.dataset.v,el.dataset.id),
 file:el=>ir('personal',el.dataset.id),
 back:()=>{U.sel=null;render()},
 tab:el=>{U[el.dataset.k]=el.dataset.v;render()},
 menu:()=>document.getElementById('nav').classList.toggle('open'),
 theme:()=>{THEME={auto:'light',light:'dark',dark:'auto'}[THEME];try{localStorage.setItem('stragos_theme',THEME)}catch(e){}applyTheme();render()},
 logout:()=>{logA('Cerró sesión');CU=null;try{sessionStorage.removeItem('stragos_u')}catch(e){}render()},
 sact:el=>abrirAccion(el.dataset.id,el.dataset.k),
 nuevoEmp:()=>modal('Nuevo trabajador',formEmp()),
 editEmp:el=>modal('Editar datos',formEmp(EMP[el.dataset.id])),
 cese:el=>modal('Registrar salida',formCese(el.dataset.id)),
 noRenovar:el=>modal('No renovar: registrar salida',formCese(el.dataset.id,'Involuntario|Término de contrato (no renovado)')),
 renovar:el=>{const e=EMP[el.dataset.id];const nf=addD(addM(addD(e.fin,1),3),-1);confirmar('Renovar el contrato de '+e.n+' del '+fdt(addD(e.fin,1))+' al '+fdt(nf)+'?',()=>{const x=clone(e);x.contratos.push({n:x.contratos.length+1,ini:addD(e.fin,1),fin:nf,tipo:e.mod,firm:false});x.fin=nf;put('emp',x,'Renovó el contrato de '+e.n+' hasta '+fdt(nf))})},
 anularDoc:el=>{const e=EMP[el.dataset.id],k=el.dataset.k;confirmar('Anular «'+docN(k)+'» de '+e.n+'? Quedará registrado en el historial.',()=>{const x=clone(e);x.docs[k].anul=true;put('emp',x,'Anuló '+docN(k)+' de '+e.n)})},
 editPu:el=>{const p=pu(el.dataset.id);modal('Editar '+p.n,'<form data-form="pz" data-id="'+p.id+'"><div class="row"><label class="fld" for="ps"><span>Sueldo de referencia (S/)</span><input id="ps" name="s" type="number" step="0.01" value="'+p.s+'"></label><label class="fld" for="puc"><span>Plazas Ucello</span><input id="puc" name="UC" type="number" min="0" value="'+(p.pl.UC||0)+'"></label><label class="fld" for="pav"><span>Plazas Aviación</span><input id="pav" name="AV" type="number" min="0" value="'+(p.pl.AV||0)+'"></label></div><div class="row"><button class="btn">Guardar</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>')},
 nuevaVac:()=>modal('Nuevo requerimiento de personal','<form data-form="vacante"><div class="g2" style="gap:10px"><label class="fld" for="rp"><span>Puesto</span><select id="rp" name="pu">'+PUESTOS.filter(p=>!GER.includes(p.id)).map(p=>opt(p.id,p.n)).join('')+'</select></label><label class="fld" for="rs"><span>Sede</span><select id="rs" name="sede">'+SEDES.map(s=>opt(s.id,s.n,U.sede)).join('')+'</select></label><label class="fld" for="rn"><span>Plazas</span><input id="rn" name="plazas" type="number" min="1" value="1"></label><label class="fld" for="rc"><span>Canal</span><select id="rc" name="canal">'+['Reclutadora','Bolsa de empleo','Referidos','Redes sociales'].map(x=>opt(x,x)).join('')+'</select></label></div><div class="row" style="margin-top:12px"><button class="btn">Enviar a gerencia</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>'),
 nuevoCand:()=>{const ab=S.sol.filter(s=>s.tipo=='vacante'&&s.est=='Aprobada');modal('Nuevo candidato','<form data-form="cand"><div class="g2" style="gap:10px"><label class="fld" for="kn"><span>Nombre</span><input id="kn" name="n" required></label><label class="fld" for="kv"><span>Vacante</span><select id="kv" name="vac">'+ab.map(v=>opt(v.id,pu(v.d.pu).n+' · '+sedeN(v.d.sede),U.vf)).join('')+'</select></label><label class="fld" for="kt"><span>Teléfono</span><input id="kt" name="tel"></label><label class="fld" for="kc"><span>Canal</span><select id="kc" name="canal">'+['Reclutadora','Bolsa de empleo','Referidos','Redes sociales'].map(x=>opt(x,x)).join('')+'</select></label></div><div class="row" style="margin-top:12px"><button class="btn">Agregar</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>')},
 mvC:el=>{const c=clone(S.cand.find(x=>x.id==el.dataset.id));const i=ETAPAS.indexOf(c.et)+(+el.dataset.d);if(i<0||i>4)return;
  if(ETAPAS[i]=='Entrevista'||ETAPAS[i]=='Referencias'){}c.et=ETAPAS[i];put('cand',c,'Movió a '+c.n+' a '+c.et)},
 descC:el=>{const c=S.cand.find(x=>x.id==el.dataset.id);modal('Desestimar a '+c.n,'<form data-form="desc" data-id="'+c.id+'"><label class="fld" for="dm1"><span>Motivo</span><select id="dm1" name="mot">'+['No tiene disponibilidad nocturna','No asistió a la entrevista','Referencias negativas','Desistió','No cumple el perfil'].map(x=>opt(x,x)).join('')+'</select></label><div class="row" style="margin-top:12px"><button class="btn r">Desestimar</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>')},
 ingresoC:el=>{const c=S.cand.find(x=>x.id==el.dataset.id);modal('Registrar ingreso de '+c.n,'<form data-form="ingreso" data-id="'+c.id+'"><div class="row"><label class="fld" for="ii"><span>Fecha de ingreso</span><input id="ii" name="ing" type="date" value="'+D(1)+'"></label><label class="fld" for="if"><span>Fin del primer contrato</span><input id="if" name="fin" type="date" value="'+addM(D(1),3)+'"></label></div><p class="sm mu">Se crea su file con el checklist de ingreso. El periodo de prueba es de 3 meses.</p><div class="row"><button class="btn">Registrar ingreso</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>')},
 reponerC:el=>moverCand(el.dataset.id,null),
 publicar:el=>put('pub',{id:el.dataset.s+'_'+el.dataset.l,por:CU.u,f:HOY},'Publicó turnos de '+sedeN(el.dataset.s)+' semana '+fd(el.dataset.l)),
 wk:el=>{const d=+el.dataset.d;U.wk=d==0?0:U.wk+d;render()},
 nuevaVacacion:()=>modal('Registrar vacaciones',formVac()),
 nuevoDM:()=>modal('Registrar descanso médico',formDM()),
 verBol:el=>{const e=EMP[el.dataset.id];if(!verSueldo(e)){toast('Boleta restringida');return}modal('Boleta de '+mesTxt(el.dataset.m),boletaHTML(e,el.dataset.m))},
 confBol:el=>{const b=clone(S.bol.find(x=>x.id==el.dataset.id));b.conf=HOY;put('bol',b,'Confirmó lectura de boleta '+b.mes)},
 nuevoMemo:()=>modal('Registrar memo','<form data-form="memo"><div class="g2" style="gap:10px"><label class="fld" for="me"><span>Trabajador</span><select id="me" name="emp">'+empOpts(activos().filter(enSede).filter(e=>e.id!=CU.emp&&!esGer(e)))+'</select></label><label class="fld" for="mf"><span>Falta (RIT)</span><select id="mf" name="falta">'+RIT.map(r=>opt(r[1],r[0]+': '+r[1])).join('')+'</select></label></div><label class="fld" for="md" style="margin-top:10px"><span>Hechos (fecha, lugar, testigos)</span><textarea id="md" name="det" required></textarea></label><div class="row" style="margin-top:12px"><button class="btn">Registrar y pedir descargo</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>'),
 simCes:()=>confirmar('Se registrarán 5 ceses de prueba con fecha de hoy. La cobertura bajará y se enviará la alerta por WhatsApp. ¿Continuar?',()=>{const us=USERS.map(u=>u.emp);const c=activos().filter(e=>!esGer(e)&&!us.includes(e.id)).slice(-5);if(c.length<5){toast('No hay 5 personas disponibles para simular');return}putMany('emp',c.map(e=>{const r=clone(e);r.simPrev={est:e.est,cese:e.cese||null};r.est='Cesado';r.cese={f:HOY,tipo:'Voluntario',mot:'Simulación de demostración',det:'Cese simulado para la exposición',sim:true};return r}),'Simuló 5 ceses para la demostración');toast('5 ceses simulados: revisa la cobertura y tu WhatsApp')}),
 simUndo:()=>{const c=S.emp.filter(e=>e.simPrev);if(!c.length)return;putMany('emp',c.map(e=>{const r=clone(e);r.est=e.simPrev.est;if(e.simPrev.cese)r.cese=e.simPrev.cese;else delete r.cese;delete r.simPrev;return r}),'Deshizo la simulación de ceses');toast('Simulación deshecha: la dotación volvió a la normalidad')},
 reset:()=>confirmar('Esto borra todo lo registrado por todos los usuarios y vuelve a los datos de ejemplo. ¿Continuar?',()=>resetAll()),
 copiar:async el=>{try{await navigator.clipboard.writeText(datosReporte(el.dataset.k).L.join('\n'));toast('Reporte copiado')}catch(e){toast('No se pudo copiar')}},
 copiarPrompt:async()=>{try{await navigator.clipboard.writeText(PROMPT);toast('Prompt copiado')}catch(e){toast('No se pudo copiar')}},
 pVac:()=>modal('Solicitar vacaciones',formVac(CU.emp,true)),
 pDM:()=>modal('Registrar descanso médico',formDM(CU.emp)),
 pTurno:()=>{const e=EMP[CU.emp];const cs=activos().filter(x=>x.sede==e.sede&&x.id!=e.id&&esOper(x));if(!cs.length){toast('No hay otro operativo activo en tu sede para cambiar el turno');return}modal('Cambio de turno','<form data-form="turnoReq"><div class="g2" style="gap:10px"><label class="fld" for="tf1"><span>Fecha</span><input id="tf1" name="fecha" type="date" min="'+D(1)+'" value="'+D(3)+'" required></label><label class="fld" for="tc1"><span>Compañero con quien cambias</span><select id="tc1" name="con">'+empOpts(cs)+'</select></label></div><p class="sm mu" style="margin:8px 0 0">Solo puedes cambiar con otro operativo de tu sede. El cambio lo aprueba el Administrador.</p><label class="fld" for="tm1" style="margin-top:10px"><span>Motivo</span><textarea id="tm1" name="mot" required></textarea></label><div class="row" style="margin-top:12px"><button class="btn">Enviar</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>')},
 justif:el=>modal('Justificar una marca','<form data-form="just"><div class="g2" style="gap:10px"><label class="fld" for="jf"><span>Fecha (últimos 3 días)</span><input id="jf" name="fecha" type="date" min="'+D(-3)+'" max="'+D(-1)+'" value="'+(el.dataset.f||D(-1))+'" required></label><label class="fld" for="jc"><span>Tipo</span><select id="jc" name="cls">'+['Tardanza','Falta','Marca incompleta'].map(x=>opt(x,x,el.dataset.c)).join('')+'</select></label></div><label class="fld" for="jm" style="margin-top:10px"><span>Motivo</span><textarea id="jm" name="mot" required></textarea></label><label class="fld" for="ja" style="margin-top:10px"><span>Sustento (opcional, menor a 250 KB)</span><input id="ja" name="arch" type="file" accept=".pdf,image/*"></label><div class="row" style="margin-top:12px"><button class="btn">Enviar</button><button type="button" class="btn g" data-act="close">Cancelar</button></div></form>'),
 xlsPersonal:()=>bajar('Personal_Stragos_'+HOY+'.xlsx',[['Personal',[['Código','Nombre','DNI','Puesto','Área','Sede','Ingreso','Modalidad','Fin de contrato','Pensiones','Hijos','Asignación familiar','Estado'],...S.emp.filter(e=>verFile(e)&&enSede(e)).map(e=>[e.id,e.n,e.dni,pu(e.pu).n,pu(e.pu).a,sedeN(e.sede),e.ing,e.mod,e.fin||'',e.sis,e.hijos,e.hijos>0?'Sí':'No',e.est])]]]),
 xlsPlanilla:()=>{const m=U.plm,w=ventana(m);const F=S.emp.filter(e=>enSede(e)&&e.ing<=w.a&&(e.est=='Activo'||(e.cese&&e.cese.f>=w.de))).map(e=>plFila(e,m)).filter(f=>esGer(f.e)?CU.rol=='GG':verSueldo(f.e));
  bajar('Planilla_'+m+'.xlsx',[['Planilla',[['Nombre','Sede','Puesto','Pensiones','Básico','Días','Vac.','DM','Faltas','Min. tarde','Remuneración','Vacaciones','DM pagado','Asig. familiar','Feriados','Desc. faltas','Desc. tardanza','Bruto','Aporte','Neto','1.ª quincena','2.ª quincena','EsSalud','Costo total'],...F.map(f=>[f.e.n,sedeN(f.e.sede),pu(f.e.pu).n,f.e.sis,f.b,f.dias,f.dVac,f.dDM,f.a.falta,f.a.min,f.rem,f.vacP,f.dmP,f.asig,f.fer,f.fal,f.tar,f.bruto,f.ap,f.neto,f.q1,f.q2,f.ess,f.costo])]],['Parámetros',[['Parámetro','Valor'],...S.legal.map(l=>[l.c,l.v])]]])},
 xlsAsis:()=>{const w=ventana(mesDe(HOY));const rows=[];activos().filter(enSede).forEach(e=>{for(let f=w.de;f<HOY&&f<=w.a;f=addD(f,1)){const x=dia(e,f);rows.push([e.n,sedeN(e.sede),f,x.turno||'',(x.m||[]).map(m2hm).join(' '),x.t,x.late||0])}});bajar('Asistencia_'+HOY+'.xlsx',[['Asistencia',[['Nombre','Sede','Fecha','Turno','Marcas','Estado','Min. tarde'],...rows]]])},
 xlsCeses:()=>bajar('Bajas_'+HOY+'.xlsx',[['Bajas',[['Nombre','Puesto','Sede','Ingreso','Cese','Meses','Tipo','Motivo','Recontratable'],...S.emp.filter(e=>e.cese&&enSede(e)).map(e=>[e.n,pu(e.pu).n,sedeN(e.sede),e.ing,e.cese.f,mesesEntre(e.ing,e.cese.f),e.cese.tipo,e.cese.mot,e.cese.recon?'Sí':'No'])]]]),
 xlsRep:el=>{const d=datosReporte(el.dataset.k);bajar('Reporte_del_'+el.dataset.k+'_'+HOY+'.xlsx',[['Resumen',d.L.map(l=>[l])],['Asistencia',[['Nombre','Programados','Asistidos','Faltas','Tardanzas','Minutos','Incompletas'],...d.r.map(x=>[x.e.n,x.a.prog,x.a.asis,x.a.falta,x.a.tard,x.a.min,x.a.inc])]]])}
};
function moverCand(id,et){const c0=S.cand.find(x=>x.id==id);if(!c0)return;const c=clone(c0);
 if(et==null)et=c.prev||'Postulado';if(et==c.et)return;
 if(et=='Descartado'){ACT.descC({dataset:{id}});return}
 if(et=='Ingreso'){if(c.et!='Seleccionado'){toast('Primero pasa al candidato a «Seleccionado»');return}ACT.ingresoC({dataset:{id}});return}
 const rep=c.et=='Descartado';c.et=et;if(rep){c.mot='';delete c.prev}
 put('cand',c,(rep?'Repuso a ':'Movió a ')+c.n+' en '+et);toast((rep?'Repuesto en ':'Movido a ')+et)}
let DRAG=null;
document.addEventListener('dragstart',ev=>{const k=ev.target.closest&&ev.target.closest('.kc[data-cid]');if(!k)return;DRAG=k.dataset.cid;k.classList.add('drag');try{ev.dataTransfer.setData('text/plain',DRAG);ev.dataTransfer.effectAllowed='move'}catch(e){}});
document.addEventListener('dragend',()=>{DRAG=null;document.querySelectorAll('.kc.drag,.col.over').forEach(x=>x.classList.remove('drag','over'))});
document.addEventListener('dragover',ev=>{const c=ev.target.closest&&ev.target.closest('.col[data-et]');if(!c||!DRAG)return;ev.preventDefault();document.querySelectorAll('.col.over').forEach(x=>{if(x!=c)x.classList.remove('over')});c.classList.add('over')});
document.addEventListener('drop',ev=>{const c=ev.target.closest&&ev.target.closest('.col[data-et]');if(!c)return;ev.preventDefault();const id=DRAG||ev.dataTransfer.getData('text/plain');c.classList.remove('over');DRAG=null;if(id)moverCand(id,c.dataset.et)});
document.addEventListener('click',ev=>{const el=ev.target.closest('[data-act]');if(!el)return;
 if(el.tagName=='A')ev.preventDefault();const f=ACT[el.dataset.act];if(f)f(el)});
document.getElementById('dlg').addEventListener('click',ev=>{if(ev.target.id=='dlg')cerrar()});

/* ========== Cambios en filtros y celdas ========== */
let QT=null;
document.addEventListener('input',ev=>{const el=ev.target;if(el.dataset&&el.dataset.ch=='q'){clearTimeout(QT);QT=setTimeout(()=>{U.q=el.value;render();const i=document.getElementById('fq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)}});
document.addEventListener('change',ev=>{const el=ev.target;const ch=el.dataset&&el.dataset.ch;if(!ch||ch=='q')return;
 if(['sede','fa','fest','vf','plm','ad'].includes(ch)){U[ch]=el.value;render();return}
 if(ch=='turno'){put('tc',{id:el.dataset.id+'_'+el.dataset.f,emp:el.dataset.id,f:el.dataset.f,v:el.value},'Cambió turno de '+EMP[el.dataset.id].n+' el '+fd(el.dataset.f));return}
 if(ch=='doc'){const n=fileOk(el);if(!n)return;const e=clone(EMP[el.dataset.id]),k=el.dataset.k;e.docs[k]={f:HOY,arch:n,por:CU.u};if(k=='carne')e.docs[k].v=addM(HOY,12);if(k=='exam')e.docs[k].v=addM(HOY,24);put('emp',e,'Subió '+docN(k)+' de '+e.n);toast('Documento registrado');return}
 if(ch=='ruta'){const r=clone(S.ruta.find(x=>x.id==el.dataset.id));r.v=el.checked;put('ruta',r,(r.v?'Cerró':'Reabrió')+' pendiente: '+r.t);return}
});

/* ========== Formularios ========== */
const FORM={
 login:(o)=>{const u=USERS.find(x=>x.u==String(o.u).trim().toLowerCase()&&x.pin==String(o.pin).trim());if(!u){render('Usuario o PIN incorrecto.');return}
  CU=u;try{sessionStorage.setItem('stragos_u',u.u)}catch(e){}U.view=u.rol=='OP'?'portal':'panel';U.sede='ALL';logA('Ingresó');render();window.scrollTo(0,0)},
 sact:(o,f)=>{const s=S.sol.find(x=>x.id==f.dataset.id);if(!s||!puede(s,CU)){cerrar();toast('Esta solicitud ya no está en tu paso');return}
  const k=f.dataset.k,st=FL[s.tipo].p[s.paso],com=o.com||'';
  if(k=='no'){rechazar(s,com);cerrar();toast('Solicitud rechazada');return}
  if(k=='dev'){devolver(s,com);cerrar();toast('Planilla devuelta al Administrador');return}
  const ex={};let acc=st.t;
  if(st.acta){const n=fileOk(f.querySelector('#aacta'));if(!n){toast('Adjunta el acta de la Junta');return}ex.acta=n;if(o.dec=='Rechazó'){const x=clone(s);x.d.acta=n;x.h.push({t:ahora(),u:CU.u,a:'La Junta rechazó',c:com});x.est='Rechazada';put('sol',x,'Junta rechazó vacaciones del Gerente General');cerrar();return}acc='La Junta aprobó (acta adjunta)'}
  if(st.chk){const chk={};CHK_CESE.forEach(([c])=>chk[c]=!!o['chk_'+c]);ex.recon=!!o.recon;const falt=CHK_CESE.filter(([c])=>!chk[c]).length;
   if(falt){const x=clone(s);x.d.chk=chk;x.d.recon=ex.recon;put('sol',x,'Actualizó checklist de salida');cerrar();toast('Checklist guardado: faltan '+falt+' puntos para avanzar');return}ex.chk=chk;acc='Documentos y activos completos'}
  if(st.monto){ex.monto=+o.monto;acc='Liquidación del contador: '+soles(+o.monto)}
  if(st.dec){ex.dec=o.dec;if(o.dec=='Suspensión'){ex.susp=Math.max(1,Math.min(3,+o.susp||1));ex.fsusp=D(1)}acc='Decisión: '+o.dec}
  if(st.r.includes('SELF')){ex.desc=o.desc;acc='Presentó descargo'}
  if(s.tipo=='pl'&&s.paso==0)acc='Envió a gerencia';
  avanzar(s,acc,com,ex);cerrar();toast('Listo: '+acc)},
 emp:(o,f)=>{const id=f.dataset.id;const base=id?clone(EMP[id]):{id:'E'+Date.now().toString(36).slice(-5).toUpperCase(),est:'Activo',docs:{},vac:{goz:0,ven:0,ade:0},contratos:[],nac:'2000-01-01'};
  Object.assign(base,{n:o.n.trim(),dni:o.dni||'',pu:o.pu,sede:o.sede,ing:o.ing,mod:o.mod,fin:o.mod=='Indeterminado'?null:(o.fin||null),sis:o.sis,ti:o.ti,tf:o.tf,desc:+o.desc,hijos:+o.hijos||0,tel:o.tel||''});
  if(o.sueldo&&verSueldo(base))base.sueldo=+o.sueldo;
  if(!id)base.contratos=[{n:1,ini:o.ing,fin:base.fin,tipo:o.mod,firm:false}];
  put('emp',base,(id?'Editó la ficha de ':'Registró a ')+base.n);cerrar();if(!id)ir('personal',base.id)},
 pz:(o,f)=>{put('pz',{id:f.dataset.id,s:+o.s,pl:{UC:+o.UC,AV:+o.AV}},'Editó el puesto '+pu(f.dataset.id).n);cerrar()},
 vacante:(o)=>{nuevaSol('vacante','',{pu:o.pu,sede:o.sede,plazas:+o.plazas,canal:o.canal,cambios:0},'Registró el requerimiento');cerrar();toast('Requerimiento enviado a gerencia')},
 cand:(o)=>{put('cand',{id:uid('C'),n:o.n.trim(),vac:o.vac,et:'Postulado',canal:o.canal,f:HOY,tel:o.tel,nota:'',mot:''},'Agregó candidato '+o.n);cerrar()},
 desc:(o,f)=>{const c=clone(S.cand.find(x=>x.id==f.dataset.id));c.prev=c.et;c.et='Descartado';c.mot=o.mot;put('cand',c,'Descartó a '+c.n);cerrar()},
 ingreso:(o,f)=>{const c=clone(S.cand.find(x=>x.id==f.dataset.id));const v=S.sol.find(x=>x.id==c.vac);const p=pu(v.d.pu);
  const e={id:'E'+Date.now().toString(36).slice(-5).toUpperCase(),n:c.n,pu:v.d.pu,sede:v.d.sede,ing:o.ing,mod:'Plazo fijo',fin:o.fin,ti:'19:00',tf:'03:00',desc:2,sis:'AFP Integra',hijos:0,est:'Activo',dni:'',tel:c.tel||'',nac:'2000-01-01',docs:{},vac:{goz:0,ven:0,ade:0},contratos:[{n:1,ini:o.ing,fin:o.fin,tipo:'Plazo fijo',firm:false}]};
  c.et='Ingreso';putMany('cand',[c]);put('emp',e,'Registró el ingreso de '+e.n+' como '+p.n);cerrar();toast('Ingreso registrado: completa su file')},
 vac:(o)=>{const e=EMP[o.emp];const v=vacSaldo(e);const n=+o.dias;
  const lim=o.mod=='Gozadas'?v.pend:o.mod=='Adelanto'?v.adelantable:v.vendible;
  if(n>lim){toast('Supera el saldo disponible para '+o.mod.toLowerCase()+': '+lim+' días');return}
  if(o.mod!='Venta'&&!o.ini){toast('Indica la fecha de inicio');return}
  nuevaSol(e.pu=='GG'?'vacGG':'vac',e.id,{mod:o.mod,ini:o.mod=='Venta'?HOY:o.ini,dias:n},e.id==CU.emp?'Solicitó':'Registró');cerrar();toast('Solicitud enviada')},
 dm:(o,f)=>{const n=fileOk(f.querySelector('#df'));if(n===false)return;nuevaSol('dm',o.emp,{ini:o.ini,dias:+o.dias,orig:o.orig,citt:o.citt=='1',arch:n||''},'Registró');cerrar();toast('Descanso médico registrado; queda por validar')},
 cese:(o)=>{if(!o.mot){toast('El motivo es obligatorio');return}const [tipo,mot]=o.mot.split('|');nuevaSol('cese',o.emp,{f:o.f,tipo,mot,det:o.det,recon:o.recon=='1',chk:{}},'Registró la salida');cerrar();toast('Salida registrada: pasa a aprobación de gerencia')},
 memo:(o)=>{nuevaSol('memo',o.emp,{falta:o.falta,det:o.det},'Registró memo');cerrar();toast('Memo registrado: el trabajador tiene 48 h para su descargo')},
 turnoReq:(o)=>{const yo=EMP[CU.emp],b=EMP[o.con];if(!b||!esOper(b)||b.est!='Activo'||!yo||b.sede!=yo.sede||b.id==yo.id){toast('Solo puedes cambiar el turno con otro operativo activo de tu sede');return}nuevaSol('turno',CU.emp,{fecha:o.fecha,con:o.con,mot:o.mot});cerrar();toast('Solicitud enviada al Administrador')},
 just:(o,f)=>{const n=fileOk(f.querySelector('#ja'));if(n===false)return;if(o.fecha<D(-3)){toast('El plazo de 3 días ya venció');return}nuevaSol('just',CU.emp,{fecha:o.fecha,cls:o.cls,mot:o.mot,arch:n||''});cerrar();toast('Justificación enviada')},
 nota:(o)=>{put('capn',{id:o.emp+'_'+o.cur,emp:o.emp,cur:o.cur,nota:+o.nota,f:o.f},'Registró nota de '+EMP[o.emp].n);toast('Nota guardada')},
 legal:(o)=>{putMany('legal',S.legal.map(l=>({...l,v:o[l.id]!=null?+o[l.id]:l.v})),'Actualizó parámetros legales');toast('Parámetros guardados')},
 csv:(o)=>{const g={};let ok=0,bad=0;String(o.t).split(/\r?\n/).forEach(l=>{const p=l.split(/[,;\t]/).map(x=>x.trim());if(p.length<3||!EMP[p[0]]||!/^\d{4}-\d{2}-\d{2}$/.test(p[1])||!/^\d{1,2}:\d{2}$/.test(p[2])){if(l.trim())bad++;return}
  const k=p[0]+'_'+p[1];(g[k]=g[k]||{id:k,emp:p[0],f:p[1],m:[]}).m.push(hm2m(p[2]));ok++});
  const recs=Object.values(g).map(r=>{const ti=hm2m(EMP[r.emp].ti);r.m.sort((a,b)=>a-b);r.m=r.m.map(x=>x<ti-240?x+1440:x).sort((a,b)=>a-b);return r});
  if(!recs.length){toast('No se reconoció ninguna marca');return}putMany('mk',recs,'Importó '+ok+' marcas del huellero');toast(ok+' marcas importadas'+(bad?', '+bad+' líneas con error':''))}
};
document.addEventListener('submit',ev=>{const f=ev.target.closest('form[data-form]');if(!f)return;ev.preventDefault();const fn=FORM[f.dataset.form];if(fn)fn(fdata(f),f)});

/* ========== Arranque ========== */
rebuild();applyTheme();
try{const su=sessionStorage.getItem('stragos_u');if(su)CU=USERS.find(u=>u.u==su)||null}catch(e){}
const h0=(location.hash||'').slice(1);if(h0&&VF[h0])U.view=h0;else if(CU)U.view=CU.rol=='OP'?'portal':'panel';
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(VF[h]&&h!=U.view){U.view=h;render()}});
render();
conectar();
})();
</script>
</body>
</html>
