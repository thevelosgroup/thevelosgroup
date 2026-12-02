/* Velos light / dark mode. Include in <head> (before styles paint) as: <script src="velos-mode.js"></script>
   Default is dark (the Velos look). The choice is remembered on this device. */
(function(){
var K='velos_mode',R=document.documentElement;
function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function apply(m){R.setAttribute('data-mode',m);try{var t=document.querySelector('meta[name=theme-color]');if(t)t.setAttribute('content',m==='light'?'#f6f3ec':'#080d1f')}catch(e){}}
var m=get();if(m!=='light'&&m!=='dark')m='dark';apply(m);
var css='\
:root[data-mode=light]{color-scheme:light;\
--bg:#f6f3ec!important;--card:#ffffff!important;--line:#e2dac7!important;--gold:#a67508!important;--txt:#1b2140!important;--mut:#5b6480!important;--ok:#1d8a46!important;--bad:#c0362c!important;\
--navy-0:#f6f3ec!important;--navy-1:#ffffff!important;--navy-2:#efe9da!important;--navy-3:#e6dfcc!important;--gold-0:#8a6208!important;--gold-1:#a67508!important;--gold-2:#7a5806!important;--ink:#1b2140!important;--slate:#5b6480!important;--slate-dim:#8a8fa3!important;--green:#1d8a46!important;--vseg:#efe9da!important;--vse-hi:#a67508!important}\
:root[data-mode=light] body{background:#f6f3ec;color:#1b2140}\
:root[data-mode=light] body::before{display:none}\
:root[data-mode=light] header,:root[data-mode=light] .top{background:rgba(255,255,255,.92)!important;border-color:#e2dac7!important}\
:root[data-mode=light] .hm-hero{background:radial-gradient(circle at 50% 0,#fff7dc 0,#f6f3ec 70%)!important}\
:root[data-mode=light] .hm-hero h1{color:#1b2140!important}:root[data-mode=light] .hm-hero h1 em{color:#a67508!important}\
:root[data-mode=light] .hm-hero p{color:#4d5673!important}\
:root[data-mode=light] .hm-sb{background:#fff!important;border-color:#d8cfb8!important}\
:root[data-mode=light] .hm-sb input{color:#1b2140!important;background:transparent!important}\
:root[data-mode=light] .hm-res{background:#fff!important;border-color:#e2dac7!important;color:#1b2140!important}\
:root[data-mode=light] .vr a{color:#3a4468!important;background:#fff!important;border-color:#e2dac7!important}\
:root[data-mode=light] .it,:root[data-mode=light] .c,:root[data-mode=light] .sheet{background:#fff!important;border-color:#e2dac7!important;color:#1b2140}\
:root[data-mode=light] .sheet h2{color:#1b2140}\
:root[data-mode=light] input,:root[data-mode=light] select,:root[data-mode=light] textarea{background:#fff!important;color:#1b2140!important;border-color:#d8cfb8!important}\
:root[data-mode=light] button.g,:root[data-mode=light] a.g{color:#1b2140;border-color:#d8cfb8}\
:root[data-mode=light] .m{color:#5b6480}\
:root[data-mode=light] .hm-tr3>div,:root[data-mode=light] .hm-jh p{color:#4d5673}\
:root[data-mode=light] .hm-jh h2{color:#1b2140!important}\
:root[data-mode=light] footer{background:#efe9da!important;color:#3a4468!important}\
\
:root[data-mode=light] .hm-run,:root[data-mode=light] .hm-jh,:root[data-mode=light] .search-panel,:root[data-mode=light] .cart-drawer,:root[data-mode=light] .cart-foot,:root[data-mode=light] .vex-bar,:root[data-mode=light] .shop-note{background:#efe9da!important;color:#1b2140!important;border-color:#e2dac7!important}\
:root[data-mode=light] .cart-drawer *,:root[data-mode=light] .shop-note *,:root[data-mode=light] .vex-bar *,:root[data-mode=light] .search-panel *{color:#1b2140}\
:root[data-mode=light] .hm-tr3>div{background:#fff!important;border-color:#e2dac7!important}\
:root[data-mode=light] .product-card{background:#fff!important;background-image:none!important;border-color:#e2dac7!important;color:#1b2140!important}\
:root[data-mode=light] .product-card *:not(button):not(.btn-mini):not(.btn):not(a.btn):not(.add){color:#1b2140!important;text-shadow:none!important}\
:root[data-mode=light] .product-card .btn-mini{border-color:#d8cfb8}\
:root[data-mode=light] .product-card button:not(.add):not(.heart):not(.share){color:#1b2140!important}\
:root[data-mode=light] #vft{background:#efe9da!important;color:#3a4468!important;border-top:1px solid #e2dac7!important}\
:root[data-mode=light] #vft p,:root[data-mode=light] #vft a,:root[data-mode=light] #vft span,:root[data-mode=light] #vft div,:root[data-mode=light] #vft li{color:#3a4468!important}\
:root[data-mode=light] #vft b,:root[data-mode=light] #vft h4,:root[data-mode=light] #vft strong{color:#8a6208!important}\
:root[data-mode=light] #vft select{background:#fff!important;color:#1b2140!important;border:1px solid #d8cfb8!important}\
:root[data-mode=light] #vtb{background:rgba(255,255,255,.97)!important;border-top:1px solid #e2dac7!important;box-shadow:0 -6px 20px rgba(60,40,10,.08)}\
:root[data-mode=light] #vtb a,:root[data-mode=light] #vtb button{color:#5b6480!important}\
:root[data-mode=light] #vtb a.on,:root[data-mode=light] #vtb a[aria-current],:root[data-mode=light] #vtb .on{color:#a67508!important}\
:root[data-mode=light] .rc{background:#fff!important;border-color:#e6dcc4!important;box-shadow:0 8px 24px rgba(90,60,10,.10)!important}\
:root[data-mode=light] .rc .cv{background:linear-gradient(135deg,#ffe9c2,#fff4de)!important}\
:root[data-mode=light] .rc b,:root[data-mode=light] .rc h3{color:#1b2140!important}\
:root[data-mode=light] .rc .m{color:#5b6480!important}\
:root[data-mode=light] #vj-bar{background:rgba(255,255,255,.96)!important;border-color:#e2dac7!important}\
:root[data-mode=light] .vj-sb{background:#fff!important;border-color:#d8cfb8!important}\
:root[data-mode=light] .vj-sb input{color:#1b2140!important}:root[data-mode=light] .vj-sb input::placeholder{color:#8a8fa3!important}\
:root[data-mode=light] #vj-nav{background:rgba(255,255,255,.97)!important;border-top:1px solid #e2dac7!important;box-shadow:0 -6px 20px rgba(60,40,10,.08)}\
:root[data-mode=light] #vj-nav a,:root[data-mode=light] #vj-nav button{color:#5b6480!important}\
:root[data-mode=light] #vj-nav .on,:root[data-mode=light] #vj-nav [aria-current]{color:#a67508!important}\
:root[data-mode=light] #vj-cats button,:root[data-mode=light] #vj-cats em{color:#3a4468!important}\
:root[data-mode=light] .vj-heart,:root[data-mode=light] .card-share-btn{background:rgba(255,255,255,.95)!important;color:#1b2140!important;border:1px solid #e2dac7!important;box-shadow:0 3px 10px rgba(60,40,10,.15)!important}\
:root[data-mode=light] .vj-heart svg,:root[data-mode=light] .card-share-btn svg{color:#1b2140;stroke:currentColor}\
:root[data-mode=light] .vj-heart.on,:root[data-mode=light] .vj-heart.active,:root[data-mode=light] .vj-heart[aria-pressed=true]{color:#d7263d!important}\
:root[data-mode=light] .shop-results-count,:root[data-mode=light] label{color:#5b6480}\
:root[data-mode=light] #pageHero .ph-content,:root[data-mode=light] #pageHero .ph-content *{color:#fff!important}\
:root[data-mode=light] .hd{background:rgba(255,255,255,.94)!important;border-color:#e2dac7!important;color:#1b2140!important}\
:root[data-mode=light] .hd a{color:#8a6208!important}\
:root[data-mode=light] #vcur,:root[data-mode=light] #vcur *{color:#3a4468!important}\
:root[data-mode=light] footer a,:root[data-mode=light] footer .mono a{color:#8a6208!important}\
:root[data-mode=light] footer,:root[data-mode=light] footer span,:root[data-mode=light] footer p,:root[data-mode=light] footer div{color:#4d5673}\
:root[data-mode=light] .hero{background:linear-gradient(135deg,#fff4d6,#f6f3ec)!important;border-color:#eddcae!important}\
:root[data-mode=light] .hero h1,:root[data-mode=light] .vs-hero h1{color:#1b2140!important}\
:root[data-mode=light] .hero p,:root[data-mode=light] .vs-hero p{color:#4d5673!important}\
:root[data-mode=light] .vs-hero{background:linear-gradient(135deg,#fff4d6,#f6f3ec)!important;border-bottom:1px solid #eddcae}\
:root[data-mode=light] .vs-eyebrow{color:#8a6208!important}\
:root[data-mode=light] .vs-hero .vs-mark{filter:brightness(.4) sepia(1) hue-rotate(5deg)}\
:root[data-mode=light] .ag-c{background:#fff!important;border-color:#e2dac7!important;color:#1b2140!important}\
:root[data-mode=light] .ag-c *:not(a):not(button){color:#1b2140}\
:root[data-mode=light] .ag-c p{color:#4d5673}\
';
var s=document.createElement('style');s.id='velos-mode-css';s.textContent=css;(document.head||R).appendChild(s);
window.VelosMode={get:function(){return R.getAttribute('data-mode')},set:function(x){apply(x);try{localStorage.setItem(K,x)}catch(e){}document.dispatchEvent(new CustomEvent('velosmode',{detail:x}))},toggle:function(){this.set(this.get()==='light'?'dark':'light');return this.get()}};

/* swap white-V logos for the navy version on light backgrounds, add a toggle where the page has no rail */
function logos(){var l=get()==='light'?'light':'dark';(document.images||[]).length;[].forEach.call(document.querySelectorAll('img'),function(i){var src=i.getAttribute('src')||'';var o=i.getAttribute('data-vm-src');
 if(l==='light'){if(!o&&/(^|\/)logo-mark(-ondark)?\.png/.test(src)){i.setAttribute('data-vm-src',src);i.setAttribute('src',src.replace(/logo-mark(-ondark)?\.png/,'logo-mark-dark.png'))}}
 else if(o){i.setAttribute('src',o);i.removeAttribute('data-vm-src')}})}

/* Contrast guard: in light mode, repair any hard-coded light-on-light text and dark panels so nothing looks dark or unreadable. */
function pc(c){var m=c&&c.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,1]}
function lm(c){var f=function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])}
function effBg(el){var lay=[],img=false;for(var e=el;e;e=e.parentElement){var cs=getComputedStyle(e),c=pc(cs.backgroundColor),a=c.length>3?c[3]:1;if(cs.backgroundImage!=='none'&&a<.95){img=true;break}if(a>0)lay.push([c,a]);if(a>=.95)break}
 var base=[246,243,236];for(var i=lay.length-1;i>=0;i--){var c2=lay[i][0],a2=lay[i][1];base=[0,1,2].map(function(k){return c2[k]*a2+base[k]*(1-a2)})}return{bg:base,img:img}}
