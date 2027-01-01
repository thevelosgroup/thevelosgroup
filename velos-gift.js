/* Velos Gift: ordering for someone else. The receiver gets a private tracking link (normal) or a reveal link (surprise). */
(function(W){
  var memo = {};
  function S(){ return W.VELOS_SUPABASE; }
  function rpc(n, b){ var s = S(); return fetch(s.url + '/rest/v1/rpc/' + n, {method:'POST', headers:{apikey:s.key, 'Content-Type':'application/json'}, body:JSON.stringify(b)}).then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error(j.message || 'Request failed'); return j; }); }); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function url(t){ return location.origin + '/gift-track.html?t=' + t; }
  function wa(phone, text){ var d = String(phone || '').replace(/\D/g, ''); if(/^0/.test(d)) d = '256' + d.slice(1); return 'https://wa.me/' + d + '?text=' + encodeURIComponent(text); }
  function css(){ if(document.getElementById('vg-css')) return; var s = document.createElement('style'); s.id = 'vg-css';
    s.textContent = '.vg{border:1px solid #e8c766;border-radius:14px;padding:14px;margin:12px 0;background:rgba(232,199,102,.08);color:#f4f1ea;text-align:left}.vg b{color:#e8c766}.vg p{margin:6px 0;font-size:14px;line-height:1.45;opacity:.92}.vg .vgb{display:block;text-align:center;text-decoration:none;font:700 15px inherit;font-family:inherit;padding:12px;border-radius:12px;margin-top:8px;border:0;width:100%;cursor:pointer;background:#e8c766;color:#0b1230}.vg .vgb.g{background:none;border:1px solid #e8c766;color:#e8c766}';
    document.head.appendChild(s); }
  function html(info, sender){
    var n = esc(info.recipient), l = url(info.token);
    if(info.auto){
      if(info.mode === 'surprise') return '<div class="vg"><b>🎁 Surprise booked for ' + n + '</b><p>Velos has told ' + n + ' that a delivery is coming, without saying who it is from or what it is. Our rider will call them shortly before arriving.</p><p>Once it is delivered, Velos sends the reveal message automatically, so they see it was you.</p></div>';
      return '<div class="vg"><b>🎁 Ordered for ' + n + '</b><p>Velos has sent ' + n + ' a WhatsApp message from our official number with a private link to follow this order from preparation to delivery and see it came from you.</p><button class="vgb g" type="button" data-cp="' + esc(l) + '">Copy the link</button></div>';
    }
    if(info.mode === 'surprise'){
      var t2 = 'Surprise! 🎁 ' + (info.sender || sender || 'Someone special') + ' sent you something special. See who it is: ' + l;
      return '<div class="vg"><b>🎁 Surprise booked for ' + n + '</b><p>' + n + ' will not be told who it is from or what it is. Our rider will call them shortly before arriving. You can follow everything below.</p><p>After it is delivered, send them the reveal link so they can see it was you.</p><a class="vgb g" target="_blank" rel="noopener" href="' + wa(info.recipient_phone, t2) + '">Send the reveal on WhatsApp (after delivery)</a></div>';
    }
    var t1 = 'Hello ' + info.recipient + '! ' + (info.sender || sender || 'A friend') + ' has ordered something for you on Velos. Follow it from preparation to delivery here: ' + l;
    return '<div class="vg"><b>🎁 Ordered for ' + n + '</b><p>Send ' + n + ' a private link so they can follow this order from preparation to delivery and see it came from you.</p><a class="vgb" target="_blank" rel="noopener" href="' + wa(info.recipient_phone, t1) + '">Send ' + n + ' the tracking link on WhatsApp</a><button class="vgb g" type="button" data-cp="' + esc(l) + '">Copy link</button></div>';
  }
  W.VelosGift = {
    attach: function(kind, no, phone, name, rc){
      if(!rc || !rc.on) return Promise.resolve(null);
      return rpc('gift_attach', {p_kind:kind, p_order_no:String(no), p_buyer_phone:phone, p_sender_name:name, p_recipient_name:rc.name, p_recipient_phone:rc.phone, p_mode:rc.surprise ? 'surprise' : 'normal', p_message:rc.msg || ''})
        .catch(function(){ return null; });
    },
    mount: function(el, kind, no, phone){
      if(!el) return; var k = kind + ':' + no;
      if(!memo[k] || memo[k].miss) memo[k] = rpc('gift_info', {p_kind:kind, p_order_no:String(no), p_phone:phone}).then(function(i){ return i || {miss:true}; }).catch(function(){ return {miss:true}; });
      memo[k].then(function(i){
        if(!i || i.miss){ delete memo[k]; return; }
        css(); el.innerHTML = html(i);
        var c = el.querySelector('[data-cp]'); if(c) c.onclick = function(){ var v = c.getAttribute('data-cp'); try{ navigator.clipboard.writeText(v).then(function(){ c.textContent = 'Link copied ✓'; }); }catch(e){ c.textContent = v; } };
      });
    }
  };
})(window);
