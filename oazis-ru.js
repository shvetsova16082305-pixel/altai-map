// Русские подписи (OSM / OpenFreeMap) поверх спутника: общие слои для 2D и 3D
(function(){
const N=['coalesce',['get','name:ru'],['get','name']], F=['Noto Sans Regular'], FB=['Noto Sans Bold'];
const lab=d=>{const halo=d?{'text-color':'#fff','text-halo-color':'rgba(10,24,16,.9)','text-halo-width':1.6}:{'text-color':'#1f3a29','text-halo-color':'rgba(255,255,255,.92)','text-halo-width':1.7},wt=d?{'text-color':'#bfe6f5','text-halo-color':'rgba(0,30,40,.85)','text-halo-width':1.4}:{'text-color':'#1f6f8f','text-halo-color':'rgba(255,255,255,.85)','text-halo-width':1.4},pk=d?{'text-color':'#e9e2cf','text-halo-color':'rgba(10,20,10,.85)','text-halo-width':1.4}:{'text-color':'#5b5138','text-halo-color':'rgba(255,255,255,.85)','text-halo-width':1.4};return [
  {id:'ru-river',type:'symbol',source:'omt','source-layer':'waterway',minzoom:7,filter:['==',['get','class'],'river'],layout:{'symbol-placement':'line','symbol-spacing':450,'text-field':N,'text-font':F,'text-size':12},paint:wt},
  {id:'ru-water',type:'symbol',source:'omt','source-layer':'water_name',layout:{'text-field':N,'text-font':F,'text-size':12},paint:wt},
  {id:'ru-road',type:'symbol',source:'omt','source-layer':'transportation_name',minzoom:12,filter:['!=',['get','class'],'ferry'],layout:{'symbol-placement':'line','text-field':N,'text-font':F,'text-size':11},paint:halo},
  {id:'ru-peak',type:'symbol',source:'omt','source-layer':'mountain_peak',minzoom:10,filter:['<=',['get','rank'],3],layout:{'text-field':['concat','▲ ',N],'text-font':F,'text-size':11},paint:pk},
  {id:'ru-small',type:'symbol',source:'omt','source-layer':'place',minzoom:10,filter:['in',['get','class'],['literal',['village','hamlet','suburb','neighbourhood','isolated_dwelling']]],layout:{'text-field':N,'text-font':F,'text-size':11},paint:halo},
  {id:'ru-town',type:'symbol',source:'omt','source-layer':'place',filter:['==',['get','class'],'town'],layout:{'text-field':N,'text-font':F,'text-size':13},paint:halo},
  {id:'ru-city',type:'symbol',source:'omt','source-layer':'place',filter:['==',['get','class'],'city'],layout:{'text-field':N,'text-font':FB,'text-size':15},paint:halo},
  {id:'ru-state',type:'symbol',source:'omt','source-layer':'place',maxzoom:8,filter:['==',['get','class'],'state'],layout:{'text-field':N,'text-font':FB,'text-size':13,'text-transform':'uppercase','text-letter-spacing':.1},paint:halo}
 ]};
window.OZ_RU={lab,
 sources:{omt:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
 glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 layers:lab(false)};
})();
// Графический рельеф «как на эскизе»: светлая «Камень и бирюза» / тёмная «Ночной лес»
(function(){
const R=window.OZ_RU;
R.esri={eshs:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:16,attribution:'Relief © Esri'},esat:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:18}};
R.dem={type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:15,attribution:'Рельеф: Mapzen/AWS'};
R.relief=d=>{const w=k=>['interpolate',['linear'],['zoom'],8,.4*k,11,1.2*k,14,4*k,17,12*k],lc=(id,c,col,o)=>({id,type:'fill',source:'omt','source-layer':'landcover',filter:['==',['get','class'],c],paint:{'fill-color':col,'fill-opacity':o}});return [
 {id:'r-bg',type:'background',paint:{'background-color':d?'#1c3325':'#b4d092'}},
 {id:'r-cr',type:'color-relief',source:'rdem',paint:{'color-relief-opacity':1,'color-relief-color':d
  ?['interpolate',['linear'],['elevation'],-10,'#17424a',0,'#1f3a29',400,'#23452f',900,'#2a5236',1400,'#336041',1900,'#4d6f58',2500,'#8fa396',3200,'#e4ebe6']
  :['interpolate',['linear'],['elevation'],-10,'#7cc0d4',0,'#bdd79b',200,'#a6ca83',500,'#8ab86d',900,'#6ba35b',1400,'#528c4c',1900,'#6d9566',2400,'#9db597',3000,'#dfe8db']}},
 lc('r-farm','farmland',d?'#2b4a2f':'#c6d58f',d?.35:.4),lc('r-grass','grass',d?'#2f5a38':'#9cc877',.35),lc('r-wood','wood',d?'#173a25':'#3d8646',d?.45:.28),
 {id:'r-res',type:'fill',source:'omt','source-layer':'landuse',filter:['==',['get','class'],'residential'],paint:{'fill-color':d?'#3a4a40':'#dcdcc0','fill-opacity':d?.5:.6}},
 {id:'r-hs',type:'hillshade',source:'rdem',paint:{'hillshade-method':'multidirectional','hillshade-exaggeration':d?.35:.26,'hillshade-shadow-color':d?'#04100a':'#1f4a2c','hillshade-highlight-color':d?'#bcd6c2':'#d6e8bd','hillshade-accent-color':d?'#0b1f14':'#4f7f55'}},
 {id:'r-wa',type:'fill',source:'omt','source-layer':'water',paint:{'fill-color':d?'#1b505c':'#62b3cd'}},
 {id:'r-wl',type:'line',source:'omt','source-layer':'waterway',filter:['in',['get','class'],['literal',['river','canal']]],paint:{'line-color':d?'#3f9db0':'#3d9fc0','line-width':['interpolate',['linear'],['zoom'],5,.8,9,1.6,13,3]}},
 {id:'r-rd',type:'line',source:'omt','source-layer':'transportation',minzoom:8,filter:['in',['get','class'],['literal',['motorway','trunk','primary','secondary','tertiary','minor','service']]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':d?'#6f8577':'#ffffff','line-width':['interpolate',['linear'],['zoom'],8,.5,11,1.2,14,3.2,17,9],'line-opacity':.9}},
 {id:'r-bl',type:'fill',source:'omt','source-layer':'building',minzoom:14,paint:{'fill-color':d?'#52655a':'#d9cfbb','fill-outline-color':d?'#6d8175':'#b9ad95'}},
 {id:'r-bd',type:'line',source:'omt','source-layer':'boundary',filter:['all',['<=',['get','admin_level'],6],['==',['get','maritime'],0]],paint:{'line-color':d?'#9fb8a6':'#5f8a5c','line-width':['match',['get','admin_level'],4,1.4,.7],'line-dasharray':[3,2],'line-opacity':.75}}]};
R.addTrees=(m,d)=>{const c=document.createElement('canvas');c.width=c.height=20;const x=c.getContext('2d');
 const tr=(a,b,s)=>{x.fillStyle=d?'#14261a':'#3f6a3c';x.beginPath();x.moveTo(a,b-s);x.lineTo(a-s*.55,b+s*.6);x.lineTo(a+s*.55,b+s*.6);x.fill();x.fillStyle=d?'#1d3424':'#5b8a4f';x.beginPath();x.moveTo(a,b-s);x.lineTo(a-s*.2,b+s*.6);x.lineTo(a+s*.45,b+s*.6);x.fill()};
 tr(5,7,4.5);tr(15,15,5);tr(14,4,3);
 const im=x.getImageData(0,0,20,20);if(m.hasImage('oz-tree'))m.updateImage('oz-tree',im);else m.addImage('oz-tree',im,{pixelRatio:1.4})};
R.restyle=(m,d)=>{if(!m||!m.getLayer('r-cr'))return;[...R.relief(d),...R.lab(d)].forEach(l=>Object.entries(l.paint).forEach(([k,v])=>{try{m.setPaintProperty(l.id,k,v)}catch(e){}}))};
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
