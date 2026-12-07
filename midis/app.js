const H=()=>CFG.headers, nk=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
// Un solo reporte: "Gestión de Documentos" (una fila por documento y destinatario). No se unen columnas de otros archivos.
const S={all:[]}, $=id=>document.getElementById(id);
const log=(t,c)=>{const li=document.createElement('li');li.textContent=t;li.className=c||'';$('log').appendChild(li)};
const hIdx=()=>{const m={};H().forEach((h,i)=>{if(!(nk(h) in m))m[nk(h)]=i});return m};
const parseDate=v=>{if(v instanceof Date)return v;const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(v).trim());return m?new Date(Date.UTC(+m[3],+m[2]-1,+m[1],12)):v};
const fmt=v=>v instanceof Date?v.toISOString().slice(8,10)+'/'+v.toISOString().slice(5,7)+'/'+v.getUTCFullYear():(v??'');
function clean(v,h){if(typeof v==='string')v=v.trim();if(v===''||v==null)return '';
 if(CFG.dateCols.includes(h))return parseDate(v);
 if(CFG.numCols.includes(h)&&v!==''&&!isNaN(v))return Number(v);return v}
const isDoc=heads=>{const k=heads.map(nk);return k.includes('DATOSDESTINATARIO')||k.includes('CANTDESTINOS')};
const isMsg=heads=>{const k=heads.map(nk);return k.includes('RESPONSABLEDELENVIO')||k.includes('TIPOMENSAJERO')};
// useAlias=true: reporte de documentos del SGD -> columnas NUEVOSGD (config.js). false: archivo que ya trae columnas NUEVOSGD.
function toRows(aoa,useAlias,keep){const hi=aoa.findIndex(r=>r.filter(c=>String(c).trim()!=='').length>5);if(hi<0)return [];
 const idx=hIdx(),al=useAlias?CFG.docAlias:{},alk={};Object.keys(al).forEach(k=>alk[nk(k)]=al[k]);
 const map=aoa[hi].map(c=>{const k=nk(c);const t=alk[k]??null;return t?idx[nk(t)]:idx[k]});
 const iDoc=idx[nk('NRO DOCUMENTO')],out=[];
 aoa.slice(hi+1).forEach(r=>{const row=Array(H().length).fill('');
  map.forEach((t,j)=>{if(t!==undefined&&t!==null&&r[j]!==undefined&&(!keep||keep.includes(H()[t])))row[t]=clean(r[j],H()[t])});
  if(useAlias||keep)asignaNotificador(row);
  if(row[iDoc]!=='')out.push(row)});return out}
// Notificador: primero por el código de NRO ORDEN/ GUÍA (config.js); si no está, se queda el RESPONSABLE DEL ENVÍO del reporte
const NOTIF=(()=>{const m={};Object.entries(CFG.notificadores||{}).forEach(([k,v])=>m[nk(k)]=v);return m})();
function asignaNotificador(row){const i=hIdx(),g=row[i[nk('NRO ORDEN/ GUÍA')]],iR=i[nk('RESPONSABLE DEL ENVÍO')];
 const n=NOTIF[nk(g)];if(n)row[iR]=n}
// Registro = N° de documento + destinatario (DATOS DESTINATARIO)
const key=r=>{const i=hIdx();return nk(r[i[nk('NRO DOCUMENTO')]])+'|'+nk(r[i[nk('DESTINATARIO')]])};
function merge(rows){const m=new Map(S.all.map(r=>[key(r),r]));let add=0,upd=0;
 rows.forEach(r=>{const k=key(r),e=m.get(k);
  if(e){r.forEach((v,i)=>{if(v!=='')e[i]=v});upd++}else{m.set(k,r);add++}});
 S.all=[...m.values()];return [add,upd]}
// Documento aún sin destinatarios (PENDIENTE / RECIBIDO): se reemplaza por sus filas por destinatario cuando un reporte posterior las trae
function dropPlaceholders(){const i=hIdx(),iD=i[nk('NRO DOCUMENTO')],iT=i[nk('DESTINATARIO')],n=S.all.length;
 const con=new Set(S.all.filter(r=>r[iT]!=='').map(r=>nk(r[iD])));
 S.all=S.all.filter(r=>r[iT]!==''||!con.has(nk(r[iD])));return n-S.all.length}
// Principal RPTDOCUMENTOSAL_*: columnas A,B,D,E,F,G,H,I,J,K,L,Q,AD (+ FECHA ENV. OFI. para los gráficos por fecha)
const KEEP_MAIN=['OFICINA','ÁMBITO','TIPO MENSAJERO','RESPONSABLE DEL ENVÍO','NRO ORDEN/ GUÍA','TIPO DOCUMENTO','NRO DOCUMENTO','ASUNTO','DESTINATARIO','TIP. PERSONA','UBIGEO DESTINO','FECHA ENVÍO MSJ.','ESTADO','FECHA ENV. OFI.'];
const MAIN_OK=['ENVIADO','ENTREGADO','DEVUELTO'],PEND_OK=['PENDIENTE','RECIBIDO','ENVIADO PARCIAL','ENTREGADO PARCIAL'];
// Indicador de carga: lectura de archivos grandes (bloquea el hilo, por eso se cede el control para que se pinte antes de leer)
const cargando=async t=>{let o=$('loading');if(!o){o=document.createElement('div');o.id='loading';o.setAttribute('role','status');o.setAttribute('aria-live','polite');o.innerHTML='<div class="lbox"><div class="spin"></div><b>Cargando…</b><span id="ltxt"></span></div>';document.body.appendChild(o)}
 o.hidden=false;$('ltxt').textContent=t||'';await new Promise(r=>setTimeout(r,30))};
const finCarga=()=>{const o=$('loading');if(o)o.hidden=true};
async function handle(list){await cargando('Leyendo archivos, esto puede tardar unos segundos');try{await handleInner(list)}finally{finCarga()}}
async function handleInner(list){$('log').innerHTML='';const files=[...list].filter(f=>/\.xlsx?$/i.test(f.name)&&!f.name.startsWith('~$')).sort((a,b)=>a.name.localeCompare(b.name));
 if(!files.length)return log('No se encontraron archivos .xls/.xlsx','err');
 S.all=[];S.part=new Set();S.sec=new Map();S.pri=new Set();
 const tpl=files.find(f=>/NUEVOSGD/i.test(f.name));
 if(tpl){try{const wb=XLSX.read(await tpl.arrayBuffer(),{type:'array',cellDates:true});
   const a=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''});
   CFG.headers=a[0].map(String).filter(x=>x.trim()!=='');log('Estructura leída de '+tpl.name+' ('+H().length+' columnas)','ok');
   let n=0;wb.SheetNames.forEach(s=>{const rows=toRows(XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:true,defval:''}),false);n+=rows.length;merge(rows)});
   if(n)log('Datos previos de la plantilla: '+n+' registros','ok')
  }catch(e){log('No se pudo leer '+tpl.name+': '+e.message,'err')}}
 // los archivos van en orden de nombre (fecha/hora): el más reciente actualiza a los anteriores
 for(const f of files){if(f===tpl)continue;
  await cargando('Procesando '+f.name);
  try{const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true});
   const aoa=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''});
   const hr=aoa.find(r=>r.filter(c=>String(c).trim()!=='').length>5)||[];
   const iEs=hIdx()[nk('ESTADO')],soloEstados=(rows,ok)=>rows.filter(r=>ok.includes(String(r[iEs]).trim().toUpperCase()));
   if(isDoc(hr)){// secundario (RPTDOCMSJ): solo documentos sin asignar
    const all=toRows(aoa,true),rows=soloEstados(all,PEND_OK),[a,u]=merge(rows);
    // documentos parciales: se anota su destinatario para compararlo luego con el principal
    rows.forEach(r=>{if(PARC[stRaw(r)]){S.part.add(nk(r[iN()]));S.sec.set(key(r),r)}});
    log(`${f.name} (secundario): ${rows.length} de ${all.length} filas con estado PENDIENTE / RECIBIDO / ENVIADO PARCIAL / ENTREGADO PARCIAL · ${a} nuevos, ${u} actualizados`,'ok')}
   else if(isMsg(hr)){// principal (RPTDOCUMENTOSAL): ENVIADO, ENTREGADO, DEVUELTO
    const all=toRows(aoa,false,KEEP_MAIN),rows=soloEstados(all,MAIN_OK),[a,u]=merge(rows);rows.forEach(r=>S.pri.add(key(r)));
    log(`${f.name} (principal): ${rows.length} de ${all.length} filas con estado ENVIADO / ENTREGADO / DEVUELTO · ${a} nuevos, ${u} actualizados`,'ok')}
   else log(f.name+': no es un reporte de Gestión de Documentos, se omite','err')
  }catch(e){log(f.name+': '+e.message,'err')}}
 await cargando('Calculando el reporte…');propagaPend();verifica();
 const q=dropPlaceholders();if(q)log(`${q} documentos sin destinatario se reemplazaron por sus registros por destinatario`,'ok');
 log(`Total: ${S.all.length} registros · ${new Set(S.all.map(r=>nk(r[hIdx()[nk('NRO DOCUMENTO')]]))).size} documentos`);
 $('dl').disabled=!S.all.length;dashboard()}
