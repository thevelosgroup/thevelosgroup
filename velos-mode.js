/* Velos light / dark mode. Include in <head> (before styles paint) as: <script src="velos-mode.js"></script>
   Default is dark (the Velos look). The choice is remembered on this device. */
(function(){
var K='velos_mode',R=document.documentElement;
function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function apply(m){R.setAttribute('data-mode',m);try{var t=document.querySelector('meta[name=theme-color]');if(t)t.setAttribute('content',m==='light'?'#faf9f5':'#080d1f')}catch(e){}}
/* Light mode is switched off until it is redesigned properly: the whole site is the Velos dark look. */
var m='dark';try{var qs=new URLSearchParams(location.search).get('mode');if(qs==='light'||qs==='dark')localStorage.setItem('velos_mode_preview',qs);if(localStorage.getItem('velos_mode_preview')==='light')m='light';localStorage.setItem(K,m)}catch(e){}apply(m);
if(m==='light'){var ks=document.createElement('style');ks.textContent='/* vivid cards keep their original dark look, with white text, in light mode */:root[data-mode=light] .hm-t,:root[data-mode=light] .hm-j,:root[data-mode=light] .hm-t.ph,:root[data-mode=light] .vs-sourcing,:root[data-mode=light] .cb2,:root[data-mode=light] .vfb-card,:root[data-mode=light] .vl-c1{background-color:#0b1230!important}:root[data-mode=light] .hm-t b,:root[data-mode=light] .hm-j b,:root[data-mode=light] .vs-sourcing h3{color:#fff!important}:root[data-mode=light] .hm-t small,:root[data-mode=light] .hm-j small,:root[data-mode=light] .vs-sourcing p{color:#e3e8f7!important}:root[data-mode=light] .hm-j u{color:#fff!important}';document.head.appendChild(ks)}
if(m==='light'){document.addEventListener('DOMContentLoaded',function(){var b=document.createElement('button');b.textContent='Light preview · tap to exit';b.style.cssText='position:fixed;right:10px;bottom:92px;z-index:2147483000;background:#0b1230;color:#e8c766;border:1px solid #e8c766;border-radius:99px;padding:7px 13px;font:600 12px sans-serif;opacity:.92';b.onclick=function(){try{localStorage.setItem('velos_mode_preview','dark')}catch(e){}location.reload()};document.body.appendChild(b)})}
var hs=document.createElement('style');hs.textContent='#vm-fab,.vrail button.vm{display:none!important}';document.head.appendChild(hs);
var css='\
:root[data-mode=light]:not(.vm-r) body{opacity:0}:root[data-mode=light] body{transition:opacity .14s ease}\
:root[data-mode=light]{color-scheme:light;\
--bg:#faf9f5!important;--card:#ffffff!important;--line:#e8e4d8!important;--gold:#a67508!important;--txt:#1b2140!important;--mut:#5b6480!important;--ok:#1d8a46!important;--bad:#c0362c!important;\
--navy-0:#faf9f5!important;--navy-1:#ffffff!important;--navy-2:#f3f0e8!important;--navy-3:#ece8dc!important;--gold-0:#8a6208!important;--gold-1:#a67508!important;--gold-2:#7a5806!important;--ink:#1b2140!important;--slate:#5b6480!important;--slate-dim:#8a8fa3!important;--green:#1d8a46!important;--vseg:#f3f0e8!important;--vse-hi:#a67508!important}\
:root[data-mode=light] body{background:#faf9f5;color:#1b2140}\
:root[data-mode=light] body::before{display:none}\
:root[data-mode=light] header,:root[data-mode=light] .top{background:rgba(255,255,255,.92)!important;border-color:#e8e4d8!important}\
:root[data-mode=light] .hm-hero{background:radial-gradient(circle at 50% 0,#fff7dc 0,#faf9f5 70%)!important}\
:root[data-mode=light] .hm-hero h1{color:#1b2140!important}:root[data-mode=light] .hm-hero h1 em{color:#a67508!important}\
:root[data-mode=light] .hm-hero p{color:#4d5673!important}\
:root[data-mode=light] .hm-sb{background:#fff!important;border-color:#d8cfb8!important}\
:root[data-mode=light] .hm-sb input{color:#1b2140!important;background:transparent!important}\
:root[data-mode=light] .hm-res{background:#fff!important;border-color:#e8e4d8!important;color:#1b2140!important}\
:root[data-mode=light] .vr a{color:#3a4468!important;background:#fff!important;border-color:#e8e4d8!important}\
:root[data-mode=light] .it,:root[data-mode=light] .c,:root[data-mode=light] .sheet{background:#fff!important;border-color:#e8e4d8!important;color:#1b2140}\
:root[data-mode=light] .sheet h2{color:#1b2140}\
:root[data-mode=light] input,:root[data-mode=light] select,:root[data-mode=light] textarea{background:#fff!important;color:#1b2140!important;border-color:#d8cfb8!important}\
:root[data-mode=light] button.g,:root[data-mode=light] a.g{color:#1b2140;border-color:#d8cfb8}\
:root[data-mode=light] .m{color:#5b6480}\
:root[data-mode=light] .hm-tr3>div,:root[data-mode=light] .hm-jh p{color:#4d5673}\
:root[data-mode=light] .hm-jh h2{color:#1b2140!important}\
:root[data-mode=light] footer{background:#f3f0e8!important;color:#3a4468!important}\
\
:root[data-mode=light] .hm-run,:root[data-mode=light] .hm-jh,:root[data-mode=light] .search-panel,:root[data-mode=light] .cart-drawer,:root[data-mode=light] .cart-foot,:root[data-mode=light] .vex-bar,:root[data-mode=light] .shop-note{background:#f3f0e8!important;color:#1b2140!important;border-color:#e8e4d8!important}\
:root[data-mode=light] .cart-drawer *,:root[data-mode=light] .shop-note *,:root[data-mode=light] .vex-bar *,:root[data-mode=light] .search-panel *{color:#1b2140}\
:root[data-mode=light] .hm-tr3>div{background:#fff!important;border-color:#e8e4d8!important}\
:root[data-mode=light] .product-card{background:#fff!important;background-image:none!important;border-color:#e8e4d8!important;color:#1b2140!important}\
:root[data-mode=light] .product-card *:not(button):not(.btn-mini):not(.btn):not(a.btn):not(.add){color:#1b2140!important;text-shadow:none!important}\
:root[data-mode=light] .product-card .btn-mini{border-color:#d8cfb8}\
:root[data-mode=light] .product-card button:not(.add):not(.heart):not(.share){color:#1b2140!important}\
:root[data-mode=light] #vft{background:#f3f0e8!important;color:#3a4468!important;border-top:1px solid #e8e4d8!important}\
:root[data-mode=light] #vft p,:root[data-mode=light] #vft a,:root[data-mode=light] #vft span,:root[data-mode=light] #vft div,:root[data-mode=light] #vft li{color:#3a4468!important}\
:root[data-mode=light] #vft b,:root[data-mode=light] #vft h4,:root[data-mode=light] #vft strong{color:#8a6208!important}\
:root[data-mode=light] #vft select{background:#fff!important;color:#1b2140!important;border:1px solid #d8cfb8!important}\
:root[data-mode=light] #vtb{background:rgba(255,255,255,.97)!important;border-top:1px solid #e8e4d8!important;box-shadow:0 -6px 20px rgba(60,40,10,.08)}\
:root[data-mode=light] #vtb a,:root[data-mode=light] #vtb button{color:#5b6480!important}\
:root[data-mode=light] #vtb a.on,:root[data-mode=light] #vtb a[aria-current],:root[data-mode=light] #vtb .on{color:#a67508!important}\
:root[data-mode=light] #chatWindow.vai-win{background:#fff!important;color:#1b2140!important;border:1px solid #e8e4d8!important;box-shadow:0 24px 70px rgba(27,33,64,.22)!important}\
:root[data-mode=light] #chatWindow .vh{background:linear-gradient(135deg,#fff8e6,#fdf1cf)!important;border-bottom:1px solid #eadfbf!important}\
:root[data-mode=light] #chatWindow .vh b{color:#1b2140!important}\
:root[data-mode=light] #chatWindow .vh span{color:#5b6480!important}\
:root[data-mode=light] #chatWindow .vh button{background:rgba(27,33,64,.07)!important;color:#1b2140!important}\
:root[data-mode=light] #chatBody,:root[data-mode=light] #chatQuick{background:#faf9f5!important}\
:root[data-mode=light] #chatWindow .vi{border-top:1px solid #e8e4d8!important;background:#fff!important}\
:root[data-mode=light] #chatWindow .chat-msg{background:#fff!important;color:#1b2140!important;border:1px solid #e8e4d8!important}\
:root[data-mode=light] #chatWindow .chat-msg.user{background:#e8c766!important;color:#1b2140!important;border-color:#e8c766!important}\
:root[data-mode=light] #chatWindow a.chat-msg{color:#8a6208!important}\
:root[data-mode=light] #chatQuick button{background:#fff!important;color:#1b2140!important;border-color:#e0d8c0!important}\
:root[data-mode=light] #chatInput{background:#fff!important;color:#1b2140!important;border-color:#ddd5bd!important}\
:root[data-mode=light] .vaC>div{background:linear-gradient(120deg,#fff8e6,#fdf0cc 60%,#fbe6b0)!important;border:1px solid #ecdcae!important;box-shadow:0 10px 30px rgba(120,80,10,.12)!important}\
:root[data-mode=light] .vaC b{color:#1b2140!important}\
:root[data-mode=light] .vaC span{color:#5b6480!important}\
:root[data-mode=light] .vaC .ch a{color:#1b2140!important;background:#fff!important;border-color:#e0d8c0!important}\
:root[data-mode=light] #vpb{background:#fff!important;color:#1b2140!important;border:1px solid #e0d8c0!important;box-shadow:0 10px 30px rgba(27,33,64,.15)!important}\
:root[data-mode=light] #vpb *{color:#1b2140!important}\
:root[data-mode=light] .vj-s{color:#1b2140!important;background-image:none!important;border:0}\
:root[data-mode=light] .vj-s b{color:#1b2140!important;text-shadow:none!important}\
:root[data-mode=light] .vj-s span{color:#46517a!important;text-shadow:none!important}\
:root[data-mode=light] .vj-s i{background:#1b2140!important;color:#fff!important}\
:root[data-mode=light] .vj-s::before,:root[data-mode=light] .vj-s::after{opacity:.25}\
:root[data-mode=light] .vj-s-a{background:linear-gradient(120deg,#e3ebff,#f5f8ff 70%,#e9e3ff)!important}\
:root[data-mode=light] .vj-s-b{background:linear-gradient(120deg,#fbe3ee,#fff4f8 70%,#f6e1f5)!important}\
:root[data-mode=light] .vj-s-c{background:linear-gradient(120deg,#d9f3e8,#f1fbf7 70%,#dcecfa)!important}\
:root[data-mode=light] .vj-s-d{background:linear-gradient(120deg,#ffe6c8,#fff5e8 70%,#ffe0d6)!important}\
:root[data-mode=light] .rc{background:#fff!important;border-color:#e6dcc4!important;box-shadow:0 8px 24px rgba(90,60,10,.10)!important}\
:root[data-mode=light] .rc .cv{background:linear-gradient(135deg,#ffe9c2,#fff4de)!important}\
:root[data-mode=light] .rc b,:root[data-mode=light] .rc h3{color:#1b2140!important}\
:root[data-mode=light] .rc .m{color:#5b6480!important}\
:root[data-mode=light] #vj-bar{background:rgba(255,255,255,.96)!important;border-color:#e8e4d8!important}\
:root[data-mode=light] .vj-sb{background:#fff!important;border-color:#d8cfb8!important}\
:root[data-mode=light] .vj-sb input{color:#1b2140!important}:root[data-mode=light] .vj-sb input::placeholder{color:#8a8fa3!important}\
:root[data-mode=light] #vj-nav{background:rgba(255,255,255,.97)!important;border-top:1px solid #e8e4d8!important;box-shadow:0 -6px 20px rgba(60,40,10,.08)}\
:root[data-mode=light] #vj-nav a,:root[data-mode=light] #vj-nav button{color:#5b6480!important}\
:root[data-mode=light] #vj-nav .on,:root[data-mode=light] #vj-nav [aria-current]{color:#a67508!important}\
:root[data-mode=light] #vj-cats button,:root[data-mode=light] #vj-cats em{color:#3a4468!important}\
:root[data-mode=light] .vj-heart,:root[data-mode=light] .card-share-btn{background:rgba(255,255,255,.95)!important;color:#1b2140!important;border:1px solid #e8e4d8!important;box-shadow:0 3px 10px rgba(60,40,10,.15)!important}\
:root[data-mode=light] .vj-heart svg,:root[data-mode=light] .card-share-btn svg{color:#1b2140;stroke:currentColor}\
:root[data-mode=light] .vj-heart.on,:root[data-mode=light] .vj-heart.active,:root[data-mode=light] .vj-heart[aria-pressed=true]{color:#d7263d!important}\
:root[data-mode=light] .shop-results-count,:root[data-mode=light] label{color:#5b6480}\
:root[data-mode=light] #pageHero .ph-content,:root[data-mode=light] #pageHero .ph-content *{color:#fff!important}\
:root[data-mode=light] .hd{background:rgba(255,255,255,.94)!important;border-color:#e8e4d8!important;color:#1b2140!important}\
:root[data-mode=light] .hd a{color:#8a6208!important}\
:root[data-mode=light] #vcur,:root[data-mode=light] #vcur *{color:#3a4468!important}\
:root[data-mode=light] footer a,:root[data-mode=light] footer .mono a{color:#8a6208!important}\
:root[data-mode=light] footer,:root[data-mode=light] footer span,:root[data-mode=light] footer p,:root[data-mode=light] footer div{color:#4d5673}\
:root[data-mode=light] .hero{background:linear-gradient(135deg,#fff4d6,#faf9f5)!important;border-color:#eddcae!important}\
:root[data-mode=light] .hero h1,:root[data-mode=light] .vs-hero h1{color:#1b2140!important}\
:root[data-mode=light] .hero p,:root[data-mode=light] .vs-hero p{color:#4d5673!important}\
:root[data-mode=light] .vs-hero{background:linear-gradient(135deg,#fff4d6,#faf9f5)!important;border-bottom:1px solid #eddcae}\
:root[data-mode=light] .vs-eyebrow{color:#8a6208!important}\
:root[data-mode=light] .vs-hero .vs-mark{filter:brightness(.4) sepia(1) hue-rotate(5deg)}\
:root[data-mode=light] .ag-c{background:#fff!important;border-color:#e8e4d8!important;color:#1b2140!important}\
:root[data-mode=light] .ag-c *:not(a):not(button){color:#1b2140}\
:root[data-mode=light] .ag-c p{color:#4d5673}\
:root[data-mode=light] header,:root[data-mode=light] .top,:root[data-mode=light] .hd,:root[data-mode=light] #vs-top,:root[data-mode=light] #vs-bar,:root[data-mode=light] #vj-bar,:root[data-mode=light] .vrail,:root[data-mode=light] #vtb,:root[data-mode=light] #vj-nav{background:#ffffff!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}\
:root[data-mode=light] #vs-top{border-bottom:1px solid #e8e4d8!important;box-shadow:0 2px 10px rgba(60,40,10,.06)}\
:root[data-mode=light] #vs-top .br,:root[data-mode=light] #vs-crumb b,:root[data-mode=light] #vs-dr .hd b{color:#8a6208!important}\
:root[data-mode=light] #vs-so{background:#fff!important;color:#1b2140!important;border-color:#d8cfb8!important}\
:root[data-mode=light] #vs-menu{background:#8a6208!important;color:#fff!important}\
:root[data-mode=light] #vs-id h1{color:#1b2140!important}:root[data-mode=light] #vs-crumb{color:#5b6480!important}\
:root[data-mode=light] #vs-dr{background:#fff!important;border-color:#e8e4d8!important}\
:root[data-mode=light] #vs-dr .hd div span{color:#5b6480!important}\
:root[data-mode=light] .vs-i{color:#1b2140!important}:root[data-mode=light] .vs-i small{color:#5b6480!important}:root[data-mode=light] .vs-i:hover{background:#f3f0e8!important}\
:root[data-mode=light] .vs-i.on{background:#8a6208!important;color:#fff!important}:root[data-mode=light] .vs-i.on small,:root[data-mode=light] .vs-i.on .tx{color:#fff!important}\
:root[data-mode=light] #vs-bar{border-top:1px solid #e8e4d8!important}:root[data-mode=light] #vs-bar button{color:#5b6480!important}:root[data-mode=light] #vs-bar button.on{color:#8a6208!important}\
:root[data-mode=light] .vu-o{background:#fff!important;border-color:#e0d8c0!important;box-shadow:0 6px 18px rgba(60,40,10,.08)!important}\
:root[data-mode=light] .vu-o.new{border-color:#a67508!important;box-shadow:0 0 0 1px rgba(166,117,8,.35)!important}\
:root[data-mode=light] .vu-oh{background:#f6f2e6!important;border-color:#e8e4d8!important}\
:root[data-mode=light] .vu-no{color:#8a6208!important}\
:root[data-mode=light] .vu-no small,:root[data-mode=light] .vu-h p,:root[data-mode=light] .vu-sl,:root[data-mode=light] .vu-tr,:root[data-mode=light] .vu-a,:root[data-mode=light] .vu-meta span,:root[data-mode=light] .vu-kv span,:root[data-mode=light] .vu-form label,:root[data-mode=light] .vu-em p,:root[data-mode=light] .vu-n small{color:#5b6480!important}\
:root[data-mode=light] .vu-meta div{background:#faf9f5!important;border-color:#e8e4d8!important}\
:root[data-mode=light] .vu-meta b,:root[data-mode=light] .vu-kv b,:root[data-mode=light] .vu-it,:root[data-mode=light] .vu-n,:root[data-mode=light] .vu-h h2{color:#1b2140!important}\
:root[data-mode=light] .vu-items{border-color:#e8e4d8!important}:root[data-mode=light] .vu-it{border-color:#eee9db!important}\
:root[data-mode=light] .vu-q,:root[data-mode=light] .vu-cnt{background:#f1e4bd!important;color:#6b4a08!important}\
:root[data-mode=light] .vu-tot{border-color:#d8cfb8!important}:root[data-mode=light] .vu-tr.s{color:#1b2140!important}:root[data-mode=light] .vu-tr.s b{color:#8a6208!important}:root[data-mode=light] .vu-tr.neg b{color:#c0362c!important}:root[data-mode=light] .vu-tr.pos b{color:#1d8a46!important}\
:root[data-mode=light] .vu-note{background:#fff6dc!important;border-color:#e3c76b!important;color:#5c4106!important}:root[data-mode=light] .vu-note *{color:#5c4106!important}\
:root[data-mode=light] .vu-bad{background:#fdeceb!important;border-color:#e8a29b!important;color:#8e1f17!important}:root[data-mode=light] .vu-bad *{color:#8e1f17!important}\
:root[data-mode=light] .vu-act{background:#f6f2e6!important;border-color:#e8e4d8!important}:root[data-mode=light] .vu-top{background:#fff6dc!important;border-color:#e8e4d8!important}\
:root[data-mode=light] .vu-st i{background:#ddd5bd!important}:root[data-mode=light] .vu-st i.d{background:#a67508!important}:root[data-mode=light] .vu-st b{background:#f1ece0!important;color:#6b738f!important;border-color:#ddd5bd!important}:root[data-mode=light] .vu-st b.d{background:#a67508!important;color:#fff!important;border-color:#a67508!important}:root[data-mode=light] .vu-st b.n{border-color:#a67508!important;color:#8a6208!important}\
:root[data-mode=light] .vu-tw,:root[data-mode=light] .vu-tw tr,:root[data-mode=light] .vu-em{background:#fff!important;border-color:#e8e4d8!important}:root[data-mode=light] .vu-tw tfoot td,:root[data-mode=light] .vu-tw tfoot tr{background:#f6f2e6!important}\
:root[data-mode=light] .vu-sec{color:#8a6208!important}:root[data-mode=light] .vu-sec:after{background:#e0d8c0!important}\
:root[data-mode=light] .vu-b.blue{color:#1f4fa8!important;background:#e6efff!important;border-color:#a9c3f0!important}:root[data-mode=light] .vu-b.amber{color:#7a5300!important;background:#fff0c9!important;border-color:#e3c76b!important}:root[data-mode=light] .vu-b.green{color:#12683a!important;background:#e0f5ea!important;border-color:#9fd6b6!important}:root[data-mode=light] .vu-b.red{color:#a11f16!important;background:#fde8e6!important;border-color:#eaa7a1!important}:root[data-mode=light] .vu-b.grey{color:#4d5673!important;background:#eef0f5!important;border-color:#cfd4e2!important}\
:root[data-mode=light] .pill{background:#fff!important;color:#3a4468!important;border-color:#d8cfb8!important}:root[data-mode=light] .pill.ok{color:#12683a!important;background:#e0f5ea!important;border-color:#9fd6b6!important}:root[data-mode=light] .pill.bad{color:#a11f16!important;background:#fde8e6!important;border-color:#eaa7a1!important}\
:root[data-mode=light] .vu-note b,:root[data-mode=light] .vu-note label{color:#5c4106!important}\
:root[data-mode=light] #vm-fab{background:#fff!important}\
@media(min-width:1000px){#vm-fab{left:auto!important;right:22px!important;bottom:96px!important}}\
:root[data-mode=light] [data-vmb],:root[data-mode=light] [data-vmg],:root[data-mode=light] [data-vmi]{transition:none!important}\
';
var s=document.createElement('style');s.id='velos-mode-css';s.textContent=css;(document.head||R).appendChild(s);
window.VelosMode={get:function(){return R.getAttribute('data-mode')},set:function(x){x='dark';apply(x);try{localStorage.setItem(K,x)}catch(e){}document.dispatchEvent(new CustomEvent('velosmode',{detail:x}))},toggle:function(){this.set(this.get()==='light'?'dark':'light');return this.get()}};

/* swap white-V logos for the navy version on light backgrounds, add a toggle where the page has no rail */
function logos(){var l=get()==='light'?'light':'dark';(document.images||[]).length;[].forEach.call(document.querySelectorAll('img'),function(i){var src=i.getAttribute('src')||'';var o=i.getAttribute('data-vm-src');
 if(l==='light'){if(!o&&/(^|\/)logo-mark(-ondark)?\.png/.test(src)){i.setAttribute('data-vm-src',src);i.setAttribute('src',src.replace(/logo-mark(-ondark)?\.png/,'logo-mark-dark.png'))}}
 else if(o){i.setAttribute('src',o);i.removeAttribute('data-vm-src')}})}

/* Contrast guard: in light mode, repair any hard-coded light-on-light text and dark panels so nothing looks dark or unreadable. */
function pc(c){var m=c&&c.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,1]}
function lm(c){var f=function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])}
function effBg(el){var lay=[],img=false;for(var e=el;e;e=e.parentElement){var cs=getComputedStyle(e),c=pc(cs.backgroundColor),a=c.length>3?c[3]:1;if(cs.backgroundImage!=='none'&&a<.95){img=true;break}if(a>0)lay.push([c,a]);if(a>=.95)break}
 var base=[250,249,245];for(var i=lay.length-1;i>=0;i--){var c2=lay[i][0],a2=lay[i][1];base=[0,1,2].map(function(k){return c2[k]*a2+base[k]*(1-a2)})}return{bg:base,img:img}}
