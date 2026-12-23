// Русские подписи (OSM / OpenFreeMap) поверх спутника: общие слои для 2D и 3D
(function(){
const N=['coalesce',['get','name:ru'],['get','name']], F=['Noto Sans Regular'], FB=['Noto Sans Bold'];
const halo={'text-color':'#fff','text-halo-color':'rgba(10,20,16,.85)','text-halo-width':1.6};
window.OZ_RU={
 sources:{omt:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
 glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 layers:[
  {id:'ru-water',type:'symbol',source:'omt','source-layer':'water_name',layout:{'text-field':N,'text-font':F,'text-size':12},paint:{'text-color':'#cfeaff','text-halo-color':'rgba(0,30,60,.8)','text-halo-width':1.4}},
  {id:'ru-road',type:'symbol',source:'omt','source-layer':'transportation_name',minzoom:12,layout:{'symbol-placement':'line','text-field':N,'text-font':F,'text-size':11},paint:halo},
  {id:'ru-peak',type:'symbol',source:'omt','source-layer':'mountain_peak',minzoom:10,filter:['<=',['get','rank'],3],layout:{'text-field':['concat','▲ ',N],'text-font':F,'text-size':11},paint:{'text-color':'#f3ead8','text-halo-color':'rgba(30,20,10,.85)','text-halo-width':1.4}},
  {id:'ru-small',type:'symbol',source:'omt','source-layer':'place',minzoom:10,filter:['in',['get','class'],['literal',['village','hamlet','suburb','neighbourhood','isolated_dwelling']]],layout:{'text-field':N,'text-font':F,'text-size':11},paint:halo},
  {id:'ru-town',type:'symbol',source:'omt','source-layer':'place',filter:['==',['get','class'],'town'],layout:{'text-field':N,'text-font':F,'text-size':13},paint:halo},
  {id:'ru-city',type:'symbol',source:'omt','source-layer':'place',filter:['==',['get','class'],'city'],layout:{'text-field':N,'text-font':FB,'text-size':15},paint:halo},
  {id:'ru-state',type:'symbol',source:'omt','source-layer':'place',maxzoom:8,filter:['==',['get','class'],'state'],layout:{'text-field':N,'text-font':FB,'text-size':13,'text-transform':'uppercase','text-letter-spacing':.1},paint:{'text-color':'#fff','text-halo-color':'rgba(10,20,16,.7)','text-halo-width':1.2}}
 ]};
})();
// Графический рельеф «как на эскизе»: светлая «Камень и бирюза» / тёмная «Ночной лес»
(function(){
const R=window.OZ_RU;
R.esri={eshs:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:16,attribution:'Relief © Esri'},esat:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:18}};
R.dem={type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:15,attribution:'Рельеф: Mapzen/AWS'};
R.relief=d=>[
 {id:'r-bg',type:'background',paint:{'background-color':d?'#1f2e24':'#efe9d8'}},
 {id:'r-sat',type:'raster',source:'esat',paint:{'raster-opacity':1,'raster-saturation':d?-.15:.05,'raster-contrast':d?.15:.12,'raster-brightness-min':d?0:.12,'raster-brightness-max':d?.72:1}},
 {id:'r-cr',type:'color-relief',source:'rdem',paint:{'color-relief-opacity':d?.3:.38,'color-relief-color':d
  ?['interpolate',['linear'],['elevation'],-10,'#173a3f',0,'#203026',400,'#26392a',900,'#2c452d',1400,'#34473a',1900,'#5d6563',2500,'#a3a9a9',3200,'#eef1f1']
  :['interpolate',['linear'],['elevation'],-10,'#a7d3d6',0,'#f0ead9',250,'#e9e1c9',500,'#dcdab4',800,'#a9b67e',1200,'#7d935e',1650,'#a4a196',2200,'#d6d4cc',2800,'#fbfbf9']}},
 {id:'r-wood',type:'fill',source:'omt','source-layer':'landcover',filter:['==',['get','class'],'wood'],paint:{'fill-pattern':'oz-tree','fill-opacity':0}},
 {id:'r-hs',type:'hillshade',source:'rdem',paint:{'hillshade-method':'multidirectional','hillshade-exaggeration':d?.3:.22,'hillshade-shadow-color':d?'#04070a':'#4d4636','hillshade-highlight-color':d?'#cfd8cf':'#ffffff','hillshade-accent-color':d?'#0b1410':'#6b624c'}},
 {id:'r-wa',type:'fill',source:'omt','source-layer':'water',paint:{'fill-color':d?'#1d4a50':'#8cc8cc'}},
 {id:'r-wl',type:'line',source:'omt','source-layer':'waterway',filter:['in',['get','class'],['literal',['river','canal']]],paint:{'line-color':d?'#46b0c0':'#3c9fb2','line-width':['interpolate',['linear'],['zoom'],5,.8,9,1.6,13,3]}},
 {id:'r-bd',type:'line',source:'omt','source-layer':'boundary',filter:['all',['<=',['get','admin_level'],6],['==',['get','maritime'],0]],paint:{'line-color':d?'#aab5a4':'#7d7663','line-width':['match',['get','admin_level'],4,1.4,.7],'line-dasharray':[3,2],'line-opacity':.75}}];
R.addTrees=(m,d)=>{const c=document.createElement('canvas');c.width=c.height=20;const x=c.getContext('2d');
 const tr=(a,b,s)=>{x.fillStyle=d?'#14261a':'#3f6a3c';x.beginPath();x.moveTo(a,b-s);x.lineTo(a-s*.55,b+s*.6);x.lineTo(a+s*.55,b+s*.6);x.fill();x.fillStyle=d?'#1d3424':'#5b8a4f';x.beginPath();x.moveTo(a,b-s);x.lineTo(a-s*.2,b+s*.6);x.lineTo(a+s*.45,b+s*.6);x.fill()};
 tr(5,7,4.5);tr(15,15,5);tr(14,4,3);
 const im=x.getImageData(0,0,20,20);if(m.hasImage('oz-tree'))m.updateImage('oz-tree',im);else m.addImage('oz-tree',im,{pixelRatio:1.4})};
R.restyle=(m,d)=>{if(!m||!m.getLayer('r-cr'))return;R.addTrees(m,d);R.relief(d).forEach(l=>Object.entries(l.paint).forEach(([k,v])=>{try{m.setPaintProperty(l.id,k,v)}catch(e){}}))};
R.mode=()=>{try{return localStorage.getItem('oz-mode')||'relief'}catch(e){return 'relief'}};
R.setMode=v=>{try{localStorage.setItem('oz-mode',v)}catch(e){};document.body.classList.toggle('oz-relief',v==='relief');window.dispatchEvent(new Event('ozmode'))};
})();