// CANT. PENDIENTES (col. Y del secundario) es del documento: se copia a todas sus filas (las que vienen solo del principal no la traen)
function propagaPend(){const iD=iN(),iPn=iP(),m=new Map();
 S.all.forEach(r=>{const d=nk(r[iD]),v=Number(r[iPn])||0;if(v>(m.get(d)||0))m.set(d,v)});
 S.all.forEach(r=>{const v=m.get(nk(r[iD]));if(v)r[iPn]=v})}
// Verificación de documentos parciales: pendientes (col. Y) y comparación N° documento + destinatario del secundario (I, M) contra el principal (H, J)
function verifica(){if(!S.part.size)return;const iD=iN(),iPn=iP(),iW=H().indexOf('CANT. DESTINOS'),iX=H().indexOf('CANT. ENVIADOS');
 const docs=new Map();S.all.forEach(r=>{const d=nk(r[iD]);if(S.part.has(d)&&!docs.has(d))docs.set(d,r)});
 const sec=new Map();S.sec.forEach((r,k)=>{const d=nk(r[iD]),o=sec.get(d)||{n:0,ok:0};o.n++;if(S.pri.has(k))o.ok++;sec.set(d,o)});
 let pend=0,n=0,ok=0,no=0;const dif=[];
 docs.forEach((r,d)=>{const p=Number(r[iPn])||0,o=sec.get(d)||{n:0,ok:0},w=Number(r[iW])||0,x=Number(r[iX])||0;pend+=p;n+=o.n;ok+=o.ok;no+=o.n-o.ok;
  if(o.n-o.ok>0||w-x!==p||o.n!==x)dif.push(`${r[iD]}: destinos ${w}, enviados ${x}, pendientes ${p}; destinatarios en secundario ${o.n}, encontrados en principal ${o.ok}`)});
 log(`Verificación de documentos parciales: ${docs.size} documentos · ${pend} destinos pendientes (columna CANT. PENDIENTES) · ${n} destinatarios del secundario comparados con el principal: ${ok} coinciden, ${no} no se encontraron`,no||dif.length?'err':'ok');
 dif.forEach(t=>log('  Revisar → '+t,'err'))}
function download(){const wb=XLSX.utils.book_new();
 const ws=XLSX.utils.aoa_to_sheet([H(),...S.all],{cellDates:true});
 const dc=CFG.dateCols.map(h=>H().indexOf(h));
 S.all.forEach((r,i)=>dc.forEach(c=>{const cell=ws[XLSX.utils.encode_cell({r:i+1,c})];if(cell&&cell.t==='d')cell.z='dd/mm/yyyy'}));
 ws['!cols']=H().map(h=>({wch:Math.max(12,Math.min(40,h.length+4))}));ws['!autofilter']={ref:ws['!ref']};
 XLSX.utils.book_append_sheet(wb,ws,'NUEVOSGD');
 XLSX.writeFile(wb,'NUEVOSGD_consolidado.xlsx',{cellDates:true})}

// ---- Estados: el ESTADO es del DOCUMENTO. Todo se cuenta en DESTINOS (destinatarios a notificar) ----
// Destino asignado = fila con FECHA ENVÍO MSJ. (ya tiene notificador). Destinos que faltan asignar = CANT. PENDIENTES del documento.
const EC={PENDIENTE:'#D75600',RECIBIDO:'#1363D0','ENVIADO':'#474D98','ENVIADO PARCIAL':'#7B80C4','RECIBIDO PARCIAL':'#E0A000','ENTREGADO PARCIAL':'#5CB894',FINALIZADO:'#126B49',ENTREGADO:'#1B9D6B',DEVUELTO:'#DC362E',OBSERVADO:'#5D2EE5'},ec=e=>EC[String(e).trim().toUpperCase()]||'#8A94A2';
const ORD=['PENDIENTE','RECIBIDO','RECIBIDO PARCIAL','ENVIADO PARCIAL','ENTREGADO PARCIAL','ENVIADO','ENTREGADO','DEVUELTO','FINALIZADO','OBSERVADO'];
const GA=['FINALIZADO','ENVIADO','ENTREGADO','DEVUELTO','OBSERVADO'];   // grupo ASIGNADOS
const cap=e=>e[0]+e.slice(1).toLowerCase();
const iE=()=>H().indexOf('ESTADO'),iN=()=>H().indexOf('NRO DOCUMENTO'),iR=()=>H().indexOf('RESPONSABLE DEL ENVÍO'),iM=()=>H().indexOf('FECHA ENVÍO MSJ.'),iP=()=>H().indexOf('CANT. PENDIENTES'),iO=()=>H().indexOf('FECHA ENV. OFI.');
const stRaw=r=>String(r[iE()]).trim().toUpperCase();
// Estados "parciales" se separan: las filas ya enviadas cuentan como ENVIADO y lo que falta (CANT. PENDIENTES) como RECIBIDO PARCIAL
const RP='RECIBIDO PARCIAL';
const PARC={'ENVIADO PARCIAL':'ENVIADO','ENTREGADO PARCIAL':'ENTREGADO'};
const stU=r=>{const e=stRaw(r);return PARC[e]?(asig(r)?PARC[e]:RP):e};
// El documento es parcial si el secundario lo marcó así (aunque el principal haya cambiado el ESTADO de la fila)
const pendSt=r=>(PARC[stRaw(r)]||(S.part&&S.part.has(nk(r[iN()]))))?RP:stU(r);
const hasSt=(r,v)=>stU(r)===v||((Number(r[iP()])||0)>0&&pendSt(r)===v);
const asig=r=>r[iM()]!=='';
// Fecha del registro para los gráficos por día/mes: asignado = FECHA ENVÍO MSJ. (RPTDOCUMENTOSAL, col. Q); sin asignar = FECHA ENV. OFICINA (RPTDOCMSJ, col. Q)
const fReg=()=>F.all.map(r=>fmt(asig(r)?r[iM()]:r[iO()]));
const estados=()=>{const s=new Set();S.all.forEach(r=>{s.add(stU(r));if((Number(r[iP()])||0)>0)s.add(pendSt(r))});s.delete('');return [...ORD.filter(x=>s.has(x)),...[...s].filter(x=>!ORD.includes(x)).sort()]};
const nDocs=rows=>new Set(rows.map(r=>nk(r[iN()]))).size;
// por estado: documentos, destinos asignados (filas con fecha de envío msj.), destinos que faltan asignar y destinos totales
function stats(rows){const m={},seen=new Set(),mk=e=>m[e]||(m[e]={docs:new Set(),asig:0,falta:0,dest:0});
 rows.forEach(r=>{const e=stU(r),o=mk(e),d=nk(r[iN()]);o.docs.add(d);if(asig(r))o.asig++;
  const pe=pendSt(r),k=pe+'|'+d;if(!seen.has(k)){seen.add(k);const f=Number(r[iP()])||0;if(f){const p=mk(pe);p.docs.add(d);p.falta+=f}}});
 Object.values(m).forEach(o=>{o.dest=o.asig+o.falta});return m}
