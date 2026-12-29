/* Velos Print Bridge v2 - settings come from the restaurant account (Setup tab in the Velos dashboard).
   Downloaded fresh from thevelosgroup.com each time it starts, so it updates itself. Needs Node.js 18+. */
const fs=require('fs'),net=require('net'),path=require('path');
const DIR=process.env.VELOS_DIR||__dirname,CFG=path.join(DIR,'bridge-config.json'),DONE=path.join(DIR,'printed.json');
const SUPA='https://ptmedfjkapzqxltntynf.supabase.co',KEY='sb_publishable_LlKhxab2IeWTKm3Ojy3S2Q_rGO6jp7u';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const log=m=>console.log('['+new Date().toLocaleTimeString()+'] '+m);
function load(f,d){try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return d}}
function tm(d){return new Date(d).toLocaleString('en-GB',{timeZone:'Africa/Kampala',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}
function lines(o,biz){const L=[];L.push({t:'VELOS FOODS',c:1,b:1,big:1});if(biz)L.push({t:biz,c:1,b:1});L.push({t:'KITCHEN TICKET',c:1,b:1});L.push({t:'='});
 L.push({t:'ORDER #'+o.order_no,b:1,big:1});L.push({t:tm(o.created_at||Date.now())});
 if(o.fulfilment)L.push({t:o.fulfilment==='pickup'?'PICK-UP':'DELIVERY',b:1});
 if(o.customer_first)L.push({t:'Customer: '+o.customer_first,b:1});L.push({t:'='});
 (o.items||[]).forEach(i=>{L.push({t:(i.qty!=null?i.qty:1)+' x '+(i.name||''),b:1,big:1});if(i.unit)L.push({t:'     ('+i.unit+')'})});
 if(o.notes){L.push({t:'-'});L.push({t:'NOTE: '+o.notes,b:1})}
 L.push({t:'='});L.push({t:'Printed '+tm(Date.now()),c:1});return L}
function enc(list,w){const cols=w>=80?48:32,out=[0x1b,0x40];const add=s=>{for(const ch of s){const c=ch.charCodeAt(0);out.push(c<128?c:63)}};
 for(const l of list){out.push(0x1b,0x61,l.c?1:0,0x1b,0x45,l.b?1:0,0x1d,0x21,l.big?0x11:0);
  if(l.t==='-'||l.t==='=')add(l.t.repeat(cols));else add(l.t);out.push(10)}
 out.push(0x1d,0x21,0,0x1b,0x45,0,10,10,10,0x1d,0x56,66,0);return Buffer.from(out)}
function send(ip,port,buf){return new Promise((res,rej)=>{const s=net.createConnection({host:ip,port:+port||9100},()=>{s.write(buf,()=>{setTimeout(()=>{s.end();res()},400)})});s.setTimeout(8000,()=>{s.destroy();rej(new Error('Printer did not answer at '+ip))});s.on('error',rej)})}
let tok=null;
async function login(c){const r=await fetch(SUPA+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:c.email,password:c.password})});const j=await r.json();if(!r.ok)throw new Error(j.error_description||j.msg||'Login failed');tok=j.access_token}
async function rpc(c,name,body){for(let k=0;k<2;k++){if(!tok)await login(c);const r=await fetch(SUPA+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify(body||{})});if(r.status===401){tok=null;continue}const j=await r.json();if(!r.ok)throw new Error(j.message||'Request failed');return j}throw new Error('Not signed in')}

