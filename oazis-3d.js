/* Oazis Estate: 3D-вид с рельефом и вращением 360° (MapLibre GL + рельеф AWS Terrarium + спутник Esri). 16.12.2026 */
(function(){
const C=window.OZ_SAT, map2d=window.OZ_MAP; if(!C||!map2d)return;
const load=(t,src)=>new Promise((ok,er)=>{const e=document.createElement(t);if(t==='script'){e.src=src;e.onload=ok;e.onerror=er}else{e.rel='stylesheet';e.href=src;e.onload=ok}document.head.appendChild(e)});
const css=document.createElement('style');css.textContent=`
.oz3d-btn{position:absolute;right:16px;top:150px;z-index:820;background:var(--pn,#fff);color:var(--pni,#222);border:1px solid var(--ln,#ddd);border-radius:10px;padding:8px 14px;font:700 13px "Segoe UI",system-ui;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.2)}
.oz3d-btn:hover{background:var(--teal,#2f8f8a);color:#fff}
#oz3d{position:absolute;inset:0;z-index:1500;display:none;background:#1b2a23}
#oz3d.on{display:block}
#oz3d .bar{position:absolute;right:16px;top:16px;z-index:5;display:flex;gap:8px}
#oz3d .bar button{background:rgba(250,247,241,.95);color:#23302b;border:0;border-radius:10px;padding:8px 14px;font:600 13px "Segoe UI",system-ui;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)}
#oz3d .bar button.on{background:#2f8f8a;color:#fff}
#oz3d .hint{position:absolute;left:16px;bottom:16px;z-index:5;background:rgba(20,32,27,.75);color:#fff;border-radius:10px;padding:6px 12px;font:12px "Segoe UI",system-ui}
.oz3d-pin{width:18px;height:18px;border-radius:50%;background:#e0614a;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.5);cursor:pointer}
.oz3d-lbl{display:none;transform:translateY(-26px);background:rgba(250,247,241,.95);color:#23302b;border-radius:8px;padding:2px 8px;font:600 13px 'Cormorant Garamond',Georgia,serif;white-space:nowrap;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.3)}
.oz3d-m:hover .oz3d-lbl{display:block}
.maplibregl-popup-content{border-radius:10px;font:13px "Segoe UI",system-ui}`;
document.head.appendChild(css);
const wrap=map2d.getContainer().parentNode;
const btn=document.createElement('button');btn.className='oz3d-btn';btn.type='button';btn.textContent='🏔 3D · 360°';wrap.appendChild(btn);
const box=document.createElement('div');box.id='oz3d';box.innerHTML='<div class="bar"><button data-a="rot" class="on">⟳ Вращение</button><button data-a="n">Север ↑</button><button data-a="x">✕ Обычная карта</button></div><div class="hint">Правая кнопка мыши или Ctrl + перетаскивание — повернуть и наклонить · колесо — масштаб</div><div id="oz3dm" style="position:absolute;inset:0"></div>';wrap.appendChild(box);
let gl=null,rot=true,raf=null,last=0;
const spin=t=>{if(rot&&gl&&!gl.isMoving()){const dt=last?t-last:16;gl.setBearing((gl.getBearing()+dt*0.006)%360)}last=t;raf=requestAnimationFrame(spin)};
async function open3d(){
 box.classList.add('on');
 if(!window.maplibregl){await load('link','https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css');await load('script','https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js')}
 const c=map2d.getCenter(),z=Math.max(map2d.getZoom(),C.z3d||9.5);
 if(!gl){
  gl=new maplibregl.Map({container:'oz3dm',center:[c.lng,c.lat],zoom:z,pitch:65,bearing:-20,maxPitch:80,attributionControl:{compact:true},
   style:{version:8,sources:{
    sat:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:18,attribution:'Imagery © Esri, Maxar'},
    dem:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:14,attribution:'Terrain: Mapzen/AWS'}},
    layers:[{id:'sat',type:'raster',source:'sat',paint:{'raster-saturation':-0.1,'raster-brightness-max':0.95}},{id:'hs',type:'hillshade',source:'dem',paint:{'hillshade-exaggeration':0.35,'hillshade-shadow-color':'#1b2a23'}}],
    terrain:{source:'dem',exaggeration:1.6},sky:{}}});
  gl.addControl(new maplibregl.NavigationControl({visualizePitch:true}),'bottom-right');
  ['mousedown','touchstart','wheel'].forEach(ev=>gl.getCanvas().addEventListener(ev,()=>{rot=false;box.querySelector('[data-a=rot]').classList.remove('on')}));
  const pts=await Promise.resolve(C.points());
  pts.filter(p=>p.lat).forEach(p=>{const el=document.createElement('div');el.innerHTML=`<div class="oz3d-pin"></div>`+(p.n?`<div class="oz3d-lbl">${p.n}</div>`:'');el.className='oz3d-m';el.style.cssText='display:flex;flex-direction:column;align-items:center';
   const pop=new maplibregl.Popup({offset:14,closeButton:false}).setHTML(`<b>${p.n||''}</b>${p.price?'<br>'+p.price:''}`);
   new maplibregl.Marker({element:el,anchor:'center'}).setLngLat([p.lon,p.lat]).setPopup(pop).addTo(gl)});
 }else{gl.jumpTo({center:[c.lng,c.lat],zoom:z});gl.resize()}
 rot=true;box.querySelector('[data-a=rot]').classList.add('on');if(!raf)raf=requestAnimationFrame(spin);
}
btn.onclick=open3d;
box.querySelector('.bar').onclick=e=>{const a=e.target.dataset.a;if(!a)return;
 if(a==='x'){box.classList.remove('on');cancelAnimationFrame(raf);raf=null;last=0}
 if(a==='rot'){rot=!rot;e.target.classList.toggle('on',rot)}
 if(a==='n'){rot=false;box.querySelector('[data-a=rot]').classList.remove('on');gl&&gl.easeTo({bearing:0,duration:800})}};
})();