const pesoDest=rows=>{const seen=new Set();return rows.reduce((s,r)=>{const k=pendSt(r)+'|'+nk(r[iN()]);let w=asig(r)?1:0;if(!seen.has(k)){seen.add(k);w+=Number(r[iP()])||0}return s+w},0)};
function grupos(){const m=stats(F.all),es=estados();
 const sum=l=>l.reduce((a,e)=>{const o=m[e];if(o){a.d+=o.docs.size;a.t+=o.dest;a.a+=o.asig;a.f+=o.falta}return a},{d:0,t:0,a:0,f:0});
 const A=es.filter(e=>GA.includes(e)),B=es.filter(e=>!GA.includes(e));
 const st=sum(es);st.d=nDocs(F.all);
 return {m,es,A,B,sa:sum(A),sb:sum(B),st}}
const F={all:[]};
const col=h=>F.all.map(r=>fmt(r[H().indexOf(h)]));
const colA=h=>F.all.filter(asig).map(r=>fmt(r[H().indexOf(h)]));   // solo destinos ya asignados
function counts(arr,top){const m={};arr.forEach(v=>{v=v===''?'(vacío)':v;m[v]=(m[v]||0)+1});const o=Object.entries(m).sort((a,b)=>b[1]-a[1]),r=o.slice(0,top||99);r.tot=o.reduce((s,x)=>s+x[1],0);return r}
const pc=(n,t)=>t?(n/t*100).toFixed(1).replace(/\.0$/,'')+'%':'0%';
function chart(title,data,sortKey){if(!data.length||(data.length===1&&data[0][0]==='(vacío)'))return '';if(sortKey)data=data.sort((a,b)=>a[0].split('/').reverse().join().localeCompare(b[0].split('/').reverse().join()));
 const mx=Math.max(1,...data.map(d=>d[1])),tot=data.tot||data.reduce((s,d)=>s+d[1],0);
 return `<div class="card"><h2>${title}</h2>${data.map(([l,n])=>`<div class="row"><span class="l" title="${l}">${l}</span><span class="t"><div class="f" style="width:${n/mx*100}%"></div></span><span class="n">${n}<em>${pc(n,tot)}</em></span></div>`).join('')||'<small>Sin datos</small>'}</div>`}
const FSEL={'f-oficina':'OFICINA','f-estado':'ESTADO','f-resp':'RESPONSABLE DEL ENVÍO','f-tipo':'TIPO DOCUMENTO','f-ambito':'ÁMBITO'};
function fillOpts(){for(const [id,h] of Object.entries(FSEL)){const el=$(id),cur=el.value,i=H().indexOf(h);
  const v=id==='f-estado'?estados():[...new Set(S.all.map(r=>String(r[i]).trim()).filter(Boolean))].sort();
  el.innerHTML='<option value="">Todos</option>'+v.map(x=>`<option>${x.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</option>`).join('');el.value=v.includes(cur)?cur:''}}
// Fecha principal: FECHA ENV. OFI. (cuando envían el documento a la oficina)
const d10=v=>v instanceof Date?v.toISOString().slice(0,10):'';
function applyFilters(){const q=$('f-q').value.trim().toLowerCase(),d1=$('f-desde').value,d2=$('f-hasta').value,io=iO(),a1=$('f-adesde').value,a2=$('f-ahasta').value,im=iM();
 const qi=['NRO DOCUMENTO','ASUNTO','DESTINATARIO'].map(h=>H().indexOf(h)),sel=Object.entries(FSEL).map(([id,h])=>[$(id).value,H().indexOf(h),id]).filter(s=>s[0]);
 const ok=r=>{if(q&&!qi.some(i=>String(r[i]).toLowerCase().includes(q)))return false;
  if(sel.some(([v,i,id])=>id==='f-estado'?!hasSt(r,v):String(r[i]).trim()!==v))return false;
  // Pendientes / recibidos (aún sin notificador) son cartera acumulada: no se recortan por fechas si la casilla está marcada
  if($('f-cartera').checked&&!asig(r))return true;
  // Fechas: si se usan ambos filtros (envío a oficina y asignación al notificador) se UNEN (O):
  // entra el registro que se envió a la oficina en ese rango O que se asignó al notificador en ese rango.
  const eo=(d1||d2)?(()=>{const d=d10(r[io]);return !!d&&!(d1&&d<d1)&&!(d2&&d>d2)})():null;
  const ea=(a1||a2)?(()=>{const d=d10(r[im]);return !!d&&!(a1&&d<a1)&&!(a2&&d>a2)})():null;
  if(eo!==null&&ea!==null)return eo||ea;
  if(eo===false||ea===false)return false;return true};
 F.all=S.all.filter(ok);const g=grupos();
 $('cnt').textContent=`Mostrando ${g.st.t} destinos en ${g.st.d} documentos (${F.all.length} filas del reporte)`}
function dashboard(){$('dash').hidden=false;$('empty').hidden=true;fillOpts();render()}
const TH='padding:4px 6px;border-bottom:1px solid #DEE3EA;font-size:12px;';
function grupoRows(g,fn){const row=(n,o,k)=>fn(n,o,k);
 const z={d:0,t:0,a:0,f:0},st=e=>{const o=g.m[e];return o?{d:o.docs.size,t:o.dest,a:o.asig,f:o.falta}:z};
 return [row('ASIGNADOS (Finalizado + Enviado)',g.sa,'g'),...g.A.map(e=>row(cap(e),st(e),'s')),
  row('SIN ASIGNAR O ASIGNADO PARCIAL',g.sb,'g'),...g.B.map(e=>row(cap(e),st(e),'s')),row('TOTAL',g.st,'t')].join('')}
function chartAs(){const g=grupos();
 const r=(n,o,k)=>`<tr${k==='s'?'':' style="font-weight:700;background:var(--b300)"'}><td${k==='s'?' style="padding-left:24px"':''}>${n}</td><td>${o.d}</td><td>${o.t}</td><td>${o.a}</td><td${o.f?' style="color:#D75600;font-weight:700"':''}>${o.f}</td></tr>`;
 return `<div class="card" style="grid-column:1/-1"><h2>Destinos por asignar a notificador</h2><p class="hint" style="margin:-4px 0 8px">Destinos = destinatarios a notificar. «Faltan asignar» = destinos del documento que aún no tienen notificador.</p><div class="scroll"><table><tr><th>Grupo / estado del documento</th><th>Documentos</th><th>Destinos</th><th>Asignados</th><th>Faltan asignar</th></tr>${grupoRows(g,r)}</table></div></div>`}
