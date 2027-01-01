/* Velos pricing choice: commission OR +10% on listed prices. Used at registration (restaurants, partners, hotels). */
(function(){
  var P = window.VelosPricing = {};
  P.html = function(o){
    o = o || {}; var pct = o.pct || 'the commission stated for your business';
    var card = function(v, t, d, b){ return '<label class="vpc" id="vpc-' + v + '"><input type="radio" name="vpm" value="' + v + '" onchange="VelosPricing.sync()"><span><b>' + t + '</b><small>' + d + '</small><em>' + b + '</em></span></label>'; };
    var isR = o.kind === 'restaurant';
    var cards = isR
      ? card('commission', 'Yes, I absorb the 15% commission', 'Velos takes 15% of each completed order. Your menu prices stay exactly the same on Velos as in your restaurant. Customers get free delivery within 4 km and no extra charge on their order, which brings you more orders.', 'Same prices as your restaurant, more orders every day')
        + card('discuss', 'I would like to talk to Velos first', 'Tick this if you want to discuss the commission before you start. Your application is still sent and our team will call you.', 'We will contact you')
      : card('commission', 'Absorb the 20% commission', 'Your prices stay exactly as you set them. Velos takes 20% of each completed order.', 'Customers see your prices, no increase')
        + card('markup', 'Share it: prices +10% and 10% commission', 'Customers see every price +10%. Velos also takes 10% of the price you set. You keep 90% of your own prices.', 'Customers pay a little more, you keep more');
    return '<style>.vpw{margin:12px 0}.vpw h3{margin:0 0 4px;font-size:16px}.vpw .m{font-size:13px;opacity:.8;margin:0 0 8px}'
      + '.vpc{display:flex;gap:10px;align-items:flex-start;border:1.5px solid var(--line,rgba(255,255,255,.18));border-radius:12px;padding:12px;margin:8px 0;cursor:pointer;background:var(--card,rgba(255,255,255,.04))}'
      + '.vpc input{margin-top:4px;width:auto;flex:none}.vpc span{display:block;flex:1}.vpc b{display:block;font-size:15px}.vpc small{display:block;font-size:13px;opacity:.85;margin-top:3px;line-height:1.4}'
      + '.vpc em{display:block;font-style:normal;font-size:12px;margin-top:6px;color:var(--gold,#d4a73a);font-weight:600}.vpc.on{border-color:var(--gold,#d4a73a);box-shadow:0 0 0 2px rgba(212,167,58,.25)}</style>'
      + '<div class="vpw"><h3>' + (isR ? 'Do you agree to the 15% commission? *' : 'How do you want to work with Velos? *') + '</h3><p class="m">Choose one. You can ask Velos to review this later.</p>'
      + cards
      + '<p id="vpe" class="m" style="color:#e66"></p></div>';
  };
  P.get = function(){ var r = document.querySelector('input[name=vpm]:checked'); return r ? r.value : ''; };
  P.sync = function(){ ['commission', 'markup', 'discuss'].forEach(function(v){ var e = document.getElementById('vpc-' + v); if(e) e.className = 'vpc' + (e.querySelector('input').checked ? ' on' : ''); }); };
  P.need = function(){ if(P.get()) return false; var e = document.getElementById('vpe'); if(e) e.textContent = 'Please choose how you want to work with Velos.'; var w = document.querySelector('.vpw'); if(w && w.scrollIntoView) w.scrollIntoView({block:'center'}); return true; };
  P.save = async function(db, kind, model){
    model = model || P.get(); if(!model) return; if(model === 'discuss') return true;
    for(var i = 0; i < 3; i++){ try{ var r = await db.rpc('choose_pricing_model', {p_kind:kind, p_model:model}); if(!r.error) return true; }catch(e){} await new Promise(function(z){ setTimeout(z, 600); }); }
    return false;
  };
  P.note = async function(db){
    try{ var r = await db.rpc('my_pricing_model'); var d = r.data || {}; if(!d.model || d.model === 'legacy') return '';
      return '<div class="c"><b>Your pricing option: ' + (d.model === 'markup' ? 'Prices +' + d.markup + '% and ' + d.commission + '% commission' : 'Commission ' + (d.commission != null ? d.commission + '%' : '')) + '</b><p class="m">' + (d.model === 'markup'
        ? 'Customers see your prices plus ' + d.markup + '%. Velos takes ' + d.commission + '% of the price you set.'
        : 'Customers see your prices exactly as you set them. Velos takes its commission from each completed order.') + '</p></div>'; }catch(e){ return ''; }
  };
})();
