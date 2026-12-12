/* Velos Print: kitchen tickets, customer receipts, order history, CSV, Bluetooth + Wi-Fi/USB printers.
   Works with ANY printer installed on the phone/PC (Wi-Fi, LAN, USB) through the system print dialog,
   and with Bluetooth ESC/POS thermal printers directly (Chrome on Android/Windows/Mac). */
(function(){
var K='velosPrint',BTUUID=['000018f0-0000-1000-8000-00805f9b34fb','e7810a71-73ae-499d-8c15-faa9aef0c3f2','49535343-fe7d-4ae5-8fa9-9fafd205e455','0000ff00-0000-1000-8000-00805f9b34fb','00001101-0000-1000-8000-00805f9b34fb'];
var BT={dev:null,chr:null};
function cfg(){var c={};try{c=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}return Object.assign({width:80,mode:'browser',auto:false,copies:1,kitchen:true,receipt:true},c)}
function save(c){try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ugx(n){return 'UGX '+Math.round(+n||0).toLocaleString('en-US')}
function tm(d){try{return new Date(d).toLocaleString('en-GB',{timeZone:'Africa/Kampala',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function total(o){return o.base_total!=null?o.base_total:(o.total!=null?o.total:(o.subtotal_ugx!=null?o.subtotal_ugx:(o.subtotal!=null?o.subtotal:null)))}
function itemsOf(o){return (o.items||[]).map(function(i){return{q:i.qty!=null?i.qty:(i.quantity||1),u:i.unit||'',n:i.name||i.title||''}})}

/* ---------- line model shared by HTML + ESC/POS ---------- */
/* The customer's notes field carries three things joined with " | ": chosen options ("Sides: Loaded Fries with Plantain, Fries"),
   per-dish notes ("Dish notes: Chicken: no onions") and the customer's own general note. Split them so the kitchen sees each in its place. */
function splitNotes(txt){var out={opt:{},dn:{},gen:[]};String(txt||'').split(' | ').forEach(function(seg){seg=seg.trim();if(!seg)return;
  if(/^Rider note:\s*/i.test(seg)){out.rider=(out.rider?out.rider+' · ':'')+seg.replace(/^Rider note:\s*/i,'');return}
  if(/^Sides:\s*/i.test(seg)){seg.replace(/^Sides:\s*/i,'').split(/;\s*/).forEach(function(p){var m=p.match(/^(.+?) with (.+)$/i);if(m)out.opt[m[1].trim().toLowerCase()]=m[2].trim()})}
  else if(/^Dish notes:\s*/i.test(seg)){seg.replace(/^Dish notes:\s*/i,'').split(/;\s*/).forEach(function(p){var i=p.indexOf(':');if(i>0)out.dn[p.slice(0,i).trim().toLowerCase()]=p.slice(i+1).trim()})}
  else out.gen.push(seg)});return out}
function notesHtml(txt){var sn=splitNotes(txt),h='';
  Object.keys(sn.opt).forEach(function(k){h+='<div class="m" style="margin-top:3px"><b style="color:#e8c766;font-size:11px;letter-spacing:.08em">OPTIONS</b> '+esc(k.replace(/\b\w/g,function(c){return c.toUpperCase()}))+': '+esc(sn.opt[k])+'</div>'});
  Object.keys(sn.dn).forEach(function(k){h+='<div class="m" style="margin-top:3px"><b style="color:#e8c766;font-size:11px;letter-spacing:.08em">DISH NOTE</b> '+esc(k.replace(/\b\w/g,function(c){return c.toUpperCase()}))+': <i>'+esc(sn.dn[k])+'</i></div>'});
  sn.gen.forEach(function(g){h+='<div class="m" style="margin-top:3px"><b style="color:#e8c766;font-size:11px;letter-spacing:.08em">CUSTOMER NOTE</b> '+esc(g)+'</div>'});return h}
function lines(o,biz,kind){
  var L=[],n=itemsOf(o),K=kind==='kitchen',sn=splitNotes(o.notes);
  L.push({t:'VELOS FOODS',c:1,b:1,big:1});
  if(biz&&biz!=='Velos Foods')L.push({t:biz,c:1,b:1});
  L.push({t:K?'KITCHEN TICKET':'RECEIPT',c:1});
  L.push({t:K?'=':'-'});
  L.push({t:'ORDER #'+o.order_no,b:1,big:1});
  L.push({t:tm(o.created_at||Date.now())});
  if(o.fulfilment)L.push({t:o.fulfilment==='pickup'?'PICK-UP':'DELIVERY',b:1});
  if(o.customer_first||o.customer_name)L.push({t:'Customer: '+(o.customer_first||o.customer_name)});
  L.push({t:K?'=':'-'});
  n.forEach(function(i){var key=String(i.n).trim().toLowerCase();
    L.push({t:i.q+' x '+i.n,b:1,it:1});
    if(i.u&&K)L.push({t:'('+i.u+')',ind:1});
    if(sn.opt[key])L.push({t:'Options: '+sn.opt[key],ind:1,opt:1});
    if(sn.dn[key])L.push({t:'Note: '+sn.dn[key],ind:1,nt:1})});
  if(sn.gen.length){L.push({t:'-'});L.push({t:'CUSTOMER NOTE',b:1});sn.gen.forEach(function(g){L.push({t:g})})}
  L.push({t:K?'=':'-'});
  if(!K){var t=total(o);if(t!=null)L.push({t:'Order value',r:ugx(t),b:1});if(o.payment_method)L.push({t:'Payment: '+String(o.payment_method).replace(/_/g,' ')});L.push({t:'-'});L.push({t:'Thank you!',c:1,b:1});L.push({t:'Ordered on Velos Foods',c:1});L.push({t:'thevelosgroup.com',c:1})}
  else{L.push({t:'Printed '+tm(Date.now()),c:1})}
  return L}

/* ---------- browser / system printing (Wi-Fi, LAN, USB) ---------- */
function ticketHtml(list,w){
  var body=list.map(function(l){
    if(l.t==='=')return '<hr class="d">';if(l.t==='-')return '<hr>';
    var al=l.c?'center':'left',fs=l.big?'15px':'12px';
    if(l.r)return '<div style="display:flex;justify-content:space-between;font-weight:700;font-size:12px"><span>'+esc(l.t)+'</span><span>'+esc(l.r)+'</span></div>';
    if(l.ind){var m=String(l.t).match(/^(Options|Note):\s*(.*)$/);
      if(m)return '<div class="s"><span class="lb">'+m[1].toUpperCase()+'</span> '+(l.nt?'<i>'+esc(m[2])+'</i>':esc(m[2]))+'</div>';
      return '<div class="s">'+esc(l.t)+'</div>'}
    return '<div style="font-weight:'+(l.b?700:400)+';font-size:'+(l.it?'13px':fs)+';text-align:'+al+(l.it?';margin-top:6px':'')+';letter-spacing:'+(l.big?'.02em':'0')+'">'+esc(l.t)+'</div>'}).join('');
  return '<!doctype html><html><head><meta charset="utf-8"><title>Ticket</title><style>@page{size:'+w+'mm auto;margin:0}html,body{margin:0;padding:0}body{width:'+(w-6)+'mm;padding:2mm 3mm;font:12px/1.4 "Helvetica Neue",Arial,sans-serif;color:#000;background:#fff}hr{border:0;border-top:1px solid #000;margin:6px 0}hr.d{border-top:2px solid #000}div{word-break:break-word}.s{margin:2px 0 0 14px;font-size:11.5px;line-height:1.35;padding-left:6px;border-left:2px solid #000}.lb{font-size:9.5px;font-weight:700;letter-spacing:.08em;margin-right:4px}</style></head><body>'+body+'<div style="height:8mm"></div></body></html>'}
function printHtml(html){return new Promise(function(res){
  var f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  var d=f.contentWindow.document;d.open();d.write(html);d.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){}setTimeout(function(){f.remove();res()},1500)},350)})}

/* ---------- Bluetooth ESC/POS ---------- */
function enc(list,w){
  var cols=w>=80?48:32,out=[0x1b,0x40];
  function add(s){for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);out.push(c<128?c:63)}}
  list.forEach(function(l){
    out.push(0x1b,0x61,l.c?1:0);out.push(0x1b,0x45,l.b?1:0);out.push(0x1d,0x21,l.big?0x01:0);
    if(l.t==='-'||l.t==='='){add(new Array(cols+1).join(l.t))}
    else if(l.r){var a=l.t,b=l.r,sp=Math.max(1,cols-a.length-b.length);add(a+new Array(sp+1).join(' ')+b)}
    else add((l.ind?'   ':'')+l.t);
    out.push(10)});
  out.push(0x1d,0x21,0,0x1b,0x45,0,10,10,10,0x1d,0x56,66,0);return new Uint8Array(out)}
async function btConnect(){
  if(!navigator.bluetooth)throw new Error('Bluetooth printing is not supported in this browser. Use Chrome on Android, or choose "Any installed printer".');
  if(BT.chr&&BT.dev&&BT.dev.gatt.connected)return BT.chr;
  var dev=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:BTUUID});
  var srv=await dev.gatt.connect(),chr=null,ss=await srv.getPrimaryServices();
  for(var s of ss){var cs=await s.getCharacteristics();for(var c of cs){if(c.properties.write||c.properties.writeWithoutResponse){chr=c;break}}if(chr)break}
  if(!chr)throw new Error('This Bluetooth device has no printing channel. Try another printer, or use "Any installed printer".');
  BT.dev=dev;BT.chr=chr;dev.addEventListener('gattserverdisconnected',function(){BT.chr=null});return chr}