function mailAs(){const g=grupos();
 const r=(n,o,k)=>`<tr${k==='s'?'':' style="font-weight:bold;background:#F2F9FF"'}><td style="${TH}${k==='s'?'padding-left:20px;':''}">${n}</td><td style="${TH}" align="right">${o.d}</td><td style="${TH}" align="right">${o.t}</td><td style="${TH}" align="right">${o.a}</td><td style="${TH}${o.f?'color:#D75600;font-weight:bold;':''}" align="right">${o.f}</td></tr>`;
 return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 16px;font-family:Arial,sans-serif"><tr><td colspan="5" style="font-size:14px;font-weight:bold;color:#26292E;padding:0 0 6px;border-bottom:2px solid #DC362E">Destinos por asignar a notificador</td></tr><tr style="background:#EEF3FB;font-weight:bold"><td style="${TH}">Grupo / estado</td><td style="${TH}" align="right">Documentos</td><td style="${TH}" align="right">Destinos</td><td style="${TH}" align="right">Asignados</td><td style="${TH}" align="right">Faltan asignar</td></tr>${grupoRows(g,r)}</table>`}
const PAL=['#1363D0','#1B9D6B','#D75600','#5D2EE5','#FFD147','#DC362E','#4597E8'],pcol=(l,i)=>l==='(vacío)'?'#8A94A2':PAL[i%PAL.length];
function donut(title,data){const tot=data.reduce((s,d)=>s+d[1],0);
 if(!tot)return `<div class="card"><h2>${title}</h2><small>Sin datos</small></div>`;
 const R=62,C=2*Math.PI*R;let off=0;
 const segs=data.map(([l,n,c])=>{const len=n/tot*C,s=`<circle r="${R}" cx="80" cy="80" fill="none" stroke="${c}" stroke-width="18" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}"><title>${esc(l)}: ${n} (${pc(n,tot)})</title></circle>`;off+=len;return s}).join('');
 return `<div class="card"><h2>${title}</h2><div class="dn"><svg viewBox="0 0 160 160" width="150" height="150" role="img" aria-label="${esc(title)}"><g transform="rotate(-90 80 80)"><circle r="${R}" cx="80" cy="80" fill="none" stroke="#EDF0F4" stroke-width="18"/>${segs}</g><text x="80" y="82" text-anchor="middle" font-size="26" font-weight="800" fill="#184397">${tot}</text><text x="80" y="100" text-anchor="middle" font-size="11" fill="#555869">destinos</text></svg><ul class="lg">${data.map(([l,n,c])=>`<li><i style="background:${c}"></i><span title="${esc(l)}">${esc(l)}</span><b>${n}</b><em>${pc(n,tot)}</em></li>`).join('')}</ul></div></div>`}
// Leyenda de estados (glosario ejecutivo); solo se listan los estados presentes en los datos
const EDEF={ENTREGADO:'Documento notificado y recibido por el destinatario.',DEVUELTO:'No se pudo entregar; retornó a la oficina.',ENVIADO:'Con notificador asignado, en ruta de entrega.',FINALIZADO:'Proceso de notificación concluido.',OBSERVADO:'Con observación por subsanar antes de continuar.',RECIBIDO:'Recibido en mensajería, aún sin notificador asignado.',[RP]:'Parte de los destinos ya tiene notificador; el resto aún no.',PENDIENTE:'Registrado, falta su recepción para asignarlo.'};
function leyenda(g){const f=l=>l.filter(e=>EDEF[e]).map(e=>`<li><i style="background:${ec(e)}"></i><div><b>${cap(e)}</b><span>${EDEF[e]}</span></div></li>`).join('');
 return `<div class="card leyenda"><h2>Leyenda de estados</h2><h4>Asignados</h4><ul>${f(g.A)}</ul><h4>Sin asignar</h4><ul>${f(g.B)}</ul></div>`}
function columns(title,data,span,note,lw){lw=lw||5;const tot=data.reduce((s,d)=>s+d[1],0),mx=Math.max(1,...data.map(d=>d[1])),ev=data.length>16?2:1;
 return `<div class="card${span?' span2':''}"><h2>${title}</h2>${note?`<p class="hint" style="margin:-4px 0 6px">${note}</p>`:''}<div class="cols">${data.map(([l,n],i)=>`<div class="col" title="${l}: ${n} (${pc(n,tot)})"><b>${n}</b><i style="height:${Math.max(2,Math.round(n/mx*150))}px"></i><span>${i%ev?'':l.slice(0,lw)}</span></div>`).join('')||'<small>Sin datos</small>'}</div></div>`}
function stacked(title,span){const rows=resumen().filter(x=>!x[2]&&x[0]!=='TOTAL DESTINOS').slice(0,10),es=estados().filter(e=>rows.some(r=>r[1].s[e])),mx=Math.max(1,...rows.map(r=>r[1].t));
 return `<div class="card${span?' span2':''}"><h2>${title}</h2><p class="hint" style="margin:-4px 0 6px">Cada unidad es un destino asignado al notificador.</p><div class="leg">${es.map(e=>`<i style="background:${ec(e)};margin-left:0"></i><span style="margin-right:10px">${cap(e)}</span>`).join('')}</div>${rows.map(([n,o])=>`<div class="sb"><span class="l" title="${esc(n)}">${esc(n)}</span><span class="t">${es.map(e=>o.s[e]?`<i style="width:${o.s[e]/mx*100}%;background:${ec(e)}" title="${cap(e)}: ${o.s[e]}"></i>`:'').join('')}</span><span class="n">${o.t}</span></div>`).join('')||'<small>Sin datos</small>'}</div>`}
const sec=t=>`<h3 class="sec">${t}</h3>`;
const dmy=s=>s.split('-').reverse().join('/');
let SAMEDAY='';
function notaFechas(){SAMEDAY='';const d1=$('f-desde').value,d2=$('f-hasta').value,a1=$('f-adesde').value,a2=$('f-ahasta').value,el=$('f-nota');let t='';
 if((d1||d2)&&(a1||a2)){
  if(d1===a1&&d2===a2){if(d1&&d1===d2)SAMEDAY=d1;const lab=d1&&d2?(d1===d2?dmy(d1):dmy(d1)+' al '+dmy(d2)):d1?'desde '+dmy(d1):'hasta '+dmy(d2);
   t=`Misma fecha en ambos filtros (${lab}): se incluyen los documentos recibidos en esa fecha y también los recibidos en fechas anteriores que se asignaron al notificador en esa fecha (trabajo del día).`}
  else t='Fechas distintas en ambos filtros: se suman los registros enviados a la oficina en el primer rango y los asignados al notificador en el segundo rango.'}
 el.textContent=t;el.hidden=!t;return t}
const p2=x=>String(x).padStart(2,'0'),d2=d=>{const s=fmt(d);return s.slice(0,6)+s.slice(8)};
const updTxt=()=>{const n=new Date();return p2(n.getDate())+'/'+p2(n.getMonth()+1)+'/'+String(n.getFullYear()).slice(2)+' - '+p2(n.getHours())+':'+p2(n.getMinutes())};
// Subtítulo: Sistema de Gestión Documental · Fecha del dd/mm/yy al dd/mm/yy - Actualización dd/mm/yy - hh:mm
function subTxt(){const ds=F.all.map(r=>r[iO()]).filter(d=>d instanceof Date).sort((a,b)=>a-b);
 const rg=SAMEDAY?`Fecha del ${d2(parseDate(dmy(SAMEDAY)))} al ${d2(parseDate(dmy(SAMEDAY)))}`:ds.length?`Fecha del ${d2(ds[0])} al ${d2(ds[ds.length-1])}`:'';
 return 'Sistema de Gestión Documental · '+(rg?rg+' - ':'')+'Actualización '+updTxt()}
const EXP_DEST='Destino = cada destinatario al que se debe notificar; un documento puede tener varios destinos.';
function render(){applyFilters();notaFechas();const g=grupos(),T=g.st.t||0;
 const aa=g.A.map(e=>cap(e)+' '+(g.m[e]?g.m[e].asig:0)).join(' · '),fa=g.B.map(e=>cap(e)+' '+(g.m[e]?g.m[e].falta:0)).join(' · ');
 const nNot=new Set(F.all.filter(asig).map(r=>String(r[iR()]).trim()).filter(Boolean)).size;
 const dA=nDocs(F.all.filter(asig)),dF=nDocs(F.all.filter(r=>(Number(r[iP()])||0)>0));   // documentos que representan los destinos asignados / sin asignar (un parcial cuenta en ambos)
 const k=[['Total destinos',T,`${g.st.d} documentos`,'#DC362E',null,`${g.st.a} asignados + ${g.st.f} sin asignar`,EXP_DEST],
  ['Asignados',g.st.a,`${pc(g.st.a,T)} del total · ${dA} documentos`,ec('FINALIZADO'),T?g.st.a/T*100:0,`${aa} · En documentos parciales ${g.sb.a}`,`Destinos que ya tienen notificador (${dA} documentos).`],
  ['Sin asignar',g.st.f,`${pc(g.st.f,T)} del total · ${dF} documentos`,'#D75600',null,fa,`Destinos que aún esperan notificador (${dF} documentos).`],
  ['Notificadores',nNot,'con destinos asignados','#1363D0',null,'','Personal con destinos asignados.']];
 $('kpis').innerHTML=k.map(([l,n,x,c,p,t,e])=>`<div class="kpi" style="--kc:${c}" title="${esc(t)}"><b>${n}</b><span>${l}</span><small>${x}</small>${p!==null?`<div class="kb"><i style="width:${p}%"></i></div>`:''}<small class="exp">${e}</small></div>`).join('');
 const ds=F.all.map(r=>r[iO()]).filter(d=>d instanceof Date).sort((a,b)=>a-b),hoy=new Date().toLocaleDateString('es-PE');
 $('hsub').textContent=subTxt();
 const est=g.es.map(e=>[cap(e),g.m[e]?g.m[e].dest:0,ec(e)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 const amb=counts(colA('ÁMBITO')).map(([l,n],i)=>[l,n,pcol(l,i)]);
 const MES=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],meses=Object.entries(counts(fReg()).filter(d=>d[0]!=='(vacío)').reduce((a,[f,n])=>{const [,m,y]=f.split('/');if(y)a[y+'-'+m]=(a[y+'-'+m]||0)+n;return a},{})).sort((a,b)=>a[0].localeCompare(b[0])).slice(-12).map(([k,n])=>{const [y,m]=k.split('-');return [MES[+m-1]+' '+y.slice(2),n]});
 const fechas=counts(fReg()).filter(d=>d[0]!=='(vacío)').sort((a,b)=>a[0].split('/').reverse().join().localeCompare(b[0].split('/').reverse().join())).slice(-31);
 $('charts').innerHTML=sec('Estado')+donut('ASIGNADOS',est.filter(x=>GA.includes(x[0].toUpperCase())))+donut('SIN ASIGNAR',est.filter(x=>!GA.includes(x[0].toUpperCase())))+leyenda(g)+sec('Clasificación')+chart('TIPO DE MENSAJERO',counts(colA('TIPO MENSAJERO')))+chart('TIPO DE DOCUMENTO',counts(col('TIPO DOCUMENTO')))+chart('TIPO DE PERSONA',counts(colA('TIP. PERSONA')))+sec('Distribución')+stacked('Documentos por notificador y estado',1)+chartO()
  +sec('Evolución y distribución')+(SAMEDAY?columns('Destinos de la jornada (fechas unidas)',[[dmy(SAMEDAY),pesoDest(F.all)]],1,`Enviados a la oficina ese día: ${pesoDest(F.all.filter(r=>d10(r[iO()])===SAMEDAY))} · Recibidos antes y asignados ese día: ${pesoDest(F.all.filter(r=>d10(r[iO()])!==SAMEDAY))}`):columns('Registros por día',fechas,1))+columns('Registros por mes',meses,0,'',6)
  
  +sec('Ubicación')+donut('Destinos asignados por ámbito',amb)+chart('Destinos asignados por departamento de destino (top 8)',counts(colA('UBIGEO DESTINO').map(u=>(u.split('/')[0]||'').trim()),8))+sec('Tablas de detalle')+chartAs()+chartR();
 preview();mail()}
// ---- Vista previa: filtros propios (se aplican sobre lo ya filtrado arriba), orden por columna y paginación ----
const PV={sort:-1,dir:1,page:0};
const PVC=['FECHA ENV. OFI.','FECHA ENVÍO MSJ.','OFICINA','TIPO DOCUMENTO','NRO DOCUMENTO','ASUNTO','DESTINATARIO','RESPONSABLE DEL ENVÍO','ÁMBITO','ESTADO'];
const PVH={'FECHA ENV. OFI.':'ENVÍO A OFICINA','FECHA ENVÍO MSJ.':'ASIGNADO AL NOTIFICADOR','RESPONSABLE DEL ENVÍO':'NOTIFICADOR','NRO DOCUMENTO':'N° DOCUMENTO'};
const PVS={'pv-est':'ESTADO','pv-resp':'RESPONSABLE DEL ENVÍO','pv-ofi':'OFICINA'};
function pvFill(){for(const [id,h] of Object.entries(PVS)){const el=$(id),cur=el.value,i=H().indexOf(h);
  const v=id==='pv-est'?[...new Set(F.all.map(stU).filter(Boolean))].sort():[...new Set(F.all.map(r=>String(r[i]).trim()).filter(Boolean))].sort();
  el.innerHTML='<option value="">Todos</option>'+v.map(x=>`<option>${esc(x)}</option>`).join('');el.value=v.includes(cur)?cur:''}}
function pvRows(){const q=$('pv-q').value.trim().toLowerCase(),e=$('pv-est').value,rs=$('pv-resp').value,of=$('pv-ofi').value,as=$('pv-asig').value,
 ix=PVC.map(h=>H().indexOf(h)),iEs=iE(),iRs=iR(),iOf=H().indexOf('OFICINA');
 let L=F.all.filter(r=>(!e||stU(r)===e)&&(!rs||String(r[iRs]).trim()===rs)&&(!of||String(r[iOf]).trim()===of)&&(!as||(as==='A')===asig(r))&&(!q||ix.some(i=>fmt(r[i]).toLowerCase().includes(q))));
 if(PV.sort>=0){const i=ix[PV.sort],k=v=>v instanceof Date?v.getTime():(v===''||v==null?null:String(v));
  L=L.slice().sort((a,b)=>{const x=k(a[i]),y=k(b[i]);if(x===null&&y===null)return 0;if(x===null)return 1;if(y===null)return -1;return (typeof x==='number'?x-y:x.localeCompare(y,'es',{numeric:true}))*PV.dir})}
 return L}
function pvRender(){const L=pvRows(),size=+$('pv-size').value,pages=Math.max(1,Math.ceil(L.length/size));PV.page=Math.min(PV.page,pages-1);
 const ix=PVC.map(h=>H().indexOf(h)),
 head=PVC.map((h,j)=>`<th data-j="${j}" title="Ordenar por esta columna">${PVH[h]||h}${PV.sort===j?(PV.dir>0?' ▲':' ▼'):''}</th>`).join(''),
 body=L.slice(PV.page*size,(PV.page+1)*size).map(r=>'<tr>'+ix.map(i=>H()[i]==='ESTADO'?`<td><span class="tag" style="background:${ec(stU(r))}">${esc(stU(r))}</span></td>`:`<td title="${esc(fmt(r[i]))}">${esc(fmt(r[i]))}</td>`).join('')+'</tr>').join('')||`<tr><td colspan="${PVC.length}">Sin registros con estos filtros</td></tr>`;
 $('tbl').innerHTML='<tr>'+head+'</tr>'+body;
 const a=L.length?PV.page*size+1:0,b=Math.min(L.length,(PV.page+1)*size);
 $('pvcnt').textContent=`Mostrando ${a}–${b} de ${L.length} filas`+(L.length!==F.all.length?` (filtradas de ${F.all.length})`:'');
 $('pv-pg').textContent=`Página ${PV.page+1} de ${pages}`;$('pv-prev').disabled=PV.page<=0;$('pv-next').disabled=PV.page>=pages-1}
function preview(){pvFill();PV.page=0;pvRender()}
$('tbl').onclick=e=>{const t=e.target.closest('th');if(!t)return;const j=+t.dataset.j;if(PV.sort===j)PV.dir*=-1;else{PV.sort=j;PV.dir=1}PV.page=0;pvRender()};
['pv-est','pv-resp','pv-ofi','pv-asig','pv-size'].forEach(id=>$(id).onchange=()=>{PV.page=0;pvRender()});$('pv-q').oninput=()=>{PV.page=0;pvRender()};
$('pv-prev').onclick=()=>{PV.page--;pvRender()};$('pv-next').onclick=()=>{PV.page++;pvRender()};
$('pv-clear').onclick=()=>{['pv-q','pv-est','pv-resp','pv-ofi','pv-asig'].forEach(id=>$(id).value='');PV.sort=-1;PV.dir=1;PV.page=0;pvRender()};
$('pv-xls').onclick=()=>{const L=pvRows(),ix=PVC.map(h=>H().indexOf(h)),wb=XLSX.utils.book_new(),
 ws=XLSX.utils.aoa_to_sheet([PVC.map(h=>PVH[h]||h),...L.map(r=>ix.map(i=>fmt(r[i])))]);ws['!cols']=PVC.map(()=>({wch:22}));ws['!autofilter']={ref:ws['!ref']};
 XLSX.utils.book_append_sheet(wb,ws,'Vista previa');XLSX.writeFile(wb,'Vista_previa.xlsx')};
$('dir').onchange=e=>handle(e.target.files);$('files').onchange=e=>handle(e.target.files);$('dl').onclick=download;
const dz=$('drop');['dragover','dragenter'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('over')}));
dz.addEventListener('dragleave',()=>dz.classList.remove('over'));
dz.addEventListener('drop',async e=>{e.preventDefault();dz.classList.remove('over');const out=[];
 const walk=async en=>{if(en.isFile)out.push(await new Promise(r=>en.file(r)));else{const rd=en.createReader();let b;do{b=await new Promise(r=>rd.readEntries(r));for(const x of b)await walk(x)}while(b.length)}};
 for(const it of e.dataTransfer.items){const en=it.webkitGetAsEntry&&it.webkitGetAsEntry();if(en)await walk(en)}
 handle(out.length?out:e.dataTransfer.files)});

