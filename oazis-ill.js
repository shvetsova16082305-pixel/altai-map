/* Иллюстрированная обзорная карта (как на эскизе) с объектами. 16.12.2026 */
(function(){
const C=window.OZ_SAT,map=window.OZ_MAP,I=C&&C.ill;if(!I||!map)return;
const css=document.createElement('style');css.textContent=`
#ozill{position:absolute;inset:0;z-index:1400;overflow:hidden;background:#e9e3d2}
.oz-dark #ozill{background:#1d2b22}
#ozill.off{display:none}
#ozill .st{position:absolute;left:50%;top:50%;transform-origin:0 0}
#ozill img{display:block;width:100%;height:100%;user-select:none;pointer-events:none}
#ozill .pin{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#e0614a;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.45);cursor:pointer}
#ozill .pin b{position:absolute;left:50%;top:-25px;transform:translateX(-50%);background:#fff;color:#e0614a;border-radius:9px;padding:0 6px;font:700 11px "Segoe UI",system-ui;box-shadow:0 1px 5px rgba(0,0,0,.3)}
#ozill .tip{position:absolute;z-index:3;transform:translate(-50%,calc(-100% - 18px));background:rgba(250,247,241,.97);color:#23302b;border-radius:14px;padding:8px;box-shadow:0 8px 24px rgba(0,0,0,.3);display:flex;gap:10px;align-items:center;min-width:230px;max-width:300px}
.oz-dark #ozill .tip{background:rgba(24,38,30,.96);color:#eef2ea;border:1px solid rgba(255,255,255,.25)}
#ozill .tip img{width:84px;height:62px;object-fit:cover;border-radius:9px;pointer-events:auto}
#ozill .tip .n{font:600 16px 'Cormorant Garamond',Georgia,serif;line-height:1.15}
#ozill .tip a{color:#e0614a;font:600 13px "Segoe UI",system-ui;text-decoration:underline;cursor:pointer;display:block;margin-top:4px}
#ozill .tip:after{content:'';position:absolute;left:50%;bottom:-8px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:inherit}
#ozill .tip .lst{max-height:150px;overflow:auto;font:13px "Segoe UI",system-ui}
#ozill .tip .lst a{text-decoration:none;margin:3px 0}
.oz-illbtn{position:absolute;z-index:1450;right:16px;top:16px;background:rgba(250,247,241,.95);color:#23302b;border:1px solid #d9d2c2;border-radius:10px;padding:8px 14px;font:600 13px "Segoe UI",system-ui;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.2)}
.oz-illopen{top:242px}
body:has(#ozill:not(.off)) .oz3d-btn{z-index:1460!important;top:64px!important}
#ozill{cursor:grab}#ozill.drag{cursor:grabbing}`;
document.head.appendChild(css);
const wrap=map.getContainer().parentNode;
const box=document.createElement('div');box.id='ozill';box.innerHTML='<div class="st"><img alt=""></div>';wrap.appendChild(box);
const st=box.querySelector('.st'),img=st.querySelector('img');
const b1=document.createElement('button');b1.className='oz-illbtn';b1.textContent='🗺 Подробная карта';box.appendChild(b1);
const b2=document.createElement('button');b2.className='oz-illbtn oz-illopen';b2.textContent='🎨 Обзор';wrap.appendChild(b2);
const dark=()=>document.body.classList.contains('oz-dark');
const setImg=()=>{img.src=dark()?I.dark:I.light};setImg();new MutationObserver(setImg).observe(document.body,{attributes:true,attributeFilter:['class']});
// проекция: аффинная + поправка по опорным городам
const R=I.ref,ax=I.ax,ay=I.ay;
const aff=(la,lo)=>[ax[0]*lo+ax[1]*la+ax[2],ay[0]*lo+ay[1]*la+ay[2]];
const res=R.map(r=>{const a=aff(r[0],r[1]);return[r[2]-a[0],r[3]-a[1]]});
const proj=(la,lo)=>{const a=aff(la,lo);let w=0,dx=0,dy=0;R.forEach((r,i)=>{const d=Math.hypot(r[0]-la,r[1]-lo)+.05,k=1/(d*d);w+=k;dx+=k*res[i][0];dy+=k*res[i][1]});return[a[0]+dx/w,a[1]+dy/w]};
let sc=1,uz=1,px=0,py=0;const fit=()=>{const W=box.clientWidth,H=box.clientHeight;const s0=Math.max(W/I.w,H/I.h);sc=s0*uz;const mx=Math.max(0,(I.w*sc-W)/2),my=Math.max(0,(I.h*sc-H)/2);px=Math.max(-mx,Math.min(mx,px));py=Math.max(-my,Math.min(my,py));st.style.left=`calc(50% + ${px}px)`;st.style.top=`calc(50% + ${py}px)`;st.style.width=I.w+'px';st.style.height=I.h+'px';st.style.transform=`scale(${sc}) translate(${-I.w/2}px,${-I.h/2}px)`;
 st.querySelectorAll('.pin').forEach(p=>{p.style.transform=`scale(${1/sc})`});};
window.addEventListener('resize',fit);
box.addEventListener('wheel',e=>{e.preventDefault();uz=Math.max(1,Math.min(3,uz*(e.deltaY<0?1.15:1/1.15)));fit()},{passive:false});
let dr=null;box.addEventListener('pointerdown',e=>{if(e.target.closest('.pin,.tip,button'))return;dr=[e.clientX-px,e.clientY-py];box.classList.add('drag')});
window.addEventListener('pointermove',e=>{if(!dr)return;px=e.clientX-dr[0];py=e.clientY-dr[1];fit()});window.addEventListener('pointerup',()=>{dr=null;box.classList.remove('drag')});
const hide=()=>{box.classList.add('off');tip.remove()},show=()=>{box.classList.remove('off');fit()};
b1.onclick=hide;b2.onclick=show;
const tip=document.createElement('div');tip.className='tip';
const go=sid=>{hide();C.openCard&&C.openCard(sid)};
box.addEventListener('click',e=>{if(!e.target.closest('.pin,.tip'))tip.remove()});
Promise.resolve(C.points()).then(pts=>{
 const all=pts.filter(p=>p.lat).map(p=>{const xy=proj(p.lat,p.lon);const c=(C.cards||[]).find(k=>k.n===p.n);return{...p,x:xy[0],y:xy[1],photo:c&&c.photo}}).filter(p=>p.x>-20&&p.x<I.w+20&&p.y>-20&&p.y<I.h+20);
 const groups=[];all.forEach(p=>{const g=groups.find(g=>Math.hypot(g.x-p.x,g.y-p.y)<22);if(g){g.items.push(p)}else groups.push({x:p.x,y:p.y,items:[p]})});
 groups.forEach(g=>{const el=document.createElement('div');el.className='pin';el.style.left=g.x+'px';el.style.top=g.y+'px';if(g.items.length>1)el.innerHTML='<b>'+g.items.length+'</b>';st.appendChild(el);
  el.onclick=e=>{e.stopPropagation();const one=g.items.length===1,p=g.items[0];
   tip.innerHTML=one?`${p.photo?`<img src="${p.photo}">`:''}<div><div class="n">${p.n}</div><a>Подробнее →</a></div>`:`<div style="width:100%"><div class="n">${g.items.length} объектов рядом</div><div class="lst">${g.items.map(q=>`<a data-s="${q.sid}">• ${q.n}</a>`).join('')}</div></div>`;
   tip.style.left=g.x+'px';tip.style.top=g.y+'px';tip.style.transform=`translate(-50%,calc(-100% - ${14}px)) scale(${1/sc})`;tip.style.transformOrigin='50% 100%';st.appendChild(tip);
   tip.querySelectorAll('a').forEach(a=>a.onclick=ev=>{ev.stopPropagation();go(a.dataset.s||p.sid)})}});
 fit()});
fit();
})();