// Основные дороги: выделенные линии, общий выключатель для 2D и 3D
(function(){const R=window.OZ_RU,cl=['motorway','trunk','primary'],w=k=>['interpolate',['linear'],['zoom'],6,1.2*k,9,2.4*k,12,4.5*k,16,10*k],f=['in',['get','class'],['literal',cl]];
const L0={type:'line',source:'omt','source-layer':'transportation',filter:f,layout:{'line-cap':'round','line-join':'round'}};
R.roads=[{...L0,id:'oz-road-case',paint:{'line-color':'#5a2d00','line-width':w(1.6),'line-opacity':.75}},{...L0,id:'oz-road',paint:{'line-color':['match',['get','class'],['motorway','trunk'],'#ffb000','#ffe066'],'line-width':w(1)}}];
R.roadsOn=()=>{try{return localStorage.getItem('oz-roads')!=='0'}catch(e){return true}};
R.setRoads=v=>{try{localStorage.setItem('oz-roads',v?'1':'0')}catch(e){};window.dispatchEvent(new Event('ozroads'))};
R.applyRoads=m=>{const v=R.roadsOn()?'visible':'none';['oz-road-case','oz-road','ru-road'].forEach(i=>m.getLayer(i)&&m.setLayoutProperty(i,'visibility',v))}})();