function go(v){document.querySelectorAll('#menu button[data-v]').forEach(x=>x.classList.toggle('on',x.dataset.v===v));document.querySelectorAll('.view').forEach(x=>x.hidden=x.id!=='v-'+v)}
document.querySelectorAll('#menu button[data-v]').forEach(b=>b.onclick=()=>go(b.dataset.v));
// ---- Sesión: Cargar y Correo solo se muestran con usuario y contraseña (config.js -> users) ----
function setAuth(on,u){document.querySelectorAll('[data-auth]').forEach(b=>b.hidden=!on);$('login').hidden=on;$('logout').hidden=!on;$('who').hidden=!on;$('who').textContent=on?'Usuario: '+u:'';
 try{on?sessionStorage.setItem('sgdU',u):sessionStorage.removeItem('sgdU')}catch(e){}
 if(!on)go('reporte')}
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
$('login').onclick=()=>{$('lg-m').textContent='';$('lg').hidden=false;$('lg-u').focus()};
$('lg-c').onclick=()=>{$('lg').hidden=true;$('lgf').reset()};
$('logout').onclick=()=>setAuth(false);
$('lgf').onsubmit=async e=>{e.preventDefault();const u=$('lg-u').value.trim().toLowerCase(),m=$('lg-m');
 if(!(window.crypto&&crypto.subtle)){m.textContent='Este navegador no permite validar la contraseña en esta dirección (usa https o abre el archivo localmente).';return}
 const ok=CFG.users&&CFG.users[u]&&CFG.users[u]===await sha(u+':'+$('lg-p').value);
 if(!ok){m.textContent='Usuario o contraseña incorrectos.';$('lg-p').value='';return}
 $('lg').hidden=true;$('lgf').reset();setAuth(true,u);go('cargar')};
