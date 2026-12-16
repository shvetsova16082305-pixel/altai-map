/* Oazis Estate: 3D-вид с рельефом и вращением 360° (MapLibre GL + рельеф AWS Terrarium + спутник Esri). 16.12.2026 */
(function(){
const C=window.OZ_SAT, map2d=window.OZ_MAP; if(!C||!map2d)return;
const load=(t,src)=>new Promise((ok,er)=>{const e=document.createElement(t);if(t==='script'){e.src=src;e.onload=ok;e.onerror=er}else{e.rel='stylesheet';e.href=src;e.onload=ok}document.head.appendChild(e)});
const css=document.createElement('style');css.textContent=`
.oz3d-btn{position:absolute;right:16px;top:150px;z-index:820;background:var(--pn,#fff);color:var(--pni,#222);border:1px solid var(--ln,#ddd);border-radius:10px;padding:8px 14px;font:700 13px "Segoe UI",system-ui;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.2)}
.oz3d-btn:hover{background:var(--teal,#2f8f8a);color:#fff}
#oz3d{position:absolute;inset:0;z-index:1500;display:none;background:#1b2a23}
#oz3d.on{display:block}
body:has(#oz3d.on) .slide-panel,body:has(#oz3d.on) #sp{z-index:1600!important}
#oz3d .bar{position:absolute;right:16px;top:16px;z-index:5;display:flex;gap:8px}
#oz3d .bar button{background:rgba(250,247,241,.95);color:#23302b;border:0;border-radius:10px;padding:8px 14px;font:600 13px "Segoe UI",system-ui;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)}
#oz3d .bar button.on{background:#2f8f8a;color:#fff}
#oz3d .hint{position:absolute;left:16px;bottom:16px;z-index:5;background:rgba(20,32,27,.75);color:#fff;border-radius:10px;padding:6px 12px;font:12px "Segoe UI",system-ui}
.oz3d-pin{width:18px;height:18px;border-radius:50%;background:#e0614a;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.5);cursor:pointer}
.oz3d-lbl{transform:translateY(-24px);background:rgba(250,247,241,.95);color:#23302b;border-radius:8px;padding:2px 8px;font:600 12px 'Cormorant Garamond',Georgia,serif;white-space:nowrap;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.3)}
.oz3d-m:hover{z-index:9}.oz3d-reg{font:600 30px 'Cormorant Garamond',Georgia,serif;letter-spacing:.12em;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.85);pointer-events:none;white-space:nowrap}.oz3d-city{display:flex;align-items:center;gap:6px;font:600 15px 'Cormorant Garamond',Georgia,serif;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.9);pointer-events:none;white-space:nowrap}.oz3d-city i{width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 4px #000}
.maplibregl-popup-content{border-radius:10px;font:13px "Segoe UI",system-ui}`;
document.head.appendChild(css);
const wrap=map2d.getContainer().parentNode;
const btn=document.createElement('button');btn.className='oz3d-btn';btn.type='button';btn.textContent='🏔 3D · 360°';wrap.appendChild(btn);
const box=document.createElement('div');box.id='oz3d';box.innerHTML='<div class="bar"><button data-a="rot" class="on">⟳ Вращение</button><button data-a="m">🛰 Спутник</button><button data-a="n">Север ↑</button><button data-a="x">✕ Обычная карта</button></div><div class="hint">Правая кнопка мыши или Ctrl + перетаскивание — повернуть и наклонить · колесо — масштаб</div><div id="oz3dm" style="position:absolute;inset:0"></div>';wrap.appendChild(box);
const dark=()=>!!document.querySelector('.oz-dark');
const RP=()=>dark()?['interpolate',['linear'],['elevation'],-10,'#173a3f',0,'#1f2e24',500,'#283d2b',900,'#2e4a2f',1300,'#2d422f',1800,'#565e5b',2500,'#9aa0a0',3200,'#e6eaea']
 :['interpolate',['linear'],['elevation'],-10,'#9fcfd3',0,'#efe9d8',300,'#e6dec6',550,'#cfd4a9',800,'#93aa69',1200,'#5f7f46',1700,'#8c8c80',2300,'#cac8bf',3000,'#f8f8f6'];
let mode='relief';
const applyMode=()=>{if(!gl||!gl.getLayer('rl'))return;const r=mode==='relief';['rl','rhs','rwa','rwl','rbd'].forEach(id=>gl.setLayoutProperty(id,'visibility',r?'visible':'none'));['sat','hs','roads'].forEach(id=>gl.setLayoutProperty(id,'visibility',r?'none':'visible'));
 gl.setPaintProperty('rl','color-relief-color',RP());gl.setPaintProperty('rwa','fill-color',dark()?'#1d4a50':'#7fbfc4');gl.setPaintProperty('rwl','line-color',dark()?'#3fa3b3':'#3a9fb0');gl.setPaintProperty('rbd','line-color',dark()?'#b9c2b0':'#6f6a5a');gl.setPaintProperty('rhs','hillshade-shadow-color',dark()?'#05080a':'#5a5444');
 const b=box.querySelector('[data-a=m]');if(b)b.textContent=r?'🛰 Спутник':'🎨 Рельеф'};
new MutationObserver(applyMode).observe(document.documentElement,{attributes:true,subtree:false});new MutationObserver(applyMode).observe(document.body,{attributes:true});
let gl=null,rot=true,raf=null,last=0;
const spin=t=>{if(rot&&gl&&!gl.isMoving()){const dt=last?t-last:16;gl.setBearing((gl.getBearing()+dt*0.006)%360)}last=t;raf=requestAnimationFrame(spin)};
async function open3d(){
 box.classList.add('on');
 if(!window.maplibregl){await load('link','https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl.css');await load('script','https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl.js')}
 const c=C.c3d?{lat:C.c3d[0],lng:C.c3d[1]}:map2d.getCenter(),z=C.c3d?(C.z3d||10.5):Math.max(map2d.getZoom(),C.z3d||10.5);
 if(!gl){
  gl=new maplibregl.Map({container:'oz3dm',center:[c.lng,c.lat],zoom:z,pitch:55,bearing:-20,maxPitch:80,attributionControl:{compact:true},
   style:{version:8,glyphs:window.OZ_RU?OZ_RU.glyphs:undefined,sources:{
    sat:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:19,attribution:'Imagery © Esri, Maxar'},
    roads:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:19},
    ...(window.OZ_RU?OZ_RU.sources:{}),
    dem:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:14,attribution:'Terrain: Mapzen/AWS'},
    dem2:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:14}},
    layers:[{id:'sat',type:'raster',source:'sat',paint:{'raster-saturation':-0.05,'raster-contrast':0.12,'raster-brightness-max':1}},{id:'hs',type:'hillshade',source:'dem2',paint:{'hillshade-exaggeration':0.25,'hillshade-shadow-color':'#14211b','hillshade-highlight-color':'#ffffff','hillshade-illumination-anchor':'map'}},{id:'rl',type:'color-relief',source:'dem2',paint:{'color-relief-color':RP(),'color-relief-opacity':1}},{id:'rhs',type:'hillshade',source:'dem2',paint:{'hillshade-exaggeration':0.45,'hillshade-shadow-color':'#5a5444','hillshade-highlight-color':'#ffffff'}},{id:'rwa',type:'fill',source:'omt','source-layer':'water',paint:{'fill-color':'#7fbfc4'}},{id:'rwl',type:'line',source:'omt','source-layer':'waterway',filter:['in',['get','class'],['literal',['river','canal']]],paint:{'line-color':'#3a9fb0','line-width':['interpolate',['linear'],['zoom'],6,1,12,2.5]}},{id:'rbd',type:'line',source:'omt','source-layer':'boundary',filter:['<=',['get','admin_level'],4],paint:{'line-color':'#6f6a5a','line-width':1.2,'line-dasharray':[3,2],'line-opacity':.8}},{id:'roads',type:'raster',source:'roads',paint:{'raster-opacity':0.95}},...(window.OZ_RU?OZ_RU.layers:[])],
    terrain:{source:'dem',exaggeration:1.4},sky:{}}});
  if(C.zones){const fc={type:'FeatureCollection',features:C.zones.map(z=>({type:'Feature',properties:{c:z.color},geometry:{type:'Polygon',coordinates:[[...z.poly,z.poly[0]]]}}))};
   gl.on('load',()=>{gl.addSource('zones',{type:'geojson',data:fc});gl.addLayer({id:'zf',type:'fill',source:'zones',paint:{'fill-color':['get','c'],'fill-opacity':.4}});gl.addLayer({id:'zl',type:'line',source:'zones',paint:{'line-color':['get','c'],'line-width':2}})});
   C.zones.forEach(z=>{const n=z.poly.length,x=z.poly.reduce((a,p)=>a+p[0],0)/n,y=z.poly.reduce((a,p)=>a+p[1],0)/n;const el=document.createElement('div');el.className='oz3d-reg';el.style.fontSize='13px';el.textContent=z.n.toUpperCase();new maplibregl.Marker({element:el}).setLngLat([x,y]).addTo(gl)})}
  (C.labels3d||[]).forEach(l=>{const el=document.createElement('div');el.className=l.big?'oz3d-reg':'oz3d-city';el.innerHTML=l.big?l.n:'<i></i>'+l.n;new maplibregl.Marker({element:el,anchor:l.big?'center':'left'}).setLngLat([l.c[1],l.c[0]]).addTo(gl)});
  gl.on('load',applyMode);gl.on('error',e=>console.error('3D',e.error&&e.error.message));
  gl.addControl(new maplibregl.NavigationControl({visualizePitch:true}),'bottom-right');
  ['mousedown','touchstart','wheel'].forEach(ev=>gl.getCanvas().addEventListener(ev,()=>{rot=false;box.querySelector('[data-a=rot]').classList.remove('on')}));
  const pts=await Promise.resolve(C.points());
  pts.filter(p=>p.lat).forEach(p=>{const el=document.createElement('div');el.innerHTML=`<div class="oz3d-pin"></div>`+(p.n?`<div class="oz3d-lbl">${p.n}</div>`:'');el.className='oz3d-m';el.style.cssText='display:flex;flex-direction:column;align-items:center';
   const pop=new maplibregl.Popup({offset:14,closeButton:false}).setHTML(`<b>${p.n||''}</b>${p.price?'<br>'+p.price:''}<br><a href="#" class="oz3d-open" style="color:#e0614a;font-weight:600">Карточка проекта →</a>`);
   pop.on('open',()=>{const a=pop.getElement().querySelector('.oz3d-open');if(a)a.onclick=ev=>{ev.preventDefault();close3d();C.openCard&&C.openCard(p.sid)}});
   new maplibregl.Marker({element:el,anchor:'center'}).setLngLat([p.lon,p.lat]).addTo(gl);
   el.addEventListener('click',ev=>{ev.stopPropagation();pop.setLngLat([p.lon,p.lat]).addTo(gl);rot=false;box.querySelector('[data-a=rot]').classList.remove('on');gl.flyTo({center:[p.lon,p.lat],zoom:14.5,pitch:60,duration:2500,essential:true})})});
 }else{gl.jumpTo({center:[c.lng,c.lat],zoom:z});gl.resize()}
 rot=true;box.querySelector('[data-a=rot]').classList.add('on');if(!raf)raf=requestAnimationFrame(spin);
}
function close3d(){box.classList.remove('on');cancelAnimationFrame(raf);raf=null;last=0}
btn.onclick=open3d;
// клик в нижнем списке / по 2D: 3D летит к объекту, карточка поверх 3D
map2d.on('moveend',()=>{if(!gl||!box.classList.contains('on'))return;const c=map2d.getCenter();rot=false;box.querySelector('[data-a=rot]').classList.remove('on');gl.flyTo({center:[c.lng,c.lat],zoom:Math.max(14,map2d.getZoom()+1),pitch:60,duration:2500,essential:true})});
box.querySelector('.bar').onclick=e=>{const a=e.target.dataset.a;if(!a)return;
 if(a==='x')close3d();
 if(a==='m'){mode=mode==='relief'?'sat':'relief';applyMode()}
 if(a==='rot'){rot=!rot;e.target.classList.toggle('on',rot)}
 if(a==='n'){rot=false;box.querySelector('[data-a=rot]').classList.remove('on');gl&&gl.easeTo({bearing:0,duration:800})}};
})();
