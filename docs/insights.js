import {playbackTitle} from './playback.js?v=3.20261218.1';
const localDay=t=>new Date(t-14400000).toISOString().slice(0,10);
const names={vps:'VPS',wg:'WireGuard',pc:'PC de casa'};
export function series(rows,days,now=Date.now()){
 const keys=Array.from({length:days},(_,i)=>localDay(now-(days-1-i)*86400000));
 return Object.entries(names).map(([id,name])=>{
 const data=keys.map(k=>rows.find(r=>r.node===id&&r.day===k));
 const sum=k=>data.reduce((n,r)=>n+(r?.[k]||0),0);
 const total=sum('total'), good=sum('good');
 return {name,total,good,data,count:data.filter(Boolean).length,keys};
 });
}
export function dashboard(root,client,escape){
 root.innerHTML=`<section class="insight"><h2>Pruebas de conexión</h2><div class="ranges">${[7,30,90].map(n=>'<button data-days="'+n+'">'+n+' días</button>').join('')}</div><div id="trends">Consultando…</div><small>Porcentaje de pruebas recibidas con éxito. Gris indica días sin datos. Una señal ausente no cuenta como éxito ni como fallo. Resumen cada 30 minutos, hora de Puerto Rico.</small></section>
 <section class="insight"><h2>Historial de Plex</h2><input type="search" placeholder="Buscar usuario o título" aria-label="Buscar usuario o título"><p>Últimos 150 registros de 30 días · Inicio y última señal observados en hora de Puerto Rico.</p><div id="recent">Consultando…</div></section>`;
 const trends=root.querySelector('#trends'), recent=root.querySelector('#recent'),input=root.querySelector('input');
 let range=7;
 client.rpc('userplex_daily').then(({data,error})=>{
 if(!root.isConnected)return;
 if(error||!Array.isArray(data)){trends.textContent='Resumen no disponible.';return}
 function draw(){
 for(const b of root.querySelectorAll('[data-days]')){
 b.setAttribute('aria-pressed',String(+b.dataset.days===range));
 b.onclick=()=>{range=+b.dataset.days;draw()};
 }
 trends.innerHTML=series(data,range).map(s=>`<h3>${s.name} · ${s.total?(100*s.good/s.total).toFixed(2)+' %':'Sin datos'}</h3><div class="sparkline">${s.data.map((r,i)=>`<i title="${s.keys[i]} · ${r?r.good+'/'+r.total:'Sin datos'}" style="height:${r?Math.max(8,100*r.good/r.total):12}%;background:${!r?'#c7d1dc':r.good===r.total?'#107968':'#d47723'}"></i>`).join('')}</div><small>${s.count} de ${range} días con datos · ${s.total} pruebas · ${s.total-s.good} fallidas</small>`).join('');
 }
 draw();
 }).catch(()=>trends.textContent='Resumen no disponible.');
 client.rpc('userplex_recent').then(({data,error})=>{
 if(!root.isConnected)return;
 if(error||!Array.isArray(data)){recent.textContent='Historial no disponible.';return}
 const dt=t=>new Date(t).toLocaleString('es-PR',{timeZone:'America/Puerto_Rico',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
 input.oninput=()=>{
 const rows=data.filter(x=>(x.viewer+' '+playbackTitle(x.title)).toLowerCase().includes(input.value.toLowerCase().trim()));
 recent.innerHTML=rows.map(x=>`<article><b>${escape(x.viewer)} · ${escape(playbackTitle(x.title))}</b><div>${x.route==='relay'?'Indirecto':x.route==='direct'?'Directo':'Sin confirmar'}${x.streams>1?' · '+Number(x.streams)+' simultáneas':''}</div><small>${dt(x.started)} → ${dt(x.seen)}</small></article>`).join('')||(data.length?'Sin coincidencias.':'Aún no se han registrado reproducciones.');
 };input.oninput();
 }).catch(()=>recent.textContent='Historial no disponible.');
}
