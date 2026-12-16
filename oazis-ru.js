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
