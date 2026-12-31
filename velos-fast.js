/* Velos speed layer: remembers public catalogue data for a short time, warms other tabs, connects early, lazy-loads images. */
(function(){
if(window.__vfast)return;window.__vfast=1;
var F=window.fetch.bind(window),FRESH=60e3,STALE=10*60e3,P='vf:';
var GETOK=/\/rest\/v1\/(categories|products|food_categories|food_items|food_vendors|food_promos|settings)\?/;
var RPCOK=/\/rest\/v1\/rpc\/(food_menu_v2|food_menu|food_vendor_profiles|food_item_units|food_item_meals|public_partners|velos_hours_public|public_product_search)$/;
function hasAuth(h){if(!h)return false;try{if(typeof h.get==='function')return !!h.get('authorization');for(var k in h)if(String(k).toLowerCase()==='authorization')return true}catch(e){}return false}
function rd(k){try{var s=localStorage.getItem(P+k);return s?JSON.parse(s):null}catch(e){return null}}
function wr(k,b){var o=JSON.stringify({t:Date.now(),b:b});try{localStorage.setItem(P+k,o)}catch(e){try{for(var i=localStorage.length-1;i>=0;i--){var n=localStorage.key(i);if(n&&n.indexOf(P)===0)localStorage.removeItem(n)}localStorage.setItem(P+k,o)}catch(e2){}}}
function mk(b){return new Response(b,{status:200,headers:{'Content-Type':'application/json'}})}
function net(i,o,k){return F(i,o).then(function(r){if(r.ok&&r.status===200){r.clone().text().then(function(t){if(t.length<1500000)wr(k,t)})}return r})}
window.fetch=function(i,o){
 try{
  var u=typeof i==='string'?i:(i&&i.url)||'';
  if(u.indexOf('.supabase.co/rest/v1/')<0)return F(i,o);
  var m=String((o&&o.method)||(i&&i.method)||'GET').toUpperCase();
  if(hasAuth(o&&o.headers)||(i&&i.headers&&hasAuth(i.headers)))return F(i,o);
  var okp=m==='GET'?GETOK.test(u):(m==='POST'&&RPCOK.test(u));
  if(!okp)return F(i,o);
  var key=u+'|'+(m==='POST'?String((o&&o.body)||''):'');
  var c=rd(key),age=c?Date.now()-c.t:1e12;
  if(c&&age<STALE){if(age>FRESH)net(i,o,key).catch(function(){});return Promise.resolve(mk(c.b))}
  return net(i,o,key).catch(function(e){if(c)return mk(c.b);throw e})
 }catch(e){return F(i,o)}
};
/* when a new version of the site is installed, refresh the page once so nobody keeps seeing the old one */
try{if('serviceWorker' in navigator&&navigator.serviceWorker.controller){var rl=0;navigator.serviceWorker.addEventListener('controllerchange',function(){if(rl)return;var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;rl=1;location.reload()})}}catch(e){}
/* smooth scrolling: skip drawing cards that are off screen, and pause festive animation while the finger is moving */
try{var st=document.createElement('style');st.textContent='.product-card,.rc,.it,.vu-o{content-visibility:auto;contain-intrinsic-size:auto 430px}html.vsc #vse-st{animation-play-state:paused!important}';(document.head||document.documentElement).appendChild(st);
var sT=0;addEventListener('scroll',function(){if(!window.__vscr){window.__vscr=1;document.documentElement.classList.add('vsc')}clearTimeout(sT);sT=setTimeout(function(){window.__vscr=0;document.documentElement.classList.remove('vsc')},140)},{passive:true,capture:true})}catch(e){}
/* app feel: when opened as an installed app, hide browser-style behaviour; iPhone/iPad home-screen settings */
try{var sa=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone||/^android-app:/.test(document.referrer||'');
function mt(n,c){if(!document.querySelector('meta[name="'+n+'"]')){var m=document.createElement('meta');m.name=n;m.content=c;(document.head||document.documentElement).appendChild(m)}}
mt('apple-mobile-web-app-capable','yes');mt('mobile-web-app-capable','yes');mt('apple-mobile-web-app-status-bar-style','black-translucent');mt('apple-mobile-web-app-title','Velos');mt('format-detection','telephone=no');
var ps=document.createElement('style');ps.textContent='html{-webkit-tap-highlight-color:transparent}'+(sa?'body{overscroll-behavior-y:contain;-webkit-touch-callout:none}img{-webkit-user-drag:none}a[href^="get.html"],a[href^="install"]{display:none!important}':'');(document.head||document.documentElement).appendChild(ps)}catch(e){}
/* connect to the database and fonts early */
function pc(h){var l=document.createElement('link');l.rel='preconnect';l.href=h;l.crossOrigin='';(document.head||document.documentElement).appendChild(l)}
var DASH=/\/(admin|agent|vendor|partner|restaurant|rider|events-pro)(\.html)?\/?$/.test(location.pathname);
function warm(){
 var S=window.VELOS_SUPABASE;if(!S||DASH)return;
 var h={apikey:S.key,'Content-Type':'application/json'},b=S.url+'/rest/v1/';
 try{
  window.fetch(b+'categories?select=*&order=sort_order',{headers:h}).catch(function(){});
  window.fetch(b+'products?select=*',{headers:h}).catch(function(){});
  ['food_menu_v2','food_vendor_profiles','food_item_units','velos_hours_public'].forEach(function(n){window.fetch(b+'rpc/'+n,{method:'POST',headers:h,body:'{}'}).catch(function(){})});
  ['foods.html','shop.html','hotels.html','index.html'].forEach(function(p){F(p,{credentials:'same-origin'}).catch(function(){})});
 }catch(e){}
}
document.addEventListener('DOMContentLoaded',function(){
 try{var S=window.VELOS_SUPABASE;if(S&&S.url)pc(S.url)}catch(e){}
 var go=function(){setTimeout(warm,600)};
 if('requestIdleCallback' in window)requestIdleCallback(go,{timeout:4000});else go();
 /* images: decode off the main thread, lazy-load anything below the first screen */
 function fix(im){if(!im||im.tagName!=='IMG'||im.__vf)return;im.__vf=1;if(!im.hasAttribute('decoding'))im.decoding='async';if(!im.hasAttribute('loading')){var r=im.getBoundingClientRect();if(r.top>innerHeight*1.2||r.top<-2000)im.loading='lazy'}}
 [].forEach.call(document.images,fix);
 try{new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType!==1)return;if(n.tagName==='IMG')fix(n);else if(n.querySelectorAll)[].forEach.call(n.querySelectorAll('img'),fix)})})}).observe(document.body,{childList:true,subtree:true})}catch(e){}
});

/* Update 149: ask the browser to keep Velos data (stops the phone clearing it when space is low) */
try{setTimeout(function(){if(navigator.storage&&navigator.storage.persist&&navigator.storage.persisted){navigator.storage.persisted().then(function(p){if(!p)navigator.storage.persist()})}},6000)}catch(e){}
})();
