/* Velos section rail: swipeable tabs  All | Food | Shop | Fashion | Kids | Stores | Services | Events
   Tap a tab, or swipe the page left/right, to move between Velos sections. Also holds the light/dark switch. */
(function(){
var IT=[['All','🏠','index.html','Home'],['Food','🍽️','foods.html','Velos Foods'],['Shop','🛍️','shop.html','Velos Global Shop'],['Fashion','👗','fashion.html','Velos Fashion'],['Kids','🧸','kids.html','Velos Little Stars'],['Stores','🏪','marketplace.html','Velos Marketplace'],['Services','🛠️','services.html','Velos Services'],['Events','🎉','events.html','Velos Events']];
var page=(location.pathname.split('/').pop()||'index.html').toLowerCase();if(page==='')page='index.html';
var cur=-1;IT.forEach(function(x,i){if(x[2]===page)cur=i});
if(cur<0)return;
var css='.vrail{position:sticky;top:0;z-index:900;display:flex;align-items:center;gap:6px;padding:8px 10px;background:rgba(8,13,31,.94);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid rgba(232,199,102,.18)}\
.vrail .vt{flex:1;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity}.vrail .vt::-webkit-scrollbar{display:none}\
.vrail a{flex:0 0 auto;scroll-snap-align:center;display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:99px;border:1px solid #33406f;color:#dfe5f7;text-decoration:none;font:600 13.5px system-ui,sans-serif;white-space:nowrap;background:rgba(255,255,255,.04);transition:background .15s,color .15s}\
.vrail a.on{background:#e8c766;color:#080d1f;border-color:#e8c766}\
.vrail button.vm{flex:0 0 auto;width:38px;height:38px;border-radius:50%;border:1px solid #33406f;background:rgba(255,255,255,.04);color:#e8c766;font-size:17px;cursor:pointer;padding:0;line-height:1}\
:root[data-mode=light] .vrail{background:rgba(255,255,255,.94);border-color:#e2dac7}\
:root[data-mode=light] .vrail a{color:#3a4468;border-color:#d8cfb8;background:#fff}\
:root[data-mode=light] .vrail a.on{background:#a67508;color:#fff;border-color:#a67508}\
:root[data-mode=light] .vrail button.vm{border-color:#d8cfb8;background:#fff;color:#a67508}\
body.vleave{opacity:0;transition:opacity .16s}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function build(){
  var d=document.createElement('nav');d.className='vrail';d.setAttribute('aria-label','Velos sections');
  d.innerHTML='<div class="vt">'+IT.map(function(x,i){return '<a href="'+x[2]+'"'+(i===cur?' class="on" aria-current="page"':'')+' title="'+x[3]+'">'+x[1]+' '+x[0]+'</a>'}).join('')+'</div><button class="vm" type="button" aria-label="Switch light or dark mode"></button>';
  var old=document.querySelector('.hm-chips');
  if(old&&page==='index.html'){old.style.display='none';}
  var h=document.querySelector('header');
  if(h&&h.parentNode===document.body)h.insertAdjacentElement('afterend',d);else document.body.insertBefore(d,document.body.firstChild);
  var b=d.querySelector('.vm');function ic(){b.textContent=(window.VelosMode&&VelosMode.get()==='light')?'🌙':'☀️'}ic();
  b.onclick=function(){if(window.VelosMode)VelosMode.toggle();ic()};document.addEventListener('velosmode',ic);
  var on=d.querySelector('a.on'),vt=d.querySelector('.vt');if(on&&vt)vt.scrollLeft=on.offsetLeft-vt.clientWidth/2+on.clientWidth/2;
}
function go(i){if(i<0||i>=IT.length)return;document.body.classList.add('vleave');setTimeout(function(){location.href=IT[i][2]},150)}
/* swipe between sections (touch only; ignores swipes on carousels, maps, inputs and open sheets) */
var sx,sy,st0,ok=false;
function xScroller(el){while(el&&el!==document.body){if(el.classList&&(el.classList.contains('leaflet-container')||el.classList.contains('vt')))return true;var cs=getComputedStyle(el);if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&el.scrollWidth>el.clientWidth+4)return true;if(/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))return true;el=el.parentElement}return false}
document.addEventListener('touchstart',function(e){if(e.touches.length!==1){ok=false;return}var t=e.touches[0];sx=t.clientX;sy=t.clientY;st0=Date.now();ok=!xScroller(e.target)&&!document.getElementById('sh')},{passive:true});
document.addEventListener('touchend',function(e){if(!ok)return;ok=false;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>=90&&Math.abs(dy)<45&&Math.abs(dx)>Math.abs(dy)*2.2&&Date.now()-st0<600){go(dx<0?cur+1:cur-1)}},{passive:true});
function prefetch(){[cur-1,cur+1].forEach(function(i){if(i>=0&&i<IT.length){var l=document.createElement('link');l.rel='prefetch';l.href=IT[i][2];document.head.appendChild(l)}})}
function init(){build();if('requestIdleCallback' in window)requestIdleCallback(prefetch);else setTimeout(prefetch,2500)}
if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
window.addEventListener('pageshow',function(e){if(e.persisted)document.body.classList.remove('vleave')});
})();