async function btSend(bytes){var c=await btConnect();for(var i=0;i<bytes.length;i+=100){var p=bytes.slice(i,i+100);if(c.properties.writeWithoutResponse)await c.writeValueWithoutResponse(p);else await c.writeValue(p);await new Promise(function(r){setTimeout(r,25)})}}

/* ---------- public print ---------- */
async function printOne(o,biz,kind,conf){
  conf=conf||cfg();var list=lines(o,biz,kind),n=Math.max(1,+conf.copies||1);
  for(var i=0;i<n;i++){if(conf.mode==='bluetooth')await btSend(enc(list,conf.width));else await printHtml(ticketHtml(list,conf.width))}}
async function printOrder(o,biz,which){var c=cfg();try{
  if(which==='kitchen'||which==='both')await printOne(o,biz,'kitchen',c);
  if(which==='receipt'||which==='both')await printOne(o,biz,'receipt',c);
  return true}catch(e){alert(e.message||'Could not print');return false}}
/* New-order auto-print. Call with the live order list on every refresh. */
function auto(list,biz,key){var c=cfg();if(!c.auto||c.mode==='network')return;var sk=K+'_done_'+(key||'x'),d={};try{d=JSON.parse(localStorage.getItem(sk)||'{}')}catch(e){}
  var first=!Object.keys(d).length&&!localStorage.getItem(sk+'_init');
  (list||[]).filter(function(o){return o.status==='placed'||o.status==='confirmed'}).forEach(function(o){
    if(d[o.order_no])return;d[o.order_no]=1;if(first)return;
    (async function(){try{if(c.kitchen)await printOne(o,biz,'kitchen',c)}catch(e){}})()});
  try{localStorage.setItem(sk,JSON.stringify(d));localStorage.setItem(sk+'_init','1')}catch(e){}}