var SK=/^(SCRIPT|STYLE|IMG|SVG|PATH|VIDEO|CANVAS|IFRAME|OPTION|NOSCRIPT)$/;
function guardEl(el){if(el.nodeType!==1||SK.test(el.tagName)||el.closest('.vrail,#vm-fab,[data-vm-skip],#chatWindow,.vaC,#vpb,.vj-sl'))return;var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return;
 var bc=pc(cs.backgroundColor),ba=bc.length>3?bc[3]:1;
 if(ba>.9&&lm(bc)<.07&&cs.backgroundImage==='none'&&!/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)){var r=el.getBoundingClientRect();if(r.width*r.height>5000&&!el.hasAttribute('data-vmb')){el.setAttribute('data-vmb',el.style.backgroundColor||'-');el.style.setProperty('background-color','#f3f0e8','important')}}
 var bi=cs.backgroundImage;
 if(bi!=='none'&&/gradient/.test(bi)&&!/url\(/.test(bi)&&!el.hasAttribute('data-vmi')){var cols=(bi.match(/rgba?\([^)]*\)/g)||[]).map(pc);
  if(cols.length&&cols.every(function(c){return c.length<4||c[3]>.55})){var avg=cols.reduce(function(a,c){return a+lm(c)},0)/cols.length;var rr=el.getBoundingClientRect();
   if(avg<.1&&rr.width*rr.height>5000){var tt=function(c){return 'rgb('+[0,1,2].map(function(k){return Math.round(c[k]*.12+255*.88)}).join(',')+')'};el.setAttribute('data-vmi',el.style.backgroundImage||'-');el.style.setProperty('background-image','linear-gradient(135deg,'+tt(cols[0])+','+tt(cols[cols.length-1])+')','important');cs=getComputedStyle(el)}}}
 var own=false;for(var n=el.firstChild;n;n=n.nextSibling){if(n.nodeType===3&&n.textContent.trim().length>1){own=true;break}}
 if(!own||el.hasAttribute('data-vmg'))return;
 var t=pc(cs.color),b=effBg(el);if(b.img){el.setAttribute('data-vmg','0');return}
 var L1=lm(t),L2=lm(b.bg),cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
 if(cr<4.3&&L2>.45){var gold=t[0]>t[2]+50&&t[0]>=t[1];el.setAttribute('data-vmg','1');el.setAttribute('data-vmo',el.style.color||'-');el.style.setProperty('color',gold?'#8a6208':(L1>.35?'#1b2140':'#3a4468'),'important')}else el.setAttribute('data-vmg','0')}