var SK=/^(SCRIPT|STYLE|IMG|SVG|PATH|VIDEO|CANVAS|IFRAME|OPTION|NOSCRIPT)$/;
function guardEl(el){if(el.nodeType!==1||SK.test(el.tagName)||el.closest('.vrail,#vm-fab,[data-vm-skip]'))return;var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return;
 var bc=pc(cs.backgroundColor),ba=bc.length>3?bc[3]:1;
 if(ba>.9&&lm(bc)<.07&&cs.backgroundImage==='none'&&!/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)){var r=el.getBoundingClientRect();if(r.width*r.height>5000&&!el.hasAttribute('data-vmb')){el.setAttribute('data-vmb',el.style.backgroundColor||'-');el.style.setProperty('background-color','#efe9da','important')}}
 var own=false;for(var n=el.firstChild;n;n=n.nextSibling){if(n.nodeType===3&&n.textContent.trim().length>1){own=true;break}}
 if(!own||el.hasAttribute('data-vmg'))return;
 var t=pc(cs.color),b=effBg(el);if(b.img){el.setAttribute('data-vmg','0');return}
 var L1=lm(t),L2=lm(b.bg),cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
 if(cr<3.4&&L2>.45){var gold=t[0]>t[2]+50&&t[0]>=t[1];el.setAttribute('data-vmg','1');el.setAttribute('data-vmo',el.style.color||'-');el.style.setProperty('color',gold?'#8a6208':(L1>.35?'#1b2140':'#3a4468'),'important')}else el.setAttribute('data-vmg','0')}
