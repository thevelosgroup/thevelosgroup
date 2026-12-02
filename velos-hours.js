/* Velos opening hours: status maths (Uganda time, UTC+3), badges and the owner editor. */
(function(){
var DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function kam(){var d=new Date(Date.now()+3*3600e3);return{day:d.getUTCDay(),min:d.getUTCHours()*60+d.getUTCMinutes()}}
function m(t){if(!t)return null;var p=String(t).split(':');return (+p[0])*60+(+p[1])}
function fmt(t){var x=m(t);if(x==null)return '';var h=Math.floor(x/60),mm=x%60,ap=h>=12?'pm':'am';h=h%12||12;return h+(mm?':'+(mm<10?'0':'')+mm:'')+ap}
/* h = {open,close,off,closed} or undefined => treated as open (no hours set) */
function status(h){
  if(!h)return{known:false,open:true,label:''};
  if(h.closed)return{known:true,open:false,label:'Closed for now',manual:true};
  var o=m(h.open),c=m(h.close),n=kam(),off=h.off||[];
  if(o==null||c==null){return{known:true,open:off.indexOf(n.day)<0,label:off.indexOf(n.day)<0?'':'Closed today'}}
  var inOpen,dayOf=n.day;
  if(o<c){inOpen=n.min>=o&&n.min<c}
  else if(o===c){inOpen=true}
  else{ if(n.min>=o)inOpen=true; else if(n.min<c){inOpen=true;dayOf=(n.day+6)%7}else inOpen=false}
  if(inOpen&&off.indexOf(dayOf)>-1)inOpen=false;
  if(inOpen)return{known:true,open:true,label:'Open · closes '+fmt(h.close)};
  var lab=(off.indexOf(n.day)>-1)?'Closed today':'Closed · opens '+fmt(h.open);
  return{known:true,open:false,label:lab}
}
function badge(h){var s=status(h);if(!s.known||!s.label)return '';return '<span class="vh-b '+(s.open?'vh-o':'vh-c')+'">'+(s.open?'● ':'● ')+s.label+'</span>'}
function index(list){var x={};(list||[]).forEach(function(r){x[r.kind+':'+r.ref]=r});return x}
function css(){if(document.getElementById('vh-css'))return;var s=document.createElement('style');s.id='vh-css';s.textContent='.vh-b{display:inline-block;font-size:.72rem;font-weight:700;padding:2px 8px;border-radius:99px;margin-top:3px}.vh-o{background:#e6f7ec;color:#0a7a35}.vh-c{background:#fdeceb;color:#b3261e}.vh-days label{display:inline-block;margin:0 8px 6px 0}.vh-days input{width:auto!important;margin:0 3px 0 0!important}.vh-ed input[type=time]{width:auto!important;display:inline-block}';document.head.appendChild(s)}
/* Owner editor. opts: {db,kind:'food'|'partner'} */
async function editor(el,opts){
  css();var db=opts.db,kind=opts.kind,cur={};
  try{var r=await db.rpc('vendor_hours_mine',{p_kind:kind});cur=r.data||{}}catch(e){}
  var off=cur.off||[];
  var RD=kind==='rider',TT=function(h){return RD?h.replace('Opening hours','Working hours').replace('Customers see whether you are open or closed. Times are Uganda time.','Outside these hours you will not be offered new jobs. Times are Uganda time.').replace('>Opens<','>Start<').replace('>Closes<','>Finish<').replace('Days you are closed','Days you do not work').replace('Close now','Go off duty now').replace(/\(customers cannot ord[^)]*\)/,'(no new jobs until you switch back)'):h};
  el.innerHTML=TT('<div class="c vh-ed"><b>🕒 Opening hours</b><div class="m">Customers see whether you are open or closed. Times are Uganda time.</div>'
   +'<div class="row" style="margin-top:8px"><label class="m">Opens</label><input type="time" id="vh-o" value="'+(cur.open||'')+'"><label class="m">Closes</label><input type="time" id="vh-c" value="'+(cur.close||'')+'"></div>'
   +'<div class="m" style="margin-top:6px">Days you are closed</div><div class="vh-days">'+DN.map(function(d,i){return '<label><input type="checkbox" id="vh-d'+i+'"'+(off.indexOf(i)>-1?' checked':'')+'>'+d+'</label>'}).join('')+'</div>'
   +'<label style="display:block;margin:6px 0"><input type="checkbox" id="vh-f" style="width:auto;margin-right:6px"'+(cur.closed?' checked':'')+'><b>Close now</b> <span class="m">(customers cannot order until you untick this)</span></label>'
   +'<div id="vh-s" class="m"></div><button class="full" id="vh-b">Save hours</button><p id="vh-e" class="m"></p></div>');
  function paint(){var h={open:document.getElementById('vh-o').value||null,close:document.getElementById('vh-c').value||null,off:[],closed:document.getElementById('vh-f').checked};for(var i=0;i<7;i++)if(document.getElementById('vh-d'+i).checked)h.off.push(i);var s=status(h);document.getElementById('vh-s').innerHTML='Customers will see: '+(badge(h)||'<span class="m">No hours shown (always open)</span>');return h}
  el.querySelectorAll('input').forEach(function(i){i.addEventListener('change',paint)});paint();
  document.getElementById('vh-b').onclick=async function(){var h=paint(),e=document.getElementById('vh-e');
    if((h.open&&!h.close)||(!h.open&&h.close)){e.className='m bad';e.textContent='Set both opening and closing time, or leave both empty.';return}
    var r=await db.rpc('vendor_hours_set',{p_kind:kind,p_open:h.open,p_close:h.close,p_off:h.off,p_force:h.closed});
    if(r.error){e.className='m bad';e.textContent=/function|schema cache/i.test(r.error.message)?'Opening hours are being set up. Please try again shortly.':r.error.message;return}
    e.className='m';e.textContent=RD?'Saved. You will only be offered jobs during these hours.':'Saved. Customers now see your hours.'}
}
window.VelosHours={status:status,badge:badge,index:index,editor:editor,fmt:fmt,css:css};
})();