var gq=[],gt=0;
function gwork(){var n=0;while(gq.length&&n<350){guardEl(gq.shift());n++}if(OBS)OBS.takeRecords();gt=gq.length?setTimeout(gwork,16):0}
function guardAll(root){if(get()!=='light')return;[].forEach.call(document.querySelectorAll('[data-vmg="0"]'),function(e){e.removeAttribute('data-vmg')});var r=root||document.body;if(r!==document.body&&r.nodeType===1)gq.push(r);var l=r.querySelectorAll('*');for(var i=0;i<l.length;i++)gq.push(l[i]);if(!gt)gt=setTimeout(gwork,30)}
function unguard(){[].forEach.call(document.querySelectorAll('[data-vmg],[data-vmb],[data-vmi]'),function(e){if(e.getAttribute('data-vmg')==='1'){var o=e.getAttribute('data-vmo');if(o==='-')e.style.removeProperty('color');else e.style.setProperty('color',o)}
 if(e.hasAttribute('data-vmi')){var bi=e.getAttribute('data-vmi');if(bi==='-')e.style.removeProperty('background-image');else e.style.backgroundImage=bi;e.removeAttribute('data-vmi')}
 if(e.hasAttribute('data-vmb')){var b=e.getAttribute('data-vmb');if(b==='-')e.style.removeProperty('background-color');else e.style.backgroundColor=b;e.removeAttribute('data-vmb')}e.removeAttribute('data-vmg');e.removeAttribute('data-vmo')})}