try{const u=sessionStorage.getItem('sgdU');if(u&&CFG.users&&CFG.users[u])setAuth(true,u)}catch(e){}

Object.keys(FSEL).concat(['f-desde','f-hasta','f-adesde','f-ahasta','f-cartera']).forEach(id=>$(id).onchange=render);$('f-q').oninput=render;
// Al elegir una sola fecha se toma ese día (hasta = desde); se puede ampliar el rango cambiando «hasta»
[['f-desde','f-hasta'],['f-adesde','f-ahasta']].forEach(([x,y])=>{const A=$(x),B=$(y);
 A.onchange=()=>{if(A.value&&(!B.value||B.value<A.value))B.value=A.value;render()};
 B.onchange=()=>{if(B.value&&(!A.value||A.value>B.value))A.value=B.value;render()}});
$('f-clear').onclick=()=>{['f-q','f-desde','f-hasta','f-adesde','f-ahasta',...Object.keys(FSEL)].forEach(id=>$(id).value='');$('f-cartera').checked=true;render()};
const FLT=[['f-q','Búsqueda'],['f-oficina','Oficina'],['f-estado','Estado'],['f-resp','Notificador'],['f-tipo','Tipo de documento'],['f-ambito','Ámbito']];
$('print').onclick=()=>{const act=[];[...FLT,['f-desde','Envío a oficina desde'],['f-hasta','Envío a oficina hasta'],['f-adesde','Asignado desde'],['f-ahasta','Asignado hasta']].forEach(([id,l])=>{const v=$(id).value;if(v)act.push(l+': '+v)});
 $('psub').textContent=subTxt();$('pinfo').textContent='Generado el '+new Date().toLocaleString('es-PE')+' · Filtros: '+(act.join(' | ')||'ninguno')+' · '+$('cnt').textContent+(notaFechas()?' · '+notaFechas():'')+' · Formato A4 horizontal';window.print()};

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// Resumen por notificador: destinos asignados por estado; al final, los destinos que faltan asignar
function resumen(){const es=estados(),m={};
 F.all.forEach(r=>{if(!asig(r))return;const k=String(r[iR()]).trim()||'(asignado, sin responsable en el reporte)',e=stU(r),o=m[k]||(m[k]={t:0,s:{}});o.t++;o.s[e]=(o.s[e]||0)+1});
 const g=stats(F.all),sin={t:0,s:{}};es.forEach(e=>{if(g[e]&&g[e].falta){sin.s[e]=g[e].falta;sin.t+=g[e].falta}});
 const rows=Object.entries(m).map(([n,o])=>[n,o]).sort((a,b)=>b[1].t-a[1].t).slice(0,30),tot={t:sin.t,s:{...sin.s}};
 Object.values(m).forEach(o=>{tot.t+=o.t;Object.entries(o.s).forEach(([e,n])=>tot.s[e]=(tot.s[e]||0)+n)});
 return [['TOTAL DESTINOS',tot,1],...rows,['SIN ASIGNAR (faltan asignar)',sin,2]]}
function chartR(){const es=estados(),th=es.map(s=>`<th>${cap(s)}</th>`).join('');
 return `<div class="card" style="grid-column:1/-1"><h2>Resumen por notificador (destinos por estado)</h2><div class="scroll"><table><tr><th>Notificador</th><th>Destinos</th>${th}</tr>${resumen().map(([n,o,b])=>`<tr${b===1?' style="font-weight:700;background:var(--b300)"':b===2?' style="font-weight:700;color:#D75600"':''}><td>${esc(n)}</td><td>${o.t}</td>${es.map(s=>`<td>${o.s[s]||0}</td>`).join('')}</tr>`).join('')}</table></div></div>`}