/* ---------- printer settings card ---------- */
function settings(el,biz){var c=cfg();
  el.innerHTML='<div class="c"><b>🖨️ Printer &amp; tickets</b><div class="m">Print a kitchen ticket for every order so the kitchen is never confused and every order is accounted for.</div>'
   +'<label class="m">How do you print?</label><select id="vp-m"><option value="browser">Any installed printer (Wi-Fi, network or USB)</option><option value="bluetooth">Bluetooth receipt printer (direct)</option><option value="network">Network printer by IP address (automatic)</option></select><div id="vp-n" style="display:none"><label class="m">Printer IP address</label><input id="vp-ip" placeholder="e.g. 192.168.1.50" inputmode="decimal"><div class="m">Network printing is done by the free <b>Velos Print Bridge</b> on one computer in the restaurant (same Wi-Fi as the printer). It prints every new order by itself, even when this page is closed. <a href="Velos-Print-Bridge.zip" style="color:var(--gold)" download>⬇ Download Velos Print Bridge</a> (setup steps are inside the zip).</div></div>'
   +'<label class="m">Paper width</label><select id="vp-w"><option value="80">80 mm (standard kitchen printer)</option><option value="58">58 mm (small)</option></select>'
   +'<label class="m">Copies of each ticket</label><select id="vp-c"><option>1</option><option>2</option><option>3</option></select>'
   +'<label style="display:block;margin:8px 0"><input type="checkbox" id="vp-a" style="width:auto;margin-right:6px"> <b>Auto-print kitchen ticket</b> when a new order arrives</label>'
   +'<div class="row"><button id="vp-t" class="g">Print a test ticket</button><button id="vp-b" class="g" style="display:none">Connect Bluetooth printer</button></div><p class="m" id="vp-e"></p>'
   +'<details><summary class="m" style="cursor:pointer">How to connect a Wi-Fi / network printer</summary><div class="m" style="margin-top:6px"><b>1.</b> Put the printer on the same Wi-Fi as your phone or computer.<br><b>2.</b> Add it in your device settings (Android: Settings → Connected devices → Printing; Windows: Printers &amp; scanners → Add; iPhone: AirPrint printers appear automatically).<br><b>3.</b> Choose "Any installed printer" above and press "Print a test ticket". Pick your printer once.<br><b>4.</b> For silent auto-printing on a computer, start Chrome with <code>--kiosk-printing</code> so it prints without asking each time.<br>Bluetooth thermal printers (58/80 mm) can print directly with no dialog: choose Bluetooth, then Connect.</div></details></div>';
  function g(i){return el.querySelector('#'+i)}
  g('vp-m').value=c.mode;g('vp-w').value=c.width;g('vp-c').value=c.copies;g('vp-a').checked=!!c.auto;g('vp-ip').value=c.ip||'';g('vp-ip').onchange=function(){sync()};
  function sync(){var n=cfg();n.mode=g('vp-m').value;n.width=+g('vp-w').value;n.copies=+g('vp-c').value;n.auto=g('vp-a').checked;n.ip=g('vp-ip').value.trim();save(n);g('vp-b').style.display=n.mode==='bluetooth'?'':'none';g('vp-n').style.display=n.mode==='network'?'':'none';g('vp-a').parentNode.style.display=n.mode==='network'?'none':''}
  ['vp-m','vp-w','vp-c','vp-a'].forEach(function(i){g(i).onchange=sync});sync();
  g('vp-t').onclick=async function(){if(cfg().mode==='network'){g('vp-e').innerHTML='Network printers are tested from the Velos Print Bridge, not from this page. On the restaurant computer: <b>1)</b> install Node.js from nodejs.org, <b>2)</b> right-click the downloaded zip → Extract All, <b>3)</b> open the new folder and double-click <b>Test-Printer.bat</b>. Full steps are in READ-ME.txt inside the zip.';return}g('vp-e').textContent='Sending…';var ok=await printOrder({order_no:'TEST',created_at:Date.now(),items:[{qty:2,name:'Sample dish',unit:'plate'},{qty:1,name:'Fresh juice',unit:'glass'}],customer_first:'Test',base_total:25000,fulfilment:'delivery',prep_minutes:20,notes:'This is a test ticket'},biz,'both');g('vp-e').textContent=ok?'Sent to printer.':''};
  g('vp-b').onclick=async function(){try{await btConnect();g('vp-e').textContent='Connected to '+(BT.dev&&BT.dev.name||'printer')+'.'}catch(e){g('vp-e').textContent=e.message}}}

