/* Oazis Estate: спутник, сектора с ценой «от», перелёты. Конфиг — window.OZ_SAT, карта — window.OZ_MAP. 15.12.2026 */
(function(){
const C=window.OZ_SAT, map=window.OZ_MAP; if(!C||!map)return;
const money=s=>{s=String(s||'').replace(/ /g,' ');let m=s.match(/(\d[\d ]*(?:[.,]\d+)?)\s*(млн|тыс)?/i);if(!m)return 0;let v=parseFloat(m[1].replace(/ /g,'').replace(',','.'));if(/млн/i.test(m[2]||''))v*=1e6;else if(/тыс/i.test(m[2]||''))v*=1e3;return v>=1e6?v:0};
const fmt=v=>v?'от '+(v/1e6).toLocaleString('ru-RU',{maximumFractionDigits:1})+' млн ₽':'';
const d2=(a,b)=>(a[0]-b[0])**2+((a[1]-b[1])*Math.cos(a[0]*Math.PI/180))**2;
const css=document.createElement('style');css.textContent=`
.oz-sec{display:flex;align-items:center;gap:8px;background:rgba(16,22,20,.82);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:22px;padding:6px 14px 6px 8px;white-space:nowrap;cursor:pointer;backdrop-filter:blur(6px);box-shadow:0 4px 16px rgba(0,0,0,.45);font:700 12px/1.15 "Segoe UI",system-ui;letter-spacing:.06em;text-transform:uppercase}
.oz-sec i{width:16px;height:16px;border-radius:50%;border:3px solid #fff;background:#1f4a37;flex:none}
.oz-sec small{display:block;font-weight:500;text-transform:none;letter-spacing:0;opacity:.75;font-size:11px}
.oz-sec:hover{background:rgba(31,74,55,.95)}
.oz-fl{background:rgba(16,22,20,.8);color:#fff;border-radius:16px;padding:4px 10px;font:600 11px "Segoe UI",system-ui;white-space:nowrap;border:1px solid rgba(255,255,255,.2)}
.oz-chips{position:absolute;left:16px;top:16px;z-index:810;display:flex;flex-wrap:wrap;gap:6px;max-width:min(720px,calc(100% - 120px))}
.oz-chips button{background:rgba(16,22,20,.82);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:18px;padding:6px 12px;font:600 12px "Segoe UI",system-ui;cursor:pointer;backdrop-filter:blur(6px)}
.oz-chips button b{opacity:.6;margin-left:4px}.oz-chips button.on,.oz-chips button:hover{background:#1f4a37;border-color:#7fb08f}
.oz-chips button i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#7fb08f;margin-right:6px}
.oz-time{position:absolute;right:16px;bottom:22px;z-index:810;background:rgba(16,22,20,.85);color:#fff;border-radius:14px;padding:10px 14px;font:12px "Segoe UI",system-ui;min-width:210px;backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.18)}
.oz-time h5{font-size:10px;letter-spacing:.08em;text-transform:uppercase;opacity:.75;margin:0 0 6px}
.oz-time div{display:flex;justify-content:space-between;gap:16px;padding:2px 0}.oz-time span{opacity:.8}
.oz-legend{display:none!important}
body.oz-sat .layers-wrap{top:64px!important}
@media(max-width:800px){.oz-time{display:none}.oz-chips{max-width:calc(100% - 80px)}}`;
document.head.appendChild(css);document.body.classList.add('oz-sat');
// подложка: спутник + подписи
map.eachLayer(l=>{if(l instanceof L.TileLayer)map.removeLayer(l)});
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Imagery © Esri, Maxar, Earthstar Geographics'}).addTo(map);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,pane:'overlayPane',opacity:.9}).addTo(map);
document.querySelectorAll('.leaflet-tile-pane').forEach(p=>p.style.filter='saturate(1.05) brightness(.92)');
// перелёты
const fl=L.layerGroup().addTo(map);
(C.flights||[]).forEach(f=>{L.polyline([f.from,C.hub],{color:'#fff',weight:1.5,opacity:.7,dashArray:'4 6',interactive:false}).addTo(fl);
 L.marker(f.from,{interactive:false,icon:L.divIcon({className:'',html:`<span class="oz-fl">✈ ${f.n} ≈ ${f.t}</span>`,iconSize:null})}).addTo(fl)});
if(C.times){const b=document.createElement('div');b.className='oz-time';b.innerHTML=`<h5>${C.timesTitle}</h5>`+C.times.map(t=>`<div><span>${t[0]}</span><b>${t[1]}</b></div>`).join('');map.getContainer().parentNode.appendChild(b)}
// сектора
const secL=L.layerGroup().addTo(map);
const chips=document.createElement('div');chips.className='oz-chips';map.getContainer().parentNode.appendChild(chips);
Promise.resolve(C.points()).then(pts=>{
 const S=C.sectors.map(s=>({...s,items:[]}));
 pts.forEach(p=>{if(!p.lat)return;let best=null,bd=1e9;S.forEach(s=>{const d=d2([p.lat,p.lon],s.c);if(d<bd){bd=d;best=s}});if(best&&bd<(best.r||0.6)**2)best.items.push(p)});
 const all=document.createElement('button');all.className='on';all.innerHTML=`Все<b>${pts.length}</b>`;all.onclick=()=>{map.flyToBounds(L.latLngBounds(pts.filter(p=>p.lat).map(p=>[p.lat,p.lon])).pad(.15),{duration:1.5});mark(all)};chips.appendChild(all);
 const mark=b=>chips.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
 S.filter(s=>s.items.length).forEach(s=>{
  const min=Math.min(...s.items.map(p=>money(p.price)).filter(Boolean));const pr=isFinite(min)?fmt(min):'';
  const go=()=>{const b=L.latLngBounds(s.items.map(p=>[p.lat,p.lon]));map.flyToBounds(b.pad(.4),{maxZoom:s.z||13,duration:1.5})};
  L.marker(s.at||s.c,{zIndexOffset:9500,icon:L.divIcon({className:'',html:`<div class="oz-sec"><i></i><div>${s.n}<small>${pr||s.items.length+' объект.'}</small></div></div>`,iconSize:null,iconAnchor:[10,14]})}).on('click',go).addTo(secL);
  const b=document.createElement('button');b.innerHTML=`<i></i>${s.n}<b>${s.items.length}</b>`;b.onclick=()=>{go();mark(b)};chips.appendChild(b)});
 const upd=()=>{const z=map.getZoom();z<=(C.secMaxZoom||10)?map.addLayer(secL):map.removeLayer(secL);z<=(C.flMaxZoom||9)?map.addLayer(fl):map.removeLayer(fl)};map.on('zoomend',upd);upd();
});
})();
