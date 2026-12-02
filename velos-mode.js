/* Velos light / dark mode. Include in <head> (before styles paint) as: <script src="velos-mode.js"></script>
   Default is dark (the Velos look). The choice is remembered on this device. */
(function(){
var K='velos_mode',R=document.documentElement;
function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function apply(m){R.setAttribute('data-mode',m);try{var t=document.querySelector('meta[name=theme-color]');if(t)t.setAttribute('content',m==='light'?'#f6f3ec':'#080d1f')}catch(e){}}
var m=get();if(m!=='light'&&m!=='dark')m='dark';apply(m);
var css='\
:root[data-mode=light]{color-scheme:light;\
--bg:#f6f3ec;--card:#ffffff;--line:#e2dac7;--gold:#a67508;--txt:#1b2140;--mut:#5b6480;--ok:#1d8a46;--bad:#c0362c;\
--navy-0:#f6f3ec;--navy-1:#ffffff;--navy-2:#efe9da;--navy-3:#e6dfcc;--gold-0:#8a6208;--gold-1:#a67508;--gold-2:#7a5806;--ink:#1b2140;--slate:#5b6480;--slate-dim:#8a8fa3;--green:#1d8a46}\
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
';
var s=document.createElement('style');s.id='velos-mode-css';s.textContent=css;(document.head||R).appendChild(s);
window.VelosMode={get:function(){return R.getAttribute('data-mode')},set:function(x){apply(x);try{localStorage.setItem(K,x)}catch(e){}document.dispatchEvent(new CustomEvent('velosmode',{detail:x}))},toggle:function(){this.set(this.get()==='light'?'dark':'light');return this.get()}};
})();