/* ---------- order history ---------- */
function csv(rows){return rows.map(function(r){return r.map(function(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')}).join('\n')}
function history(el,opts){
  var all=[],F={range:'7',status:''},biz=opts.biz;
  el.innerHTML='<div class="c"><b>🧾 Order records</b><div class="m">Every order with its items, status and value. Reprint tickets or export for your stock and accounts.</div><div class="row" style="margin-top:6px"><select id="vh2-r" style="flex:1"><option value="1">Today</option><option value="7" selected>Last 7 days</option><option value="30">Last 30 days</option><option value="0">All records</option></select><select id="vh2-s" style="flex:1"><option value="">All statuses</option><option value="done">Completed</option><option value="open">In progress</option><option value="bad">Cancelled / rejected</option></select><button id="vh2-x" class="g">⬇ CSV</button></div></div><div id="vh2-t"></div><div id="vh2-l"></div>';
  var done=['delivered','collected','completed'],bad=['cancelled','rejected'];
  function rows(){var now=Date.now(),days=+el.querySelector('#vh2-r').value,s=el.querySelector('#vh2-s').value;
    var start=days===1?(function(){var d=new Date(Date.now()+3*3600e3);d.setUTCHours(0,0,0,0);return d.getTime()-3*3600e3})():now-days*864e5;
    return all.filter(function(o){var t=new Date(o.created_at).getTime();if(days&&t<start)return false;if(s==='done')return done.indexOf(o.status)>-1;if(s==='bad')return bad.indexOf(o.status)>-1;if(s==='open')return done.indexOf(o.status)<0&&bad.indexOf(o.status)<0;return true}).sort(function(a,b){return new Date(b.created_at)-new Date(a.created_at)})}
  function draw(){var R=rows(),sold={},val=0,dn=0;R.forEach(function(o){if(done.indexOf(o.status)>-1){dn++;val+=+total(o)||0;itemsOf(o).forEach(function(i){var k=i.n+(i.u?' ('+i.u+')':'');sold[k]=(sold[k]||0)+(+i.q||0)})}});
    var top=Object.keys(sold).sort(function(a,b){return sold[b]-sold[a]}).slice(0,12);
    el.querySelector('#vh2-t').innerHTML='<div class="stats"><div class="c stat"><b>'+R.length+'</b><span class="m">Orders</span></div><div class="c stat"><b>'+dn+'</b><span class="m">Completed</span></div><div class="c stat"><b>'+ugx(val)+'</b><span class="m">Completed value</span></div></div>'+(top.length?'<div class="c"><b>Items sold (completed orders)</b>'+top.map(function(k){return '<div class="row"><span>'+esc(k)+'</span><b>'+sold[k]+'</b></div>'}).join('')+'</div>':'');
    el.querySelector('#vh2-l').innerHTML=R.length?R.map(function(o){return '<div class="c"><div class="row"><b>#'+o.order_no+'</b><span class="pill">'+esc(String(o.status).replace(/_/g,' '))+'</span></div><div class="m">'+tm(o.created_at)+((o.customer_first||o.customer_name)?' · '+esc(o.customer_first||o.customer_name):'')+(total(o)!=null?' · '+ugx(total(o)):'')+'</div><div style="margin:4px 0">'+itemsOf(o).map(function(i){return esc(i.q+' × '+i.n)}).join('<br>')+'</div><div class="row"><button class="g" data-k="kitchen" data-n="'+o.order_no+'">🖨 Kitchen ticket</button><button class="g" data-k="receipt" data-n="'+o.order_no+'">🧾 Receipt</button></div></div>'}).join(''):'<div class="c m">No orders in this period.</div>';
    el.querySelectorAll('#vh2-l button').forEach(function(b){b.onclick=function(){var o=all.filter(function(x){return String(x.order_no)===b.getAttribute('data-n')})[0];if(o)printOrder(o,biz,b.getAttribute('data-k'))}})}
  el.querySelector('#vh2-r').onchange=draw;el.querySelector('#vh2-s').onchange=draw;
  el.querySelector('#vh2-x').onclick=function(){var R=rows(),data=[['Order','Date','Status','Customer','Type','Payment','Items','Value (UGX)']].concat(R.map(function(o){return [o.order_no,new Date(o.created_at).toISOString(),o.status,o.customer_first||o.customer_name||'',o.fulfilment||'',o.payment_method||'',itemsOf(o).map(function(i){return i.q+' x '+i.n}).join('; '),total(o)==null?'':total(o)]}));
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv(data)],{type:'text/csv'}));a.download='orders-'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();a.remove()};
  return Promise.resolve(opts.load()).then(function(l){all=l||[];draw()})}


function ugxF(n){return 'UGX '+Math.round(n||0).toLocaleString('en-US')}
function rollHtml(kind,o,w){
  var T={receipt:'RECEIPT',quotation:'QUOTATION',invoice:'INVOICE'}[kind]||'RECEIPT',P={receipt:'RC',quotation:'QT',invoice:'INV'}[kind]||'RC';
  var sub=(o.lines||[]).reduce(function(a,l){return a+l.price*l.qty},0),del=o.mode==='pickup'?0:(o.delivery||0),tot=sub+del,paid=Math.min(o.paid||0,tot),d=new Date(o.date||Date.now());
  var ds=d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})+' '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  var r=function(a,b,bold){return '<div style="display:flex;justify-content:space-between;gap:8px'+(bold?';font-weight:700':'')+'"><span>'+a+'</span><span style="white-space:nowrap">'+b+'</span></div>'};
  var h='<div style="text-align:center"><div style="font-size:17px;font-weight:800;letter-spacing:.04em">THE VELOS GROUP</div><div style="font-size:10.5px">Anything. Anywhere. Precisely.</div><div style="font-size:10.5px">Uganda &middot; thevelosgroup.com</div></div><hr class="d">'
   +'<div style="text-align:center;font-size:16px;font-weight:800;letter-spacing:.12em">'+T+'</div><div style="text-align:center;font-size:11px">No. '+P+'-'+esc(o.no)+'<br>'+esc(ds)+'</div><hr>'
   +'<div><b>'+esc((o.customer&&o.customer.name)||'Customer')+'</b></div>'+(o.customer&&o.customer.phone?'<div>'+esc(o.customer.phone)+'</div>':'')+(o.mode!=='pickup'&&o.customer&&o.customer.address?'<div style="font-size:11px">Deliver to: '+esc(o.customer.address)+'</div>':'')
   +'<div style="font-size:11px">Order #'+esc(o.no)+' &middot; '+esc(o.store||'Velos')+'</div><hr>';
  (o.lines||[]).forEach(function(l){h+='<div style="margin:3px 0"><div>'+esc(l.name)+'</div>'+r(l.qty+(l.unit?' '+l.unit:'')+' x '+ugxF(l.price),ugxF(l.price*l.qty))+'</div>'});
  h+='<hr>'+r('Items',ugxF(sub))+(del?r('Delivery'+(o.km?' ('+o.km+' km)':''),ugxF(del)):'')+'<hr class="d">'+r(kind==='quotation'?'TOTAL QUOTED':'TOTAL',ugxF(tot),true);
  if(kind==='receipt'){h+=r('Amount paid',ugxF(paid))+(tot-paid>0?r('Balance due',ugxF(tot-paid),true):'')}
  if(kind==='invoice'){h+=r('Amount due',ugxF(tot-paid),true)}
  if(o.method)h+='<div style="font-size:11px;margin-top:4px">Payment: '+esc(o.method)+'</div>';
  h+='<hr>';
  if(kind==='quotation')h+='<div style="font-size:10.5px;text-align:center">Valid for 7 days. Prices in Uganda Shillings. Goods subject to availability.</div>';
  else h+='<div style="margin-top:16px;border-top:1px solid #000;font-size:10.5px;padding-top:2px">Goods received in good order by (name and signature)</div><div style="margin-top:14px;border-top:1px solid #000;font-size:10.5px;padding-top:2px">Date</div>';
  h+='<div style="text-align:center;font-size:10.5px;margin-top:10px">Thank you for choosing The Velos Group<br>support@thevelosgroup.com</div>';
  return '<!doctype html><html><head><meta charset="utf-8"><title>'+T+'</title><style>@page{size:'+w+'mm auto;margin:0}html,body{margin:0;padding:0}body{width:'+(w-6)+'mm;padding:2mm 3mm;font:12px/1.4 "Helvetica Neue",Arial,sans-serif;color:#000;background:#fff}hr{border:0;border-top:1px solid #000;margin:6px 0}hr.d{border-top:2px solid #000}div{word-break:break-word}</style></head><body>'+h+'<div style="height:10mm"></div></body></html>'}
function roll(kind,o){return printHtml(rollHtml(kind,o,cfg().width||80))}
window.VelosPrint={cfg:cfg,roll:roll,rollHtml:rollHtml,printOrder:printOrder,auto:auto,settings:settings,history:history,lines:lines,notesHtml:notesHtml,html:function(o,b,k,w){return ticketHtml(lines(o,b,k),w||80)}};
})();
