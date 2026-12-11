# Ajustes para la versión web: Supabase como base compartida y descarga de Excel con el navegador.

def a_web(html):
    # 1) Cargar supabase-js y la configuración antes del script principal
    anchor = "<script>\n(()=>{\n'use strict';"
    assert html.count(anchor) == 1
    html = html.replace(anchor,
        '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>\n'
        '<script src="config.js"></script>\n' + anchor)

    # 2) Reemplazar la conexión a la base compartida por Supabase
    i = html.index('async function conectar(){')
    j = html.index('\nfunction paintSync', i)
    SUPA = r'''async function conectar(){
     /* Versión web: tabla public.rec en Supabase (k = colección__id, c = colección, i = id, j = registro JSONB, t = ms).
        Las vistas en español (empleados, solicitudes, candidatos, rotacion_mensual...) leen de esta tabla. */
     const C=window.STRAGOS_CFG||{};
     if(!window.supabase||!C.url||!C.key){SYNC='local';paintSync();return}
     try{
      const sb=window.supabase.createClient(C.url,C.key);const T='rec';
      SYNC='wait';paintSync();
      const ok=r=>{if(r&&r.error)throw r.error;return r};
      const obj=v=>typeof v=='string'?JSON.parse(v):v;
      const sembrar=async()=>{const rows=[],t=Date.now();
       Object.keys(SEED).forEach(c=>{if(c=='log')return;(SEED[c]||[]).forEach(r=>{if(r&&r.id!=null)rows.push({k:c+'__'+r.id,c,i:String(r.id),j:r,t})})});
       for(let n=0;n<rows.length;n+=200)ok(await sb.from(T).upsert(rows.slice(n,n+200)));return rows};
      DB={collection:()=>({doc:k=>({
       set:o=>sb.from(T).upsert({k,c:o.c,i:String(o.i),j:obj(o.j),t:o.t}).then(ok),
       delete:()=>sb.from(T).delete().eq('k',k).then(ok)})}),
       bulk:rows=>sb.from(T).upsert(rows.map(o=>({k:o.c+'__'+o.i,c:o.c,i:String(o.i),j:obj(o.j),t:o.t}))).then(ok),
       limpiar:async()=>{ok(await sb.from(T).delete().neq('k',''));const rows=await sembrar();OV={};rows.forEach(r=>OV[r.k]=r.j)}};
      let all=[];for(let from=0;;from+=1000){const r=ok(await sb.from(T).select('k,j').range(from,from+999));all=all.concat(r.data||[]);if(!r.data||r.data.length<1000)break}
      if(!all.length)all=(await sembrar()).map(r=>({k:r.k,j:r.j}));
      const m={};all.forEach(r=>{try{m[r.k]=obj(r.j)}catch(e){}});
      OV=m;saveLocal();SYNC='on';rebuild();render();paintSync();
      let tmr=null;const repintar=()=>{clearTimeout(tmr);tmr=setTimeout(()=>{saveLocal();rebuild();render();paintSync()},150)};
      sb.channel('rec-cambios').on('postgres_changes',{event:'*',schema:'public',table:T},p=>{
       if(p.eventType=='DELETE'){const k=p.old&&p.old.k;if(k)delete OV[k]}
       else if(p.new&&p.new.k){try{OV[p.new.k]=obj(p.new.j)}catch(e){}}
       repintar()}).subscribe();
     }catch(e){console.warn('Supabase:',e);DB=null;SYNC='local';paintSync();toast('No se pudo conectar a Supabase: los cambios se guardan solo en este navegador')}
    }'''
    html = html[:i] + SUPA + html[j:]

    # 2b) Restaurar datos de ejemplo: vaciar la tabla y volver a sembrarla de una vez
    a = "const keys=Object.keys(OV);OV={};saveLocal();"
    assert html.count(a) == 1
    html = html.replace(a, "if(DB&&DB.limpiar){try{await DB.limpiar();saveLocal();rebuild();render();toast('Se restauraron los datos de ejemplo');return}catch(e){toast('No se pudo restaurar en Supabase')}}\n " + a)

    # 3) Descarga de Excel con el navegador (fuera de Claude no hay capacidad "downloads")
    a = "const csv=hojas[0][1].map("
    assert html.count(a) == 1
    html = html.replace(a,
        "{const u=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));"
        "const l=document.createElement('a');l.href=u;l.download=nombre;document.body.appendChild(l);l.click();l.remove();"
        "setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Archivo listo: '+nombre);logA('Descargó '+nombre);return}\n  " + a)
    return html