(async()=>{
 const c=load(CFG,null);
 if(!c||!c.email){log('Not set up yet. Run Install-Velos-Print.bat first.');process.exit(1)}
 try{await login(c)}catch(e){log('Login problem: '+e.message+'. Run Install-Velos-Print.bat again to enter your password.');process.exit(1)}
 if(process.argv.includes('--login')){log('Login OK.');process.exit(0)}
 if(c.role==='admin'){log('Velos ADMIN printing is running. Documents sent from the admin panel print here. Keep this window open.');let lp=0;
  for(;;){try{if(Date.now()-lp>55000){lp=Date.now()}
    const j=await rpc(c,'admin_print_next');
    if(j&&j.id){try{for(let i=0;i<(j.copies||1);i++)await send(j.ip,j.port,enc(j.lines,+j.width));await rpc(c,'admin_print_done',{p_id:j.id,p_ok:true,p_msg:'Printed'});log('Printed document job #'+j.id)}catch(e){log('Could not print job #'+j.id+': '+e.message+' (will retry)');try{await rpc(c,'admin_print_done',{p_id:j.id,p_ok:false,p_msg:'Printer not reachable at '+j.ip})}catch(z){}await sleep(8000)}continue}
   }catch(e){log('Waiting... '+e.message)}
   await sleep(3000)}}
 let me={};try{me=await rpc(c,'vendor_me')||{}}catch(e){}
 const biz=me.name||'';let done=load(DONE,null),first=!done;done=done||{};
 let S={},lastSet=0,lastPing=0,lastTest=null,msg='Running';
 async function pull(){try{const r=await rpc(c,'vendor_settings_get');S=(r&&r.settings)||{};if(lastTest===null)lastTest=S.test_at||0;lastSet=Date.now()}catch(e){log('Could not read settings: '+e.message+' (using the last ones)')}}
 function cur(){const ip=(S.mode==='network'&&S.ip)?S.ip:(c.ip||''),port=+(S.port||c.port||9100),w=+(S.width||c.width||80),copies=Math.min(3,Math.max(1,+(S.copies||1)));return {ip,port,w,copies,on:S.autoprint!==false&&S.mode!=='none'&&!(S.mode&&S.mode!=='network'&&!c.ip)}}
 await pull();
 const k0=cur();log('Connected'+(biz?' as '+biz:'')+'. Printer '+(k0.ip||'NOT SET YET - open the Setup tab in your Velos dashboard')+'. Keep this window open.');
 if(process.argv.includes('--test')){const k=cur();if(!k.ip){log('No printer IP set.');process.exit(1)}await send(k.ip,k.port,enc(lines({order_no:'TEST',created_at:Date.now(),items:[{qty:2,name:'Sample dish',unit:'plate'}],customer_first:'Test'},biz),k.w));log('Test ticket sent.');process.exit(0)}
 for(;;){
  if(Date.now()-lastSet>45000)await pull();
  const k=cur();
  if(Date.now()-lastPing>55000){lastPing=Date.now();try{await rpc(c,'vendor_bridge_ping',{p_msg:msg})}catch(e){}}
  if(S.test_at&&S.test_at!==lastTest){lastTest=S.test_at;if(k.ip){try{await send(k.ip,k.port,enc(lines({order_no:'TEST',created_at:Date.now(),items:[{qty:2,name:'Sample dish',unit:'plate'},{qty:1,name:'Fresh juice',unit:'glass'}],customer_first:'Test'},biz),k.w));log('Test ticket printed (asked from the app).');msg='Test ticket printed'}catch(e){log('Test failed: '+e.message);msg='Printer not reachable at '+k.ip}}}
  try{const L=await rpc(c,'vendor_orders');
   for(const o of (L||[]).filter(x=>x.status==='placed'||x.status==='confirmed').sort((a,b)=>a.order_no-b.order_no)){
    if(done[o.order_no])continue;
    if(first||!k.on||!k.ip){done[o.order_no]=1;continue}
    try{for(let i=0;i<k.copies;i++)await send(k.ip,k.port,enc(lines(o,biz),k.w));done[o.order_no]=1;log('Printed order #'+o.order_no);msg='Last print: order #'+o.order_no}catch(e){log('Could not print #'+o.order_no+': '+e.message+' (will retry)');msg='Printer not reachable at '+k.ip}}
   first=false;fs.writeFileSync(DONE,JSON.stringify(done))}catch(e){log('Waiting... '+e.message)}
  await sleep(5000)}
})();