var gq=[],gt=0;
function gwork(){var n=0;while(gq.length&&n<350){guardEl(gq.shift());n++}gt=gq.length?setTimeout(gwork,16):0}
function guardAll(root){if(get()!=='light')return;var l=(root||document.body).querySelectorAll('*');for(var i=0;i<l.length;i++)gq.push(l[i]);if(root&&root.nodeType===1)gq.push(root);if(!gt)gt=setTimeout(gwork,30)}
function unguard(){[].forEach.call(document.querySelectorAll('[data-vmg],[data-vmb]'),function(e){if(e.getAttribute('data-vmg')==='1'){var o=e.getAttribute('data-vmo');if(o==='-')e.style.removeProperty('color');else e.style.setProperty('color',o)}
 if(e.hasAttribute('data-vmb')){var b=e.getAttribute('data-vmb');if(b==='-')e.style.removeProperty('background-color');else e.style.backgroundColor=b;e.removeAttribute('data-vmb')}e.removeAttribute('data-vmg');e.removeAttribute('data-vmo')})}
var mt=0,pend=[];
function mo(muts){if(get()!=='light')return;muts.forEach(function(m){m.addedNodes&&[].forEach.call(m.addedNodes,function(n){if(n.nodeType===1)pend.push(n)})});if(!mt&&pend.length)mt=setTimeout(function(){var p=pend;pend=[];mt=0;p.forEach(function(n){if(document.body.contains(n))guardAll(n)})},250)}
document.addEventListener('velosmode',function(e){if(e.detail==='light'){guardAll(document.body)}else unguard()});
function floatBtn(){if(document.querySelector('.vrail')||document.getElementById('vm-fab'))return;var b=document.createElement('button');b.id='vm-fab';b.type='button';b.setAttribute('aria-label','Switch light or dark mode');
 b.style.cssText='position:fixed;left:12px;bottom:84px;z-index:8500;width:42px;height:42px;border-radius:50%;border:1px solid #33406f;background:rgba(15,23,48,.92);color:#e8c766;font-size:18px;cursor:pointer;padding:0;box-shadow:0 6px 18px rgba(0,0,0,.3)';
 function ic(){var lt=VelosMode.get()==='light';b.textContent=lt?'🌙':'☀️';b.style.background=lt?'rgba(255,255,255,.96)':'rgba(15,23,48,.92)';b.style.color=lt?'#a67508':'#e8c766';b.style.borderColor=lt?'#d8cfb8':'#33406f'}
 b.onclick=function(){VelosMode.toggle();ic()};ic();document.body.appendChild(b)}
function boot(){logos();floatBtn();guardAll(document.body);setTimeout(function(){guardAll(document.body)},1800);try{new MutationObserver(function(m){if(get()==='light')logos();mo(m)}).observe(document.body,{childList:true,subtree:true})}catch(e){}}
document.addEventListener('velosmode',logos);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