var mt=0,pend=[];
var OBS=null;
function syncGuard(n){/* runs inside the observer callback = before the browser paints, so new content never shows dark first */
 if(n.nodeType!==1||!document.body.contains(n))return;var l=n.querySelectorAll('*'),c=0;guardEl(n);for(var i=0;i<l.length;i++){if(c++<900)guardEl(l[i]);else gq.push(l[i])}if(gq.length&&!gt)gt=setTimeout(gwork,16)}
function mo(muts){if(get()!=='light')return;var list=[];muts.forEach(function(m){if(m.type==='childList'){[].forEach.call(m.addedNodes,function(n){if(n.nodeType===1)list.push(n)})}else if(m.type==='attributes'&&m.target.nodeType===1){var t=m.target;if(t.getAttribute('data-vmg')==='0')t.removeAttribute('data-vmg');list.push(t)}});
 var seen=[];list.forEach(function(n){if(seen.indexOf(n)<0){seen.push(n);syncGuard(n)}});if(OBS)OBS.takeRecords()}
document.addEventListener('velosmode',function(e){if(e.detail==='light'){guardAll(document.body)}else unguard()});
function floatBtn(){if(document.querySelector('.vrail')||document.getElementById('vm-fab'))return;var b=document.createElement('button');b.id='vm-fab';b.type='button';b.setAttribute('aria-label','Switch light or dark mode');
 b.style.cssText='position:fixed;left:10px;bottom:84px;z-index:8500;width:38px;height:38px;opacity:.92;border-radius:50%;border:1px solid #33406f;background:rgba(15,23,48,.92);color:#e8c766;font-size:18px;cursor:pointer;padding:0;box-shadow:0 6px 18px rgba(0,0,0,.3)';
 function ic(){var lt=VelosMode.get()==='light';b.textContent=lt?'🌙':'☀️';b.style.background=lt?'rgba(255,255,255,.96)':'rgba(15,23,48,.92)';b.style.color=lt?'#a67508':'#e8c766';b.style.borderColor=lt?'#d8cfb8':'#33406f'}
 b.onclick=function(){VelosMode.toggle();ic()};ic();document.body.appendChild(b)}
function rdy(){R.classList.add('vm-r')}setTimeout(rdy,1400);
function boot(){logos();setTimeout(rdy,380);floatBtn();guardAll(document.body);setTimeout(function(){guardAll(document.body)},1800);try{OBS=new MutationObserver(function(m){if(get()==='light')logos();mo(m)});OBS.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']})}catch(e){}}
document.addEventListener('velosmode',logos);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
