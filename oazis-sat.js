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
.oz-roadbtn{position:absolute;right:16px;top:196px;z-index:820;background:var(--pn,#fff);color:var(--pni,#222);border:1px solid var(--ln,#ddd);border-radius:10px;padding:8px 14px;font:700 13px "Segoe UI",system-ui;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.2)}
.oz-roadbtn.on{border-color:#ffb000;box-shadow:inset 0 -3px 0 #ffb000,0 4px 14px rgba(0,0,0,.2)}
.header-center.has-mk::before,.header-center.has-mk select{display:none!important}
.oz-mk{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}.oz-mk a{font:600 15px "Segoe UI",system-ui;color:var(--hdi,#222);text-decoration:none;padding:7px 12px;border-radius:9px;white-space:nowrap}.oz-mk a:hover{background:var(--pill,#eee)}.oz-mk a.on{background:var(--teal,#2f8f8a);color:#fff}
body.oz-sat .layers-wrap{top:64px!important}
body.oz-dark .bottom-bar{background:#1b2a23!important}body.oz-dark .bottom-bar .bb-name,body.oz-dark .bottom-bar .bb-group{color:#eef0ea!important}body.oz-dark .bottom-bar .bb-group{background:#2f4338!important}body.oz-dark .bottom-bar .bb-item:hover,body.oz-dark .bottom-bar .bb-item.active{background:#26392f!important}body.oz-dark .bb-arrow{background:#1b2a23!important;color:#eef0ea!important}
@media(max-width:1250px){.header{flex-wrap:wrap!important;height:auto!important}.header-center.has-mk{display:flex!important;order:3;width:100%;min-width:0;border-left:0!important;padding-left:0!important}.oz-mk a{font-size:14px;padding:6px 10px}}
.leaflet-control-attribution{cursor:pointer;border-radius:12px 0 0 0}.leaflet-control-attribution:not(.oz-open){font-size:0!important;padding:0 6px!important;opacity:.55}.leaflet-control-attribution:not(.oz-open) *{display:none!important}.leaflet-control-attribution:not(.oz-open)::before{content:"ⓘ";font:13px/18px system-ui}
@media(max-width:480px){.oz-mk{gap:2px}.oz-mk a{font-size:12px;padding:7px 5px}}
@media(max-width:800px){.oz-time{display:none}.oz-chips{max-width:calc(100% - 80px)}}`;
document.head.appendChild(css);document.body.classList.add('oz-sat');
// источники карты (их требует лицензия OpenStreetMap) свёрнуты в значок ⓘ, открываются по нажатию
if(map.attributionControl){map.attributionControl.setPrefix(false);const ac=map.attributionControl.getContainer();ac.title='Источники карты';ac.addEventListener('click',e=>{if(!e.target.closest('a'))ac.classList.toggle('oz-open')})}
// подложка: две темы (светлая «Камень и бирюза», тёмная «Ночной лес»)
map.eachLayer(l=>{if(l instanceof L.TileLayer)map.removeLayer(l)});
(async()=>{const ld=(t,u)=>new Promise(r=>{const e=document.createElement(t);if(t=='link'){e.rel='stylesheet';e.href=u}else e.src=u;e.onload=r;e.onerror=r;document.head.appendChild(e)});
 if(!window.maplibregl){await ld('link','https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl.css');await ld('script','https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl.js')}
 if(!L.maplibreGL)await ld('script','https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.1.3/leaflet-maplibre-gl.js');
 const fb=()=>L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
 if(!window.maplibregl||!L.maplibreGL||!window.OZ_RU){fb();return}
 const dk=()=>document.body.classList.contains('oz-dark');
 // 2D: зелёная карта-рельеф с русскими подписями (без спутника)
 map.createPane('ozru');map.getPane('ozru').style.zIndex=150;map.getPane('ozru').style.pointerEvents='none';
 let gll;try{gll=L.maplibreGL({pane:'ozru',interactive:false,attribution:'Рельеф: Mapzen/AWS',style:{version:8,glyphs:OZ_RU.glyphs,sources:{...OZ_RU.sources,rdem:OZ_RU.dem},layers:[...OZ_RU.relief(dk()),...OZ_RU.roads,...OZ_RU.lab(dk())]}}).addTo(map)}catch(e){fb();return}
 const gm=window.OZ_GM=gll.getMaplibreMap(),ap=()=>OZ_RU.applyRoads(gm);gm.on('load',ap);let was=dk();new MutationObserver(()=>{if(was!==dk()){was=dk();OZ_RU.restyle(gm,was)}}).observe(document.body,{attributes:true,attributeFilter:['class']});window.addEventListener('ozroads',()=>{if(gm.isStyleLoaded())ap();else gm.once('idle',ap)})})();
// кнопка «Дороги»
if(window.OZ_RU){const b=document.createElement('button');b.type='button';b.className='oz-roadbtn';const up=()=>{const on=OZ_RU.roadsOn();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?'🛣 Дороги: вкл':'🛣 Дороги: выкл';};b.onclick=()=>OZ_RU.setRoads(!OZ_RU.roadsOn());window.addEventListener('ozroads',up);up();map.getContainer().parentNode.appendChild(b)}
// рынки
const MK=[['Сочи','sochi',[43.56,39.8],11],['Красная Поляна','sochi',[43.68,40.23],12],['Туапсе','sochi',[44.16,38.97],11],['Алтай','altai',[51.9,85.6],8],['Шерегеш','altai',[52.945,87.94],12]];
const MU={sochi:'https://sochi-map.surge.sh/',altai:'https://altai-map.surge.sh/'};
const hc=document.querySelector('.header-center');
if(hc&&C.market){const nv=document.createElement('nav');nv.className='oz-mk';nv.setAttribute('aria-label','Рынки');MK.forEach(([n,r,c,z],i)=>{const a=document.createElement('a');a.textContent=n;a.href=MU[r]+'#m='+i;a.onclick=e=>{nv.querySelectorAll('a').forEach(x=>x.classList.toggle('on',x===a));if(r===C.market){e.preventDefault();map.flyTo(c,z,{duration:1.5})}};nv.appendChild(a)});hc.appendChild(nv);hc.classList.add('has-mk');
 const hm=/^#m=(\d)$/.exec(location.hash),mi=hm?+hm[1]:MK.findIndex(m=>m[1]===C.market);if(MK[mi])nv.children[mi].classList.add('on');
 if(hm&&MK[mi]&&MK[mi][1]===C.market)Promise.resolve(C.points()).then(()=>setTimeout(()=>map.setView(MK[mi][2],MK[mi][3]),900))}
const setTheme=t=>{document.body.classList.toggle('oz-dark',t==='dark');document.body.classList.toggle('oz-light',t!=='dark');try{localStorage.setItem('oz-theme',t)}catch(e){}};
setTheme((()=>{try{return localStorage.getItem('oz-theme')}catch(e){}})()||'light');
const hr=document.querySelector('.header-right');
if(hr){const tg=document.createElement('button');tg.className='oz-toggle';tg.type='button';tg.title='Светлая / тёмная тема';tg.innerHTML='<span>☀</span><i></i><span>☾</span>';tg.onclick=()=>setTheme(document.body.classList.contains('oz-dark')?'light':'dark');hr.appendChild(tg)}
// карточка при наведении на объект
(C.cards||[]).forEach(c=>{if(!c.m)return;c.m.bindPopup(`<div class="oz-card">${c.photo?`<img src="${c.photo}" alt="">`:''}<div><b>${c.n}</b>${c.price?`<small>${c.price}</small>`:''}<a href="#" class="oz-more">Подробнее →</a></div></div>`,{closeButton:false,offset:[0,-10],className:'oz-pop',autoPan:false});
 c.m.on('mouseover',()=>c.m.openPopup());c.m.on('popupopen',e=>{const a=e.popup.getElement().querySelector('.oz-more');if(a)a.onclick=ev=>{ev.preventDefault();c.open&&c.open()}})});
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
 pts.forEach(p=>{if(!p.lat)return;const mt=S.find(s=>s.match&&s.match(p));if(mt){mt.items.push(p);return}if(S.some(s=>s.match))return;let best=null,bd=1e9;S.forEach(s=>{const d=d2([p.lat,p.lon],s.c);if(d<bd){bd=d;best=s}});if(best&&bd<(best.r||0.6)**2)best.items.push(p)});
 const all=document.createElement('button');all.className='on';all.innerHTML=`Все<b>${pts.length}</b>`;all.onclick=()=>{map.flyToBounds(L.latLngBounds(pts.filter(p=>p.lat).map(p=>[p.lat,p.lon])).pad(.15),{duration:1.5});mark(all)};chips.appendChild(all);
 const mark=b=>chips.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
 S.filter(s=>s.items.length).forEach(s=>{
  const min=Math.min(...s.items.map(p=>money(p.price)).filter(Boolean));const pr=(!C.noPrice&&isFinite(min))?fmt(min):'';
  const go=()=>{C.onSector&&C.onSector(s.n);const b=L.latLngBounds(s.items.map(p=>[p.lat,p.lon]));map.flyToBounds(b.pad(.4),{maxZoom:s.z||13,duration:1.5})};
  L.marker(s.at||s.c,{zIndexOffset:9500,icon:L.divIcon({className:'',html:`<div class="oz-sec"><i></i><div>${s.n}${pr?'<small>'+pr+'</small>':''}</div></div>`,iconSize:null,iconAnchor:[10,14]})}).on('click',go).addTo(secL);
  const b=document.createElement('button');b.innerHTML=`<i></i>${s.n}<b>${s.items.length}</b>`;b.onclick=()=>{go();mark(b)};chips.appendChild(b)});
 const upd=()=>{const z=map.getZoom();z<=(C.secMaxZoom||10)?map.addLayer(secL):map.removeLayer(secL);z<=(C.flMaxZoom||9)?map.addLayer(fl):map.removeLayer(fl)};map.on('zoomend',upd);upd();
});
})();

// Зоны (сектора курорта)
(function(){const C=window.OZ_SAT||{},map=window.OZ_MAP;if(!map||!C.zones)return;
 const st=document.createElement('style');st.textContent='.oz-zone{background:none;border:0;color:#fff;font:700 13px "Segoe UI",system-ui;letter-spacing:.06em;text-shadow:0 1px 3px #000,0 0 6px #000;white-space:nowrap;text-align:center}';document.head.appendChild(st);
 const g=L.layerGroup();C.zones.forEach(z=>{const ll=z.poly.map(p=>[p[1],p[0]]);const pg=L.polygon(ll,{color:z.color,weight:2,fillColor:z.color,fillOpacity:.38});g.addLayer(pg);
  g.addLayer(L.marker(pg.getBounds().getCenter(),{interactive:false,icon:L.divIcon({className:'oz-zone',html:z.n.toUpperCase(),iconSize:[110,18],iconAnchor:[55,9]})}))});
 const upd=()=>{const on=map.getZoom()>=11;on?g.addTo(map):g.remove();if(window.__sherPg)__sherPg.setStyle({fillOpacity:on?0:.3,opacity:on?.0:1})};map.on('zoomend',upd);upd()})();