function mailR(){const es=estados();
 return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 16px;font-family:Arial,sans-serif"><tr><td colspan="${es.length+2}" style="font-size:14px;font-weight:bold;color:#26292E;padding:0 0 6px;border-bottom:2px solid #DC362E">Resumen por notificador (destinos por estado)</td></tr><tr style="background:#EEF3FB;font-weight:bold"><td style="${TH}">Notificador</td><td style="${TH}" align="right">Destinos</td>${es.map(s=>`<td style="${TH}" align="right">${cap(s)}</td>`).join('')}</tr>${resumen().map(([n,o,b])=>`<tr${b===1?' style="font-weight:bold;background:#F2F9FF"':b===2?' style="font-weight:bold;color:#D75600"':''}><td style="${TH}">${esc(n)}</td><td style="${TH}" align="right">${o.t}</td>${es.map(s=>`<td style="${TH}" align="right">${o.s[s]||0}</td>`).join('')}</tr>`).join('')}</table>`}
function mailChart(t,data){const mx=Math.max(1,...data.map(d=>d[1])),tot=data.tot||data.reduce((s,d)=>s+d[1],0);
 return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 16px;font-family:Arial,sans-serif"><tr><td colspan="3" style="font-size:14px;font-weight:bold;color:#26292E;padding:0 0 6px;border-bottom:2px solid #DC362E">${t}</td></tr>`
 +(data.map(([l,n])=>{const w=Math.max(1,Math.round(n/mx*100));return `<tr><td width="38%" style="padding:4px 8px 4px 0;font-size:12px;color:#26292E">${esc(l)}</td><td style="padding:4px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="${w}%" bgcolor="#1363D0" style="background:#1363D0;height:14px;line-height:14px;font-size:1px">&nbsp;</td><td style="font-size:1px">&nbsp;</td></tr></table></td><td width="90" align="right" style="padding:4px 0 4px 6px;font-size:12px;font-weight:bold;color:#26292E">${n} <span style="font-weight:normal;color:#555869">(${pc(n,tot)})</span></td></tr>`}).join('')||'<tr><td colspan="3" style="font-size:12px;color:#555869">Sin datos</td></tr>')+'</table>'}
function mail(){const box=$('mailbody');if(!S.all.length){box.innerHTML='<p>Carga el reporte en la pestaña <b>Cargar</b> para generar el correo.</p>';return}
 const hoy=new Date().toLocaleDateString('es-PE',{day:'2-digit',month:'2-digit',year:'numeric'});
 const ds=F.all.map(r=>r[iO()]).filter(d=>d instanceof Date).sort((a,b)=>a-b);
 const rango=ds.length?`, con documentos enviados a la oficina desde el ${fmt(ds[0])} hasta el ${fmt(ds[ds.length-1])}`:'';
 const act=FLT.concat([['f-desde','Envío a oficina desde'],['f-hasta','Envío a oficina hasta'],['f-adesde','Asignado desde'],['f-ahasta','Asignado hasta']]).map(([id,l])=>$(id).value?l+': '+$(id).value:'').filter(Boolean);
 const g=grupos(),sty='font-family:Arial,sans-serif;font-size:14px;line-height:1.5;color:#26292E;',stt=e=>g.m[e]?g.m[e].dest:0;
 const nNot=new Set(F.all.filter(asig).map(r=>String(r[iR()]).trim()).filter(Boolean)).size,pA=pc(g.st.a,g.st.t),pF=pc(g.st.f,g.st.t);
 const kp=[['Total de destinos',g.st.t,g.st.d+' documentos','#26292E',EXP_DEST],['Asignados',g.st.a,pA+' del total · '+nDocs(F.all.filter(asig))+' documentos',ec('ENTREGADO'),'Destinos que ya tienen notificador.'],['Sin asignar',g.st.f,pF+' del total · '+nDocs(F.all.filter(r=>(Number(r[iP()])||0)>0))+' documentos','#D75600','Destinos que aún esperan notificador.'],['Notificadores',nNot,'con destinos asignados','#1363D0','Personal con destinos asignados.']];
 const kpis=`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;font-family:Arial,sans-serif"><tr>${kp.map(([l,v,x,c,ex],i)=>`<td width="25%" style="padding:0 ${i<3?'6px':'0'} 0 ${i?'6px':'0'}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #DEE3EA;border-top:4px solid ${c};background:#FFFFFF"><tr><td align="center" style="padding:12px 4px 2px;font-size:28px;font-weight:bold;color:${c}">${v}</td></tr><tr><td align="center" style="padding:0 4px;font-size:12px;font-weight:bold;color:#26292E">${l}</td></tr><tr><td align="center" style="padding:0 4px 4px;font-size:11px;color:#555869">${x}</td></tr><tr><td align="center" style="padding:4px 6px 10px;font-size:10px;color:#555869;border-top:1px dashed #DEE3EA">${ex}</td></tr></table></td>`).join('')}</tr></table>`;
 const sub=$('mailsubj');if(!sub.dataset.edit)sub.value=`Reporte de notificaciones – Gestión de Documentos (${hoy})`;
 const est=g.es.map(e=>[e,stt(e)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 const H2=t=>`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 10px"><tr><td style="font-family:Arial,sans-serif;font-size:11px;font-weight:bold;letter-spacing:1px;color:#DC362E;text-transform:uppercase;padding:0 0 4px;border-bottom:1px solid #DEE3EA">${t}</td></tr></table>`;
 box.innerHTML=`<div style="${sty}max-width:760px;margin:0 auto;border:1px solid #DEE3EA">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#B71C1C;background-color:#B71C1C"><tr><td style="padding:18px 24px;font-family:Arial,sans-serif"><div style="font-size:12px;font-weight:bold;letter-spacing:1px;color:#FFD147;text-transform:uppercase">Área de notificaciones OACGD - MIDIS</div><div style="font-size:22px;font-weight:bold;color:#FFFFFF;margin:4px 0 2px">Reporte de Gestión de Documentos y Mensajes</div><div style="font-size:12px;color:#FFD9D6">${subTxt()}</div></td></tr></table>
 <div style="padding:20px 24px">
 <p style="margin:0 0 12px">Estimados:</p>
 <p style="margin:0 0 16px">Se remite el resumen ejecutivo de la gestión de notificaciones registrada en el Sistema de Gestión Documental.</p>
 ${kpis}
 ${H2('Estado')}${mailChartG('Destinos por estado del documento',[['ASIGNADOS',est.filter(x=>GA.includes(x[0]))],['SIN ASIGNAR',est.filter(x=>!GA.includes(x[0]))]])}
 ${H2('Documentos por notificador y estado')}${mailStacked()}
 ${H2('Resumen ejecutivo')}
 <ul style="margin:0 0 18px;padding-left:20px">
 <li>Se gestionan <b>${g.st.t}</b> destinos en <b>${g.st.d}</b> documentos.</li>
 <li><b>${g.st.a}</b> destinos (${pA}) ya están asignados a notificador${g.A.length?` — ${g.A.filter(e=>g.m[e]&&g.m[e].asig).map(e=>cap(e)+': '+g.m[e].asig).join('; ')}`:''}.</li>
 <li><b style="color:#D75600">${g.st.f}</b> destinos (${pF}) están pendientes de asignación${g.B.filter(e=>g.m[e]&&g.m[e].falta).length?` — ${g.B.filter(e=>g.m[e]&&g.m[e].falta).map(e=>cap(e)+': '+g.m[e].falta).join('; ')}`:''}.</li>
 </ul>
 ${act.length?`<p style="margin:0 0 14px;font-size:11px;color:#555869">Filtros aplicados: ${esc(act.join(' | '))}</p>`:''}
 ${H2('Asignación a notificador')}${mailAs()}
 ${H2('Detalle por notificador')}${mailR()}
 ${H2('Distribución')}${mailChart('Destinos asignados por ámbito',counts(colA('ÁMBITO')))}${mailChartO()}${mailChart('Destinos asignados por notificador',counts(colA('RESPONSABLE DEL ENVÍO'),8))}
 <p style="margin:0 0 18px;font-size:11px;color:#555869">Fuente: Sistema de Gestión Documental</p>
 <p style="margin:0 0 14px">Atentamente,</p>
 <p style="margin:0;font-size:14px;line-height:1.5"><b>KARLS CARRION</b><br>Central de Notificaciones<br>Oficina de Atención al Ciudadano y Gestión Documental<br>Ministerio de Desarrollo e Inclusión Social – MIDIS</p></div></div>`}
$('mailsubj').oninput=e=>e.target.dataset.edit=1;
$('mailcopy').onclick=()=>{const r=document.createRange();r.selectNodeContents($('mailbody'));const s=getSelection();s.removeAllRanges();s.addRange(r);let ok=false;try{ok=document.execCommand('copy')}catch(e){}s.removeAllRanges();
 $('mailmsg').textContent=ok?'Correo copiado. Pégalo en tu correo con Ctrl+V.':'No se pudo copiar automáticamente: selecciona el recuadro y copia con Ctrl+C.'};

function chartG(title,groups){const mx=Math.max(1,...groups.flatMap(g=>g[1].map(d=>d[1]))),tot=groups.flatMap(g=>g[1]).reduce((s,d)=>s+d[1],0);
 return `<div class="card"><h2>${title}</h2>${groups.map(([g,data])=>(g?`<div class="gh">${g}</div>`:'')+(data.map(([l,n])=>`<div class="row"><span class="l" title="${esc(l)}">${esc(cap(l))}</span><span class="t"><div class="f" style="width:${n/mx*100}%;background:${ec(l)}"></div></span><span class="n">${n}<em>${pc(n,tot)}</em></span></div>`).join('')||'<small>Sin datos</small>')).join('')}</div>`}
function mailChartG(t,groups){const mx=Math.max(1,...groups.flatMap(g=>g[1].map(d=>d[1]))),tot=groups.flatMap(g=>g[1]).reduce((s,d)=>s+d[1],0);
 return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 16px;font-family:Arial,sans-serif"><tr><td colspan="3" style="font-size:14px;font-weight:bold;color:#26292E;padding:0 0 6px;border-bottom:2px solid #DC362E">${t}</td></tr>`
 +groups.map(([g,data])=>(g?`<tr><td colspan="3" style="padding:8px 0 2px;font-size:12px;font-weight:bold;color:#555869">${g}</td></tr>`:'')+data.map(([l,n])=>{const w=Math.max(1,Math.round(n/mx*100));return `<tr><td width="38%" style="padding:4px 8px 4px 0;font-size:12px;color:#26292E">${esc(cap(l))}</td><td style="padding:4px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="${w}%" bgcolor="${ec(l)}" style="background:${ec(l)};height:14px;line-height:14px;font-size:1px">&nbsp;</td><td style="font-size:1px">&nbsp;</td></tr></table></td><td width="90" align="right" style="padding:4px 0 4px 6px;font-size:12px;font-weight:bold;color:#26292E">${n} <span style="font-weight:normal;color:#555869">(${pc(n,tot)})</span></td></tr>`}).join('')).join('')+'</table>'}

const DC='#1363D0',OT='Destinos asignados por oficina (top 8)';
function offices(){return counts(colA('OFICINA'),8)}   // solo destinos asignados: el total coincide con el KPI «Asignados»
function chartO(){const L=offices(),mx=Math.max(1,...L.map(o=>o[1])),tot=L.tot||0;
 return `<div class="card"><h2>${OT}</h2>${L.map(([o,t])=>`<div class="of" title="${t} registros"><div class="ol">${esc(o)}</div><div class="row s"><span class="t"><div class="f" style="width:${t/mx*100}%;background:${DC}"></div></span><span class="n">${t}<em>${pc(t,tot)}</em></span></div></div>`).join('')||'<small>Sin datos</small>'}</div>`}
function mailChartO(){const L=offices(),mx=Math.max(1,...L.map(o=>o[1])),tot=L.tot||0;
 return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 16px;font-family:Arial,sans-serif"><tr><td colspan="2" style="font-size:14px;font-weight:bold;color:#26292E;padding:0 0 6px;border-bottom:2px solid #DC362E">${OT}</td></tr>`
 +L.map(([o,t])=>{const w=Math.max(1,Math.round(t/mx*100));return `<tr><td colspan="2" style="padding:8px 0 2px;font-size:12px;font-weight:bold;color:#26292E">${esc(o)}</td></tr><tr><td style="padding:2px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="${w}%" bgcolor="${DC}" style="background:${DC};height:12px;line-height:12px;font-size:1px">&nbsp;</td><td style="font-size:1px">&nbsp;</td></tr></table></td><td width="90" align="right" style="padding:2px 0 2px 6px;font-size:12px;font-weight:bold;color:#26292E">${t} <span style="font-weight:normal;color:#555869">(${pc(t,tot)})</span></td></tr>`}).join('')+'</table>'}

function mailStacked(){const rows=resumen().filter(x=>!x[2]&&x[0]!=='TOTAL DESTINOS').slice(0,10),es=estados().filter(e=>rows.some(r=>r[1].s[e])),mx=Math.max(1,...rows.map(r=>r[1].t));
 return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 16px;font-family:Arial,sans-serif"><tr><td colspan="3" style="font-size:12px;color:#555869;padding:0 0 6px">${es.map(e=>`<span style="color:${ec(e)};font-size:14px">&#9632;</span> ${cap(e)}&nbsp;&nbsp;`).join('')}</td></tr>`
 +(rows.map(([n,o])=>`<tr><td width="30%" style="padding:4px 8px 4px 0;font-size:12px;color:#26292E">${esc(n)}</td><td style="padding:4px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${es.filter(e=>o.s[e]).map(e=>`<td width="${Math.max(1,Math.round(o.s[e]/mx*100))}%" bgcolor="${ec(e)}" title="${cap(e)}: ${o.s[e]}" style="background:${ec(e)};height:14px;line-height:14px;font-size:10px;color:#FFFFFF;text-align:center">${o.s[e]}</td>`).join('')}<td style="font-size:1px">&nbsp;</td></tr></table></td><td width="40" align="right" style="padding:4px 0 4px 6px;font-size:12px;font-weight:bold;color:#26292E">${o.t}</td></tr>`).join('')||'<tr><td colspan="3" style="font-size:12px;color:#555869">Sin datos</td></tr>')+'</table>'}

// ---- Lectura automática desde la misma carpeta del sitio (sin cargar archivos a mano) ----
// Busca los .xls/.xlsx por listado de la carpeta o, si el servidor no lo permite, por «archivos.json» (["a.xls","b.xls"]).
async function autoCarpeta(){
 let names=[];
 try{const r=await fetch('archivos.json',{cache:'no-store'});if(r.ok)names=await r.json()}catch(e){}
 if(!names.length)try{const r=await fetch('./',{cache:'no-store'});if(r.ok){const d=new DOMParser().parseFromString(await r.text(),'text/html');
  names=[...d.querySelectorAll('a[href]')].map(a=>decodeURIComponent(a.getAttribute('href').split('?')[0].split('/').pop())).filter(n=>/\.xlsx?$/i.test(n))}}catch(e){}
 names=[...new Set(names)].filter(n=>!n.startsWith('~$'));
 if(!names.length){sinDatos();log('No se pudo leer la carpeta automáticamente. Crea «archivos.json» con la lista de archivos .xls/.xlsx o usa Cargar.','err');return}
 const files=[];
 for(const n of names){try{const r=await fetch(encodeURIComponent(n),{cache:'no-store'});if(r.ok)files.push(new File([await r.blob()],n))}catch(e){}}
 if(files.length)handle(files);else sinDatos()
}
function sinDatos(){const e=$('empty');if(e)e.textContent='No se encontraron datos para cargar.'}
autoCarpeta();
