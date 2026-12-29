/* Velos Places: find any address, area or landmark by typing, like Google Maps, with live suggestions.
   Works for ordering for someone else: type their area (for example "Bukoto, Kampala"), paste a location link they shared, or type coordinates.
   - With a Google Maps key in velos-maps-config.js (velos-maps-config.js) it uses Google Places (best accuracy).
   - Without a key it uses OpenStreetMap data (free) with Kampala-first ranking.
   VelosPlaces.attach(inputEl, {onPick:function(lat, lng, label){}, center:[lat,lng]})      VelosPlaces.search(q)->Promise<[{label,sub,lat,lng}]>
   VelosPlaces.parse(text)->{lat,lng}|null      VelosPlaces.reverse(lat,lng)->Promise<string>      VelosPlaces.receiver(containerEl)->{get():{name,phone,on}} */
(function(W, D){
  var KLA = [0.3476, 32.5825], BBOX = '29.4,-1.6,35.1,4.4';
  var CSS = '.vpl{position:relative}.vpl-dd{position:relative!important;left:auto!important;right:auto!important;top:auto!important;display:block;z-index:5;background:#0b1226!important;border:1.5px solid #e8c766!important;border-radius:12px;margin:6px 0 8px!important;box-shadow:0 10px 26px rgba(0,0,0,.5);max-height:min(46vh,340px);overflow-y:auto;-webkit-overflow-scrolling:touch}'
    + '.vpl-dd div{display:block!important;width:auto!important;margin:0!important;padding:13px 14px!important;border-bottom:1px solid #1c2750;cursor:pointer;font-size:16px!important;line-height:1.35!important;color:#f4f1ea!important;background:transparent;white-space:normal!important;word-break:break-word}.vpl-dd div:last-child{border:0}.vpl-dd div:hover,.vpl-dd div.on{background:#16224b}.vpl-dd small{display:block;color:#b9c6ee!important;font-size:13.5px!important;margin-top:3px}'
    + '.vpl-dd .vh{cursor:default;color:#9fb0e0;font-size:12.5px}.vpl-dd .vh:hover{background:transparent}.vpl-rc{border:1px dashed #3a4a85;border-radius:12px;padding:10px;margin:8px 0}.vpl-rc label{display:flex;gap:8px;align-items:center;font-size:14px;color:#e8c766}.vpl-rc input[type=checkbox]{width:auto;margin:0}';
  function css(){ if(D.getElementById('vpl-css')) return; var s = D.createElement('style'); s.id = 'vpl-css'; s.textContent = CSS; D.head.appendChild(s); }
  function key(){ return W.VELOS_MAPS_KEY || (W.VELOS_SITE && W.VELOS_SITE.googleMapsKey) || ''; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function ok(a, b){ return isFinite(a) && isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180 && !(a === 0 && b === 0); }

  /* shared links and coordinates (WhatsApp / Google Maps locations) */
  function parse(t){ t = decodeURIComponent(String(t || '').trim()).replace(/\+/g, ' '); var m;
    if((m = t.match(/^\s*(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{1,3}\.\d+)\s*$/)) && ok(+m[1], +m[2])) return {lat:+m[1], lng:+m[2]};
    if(!/https?:\/\/|maps|goo\.gl/i.test(t)) return null;
    var pats = [/[?&](?:q|ll|query|destination|center)=(-?\d{1,2}\.\d+)[,%2C\s]+(-?\d{1,3}\.\d+)/i, /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/, /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/, /\/place\/(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/, /[\/=](-?\d{1,2}\.\d{3,}),(-?\d{1,3}\.\d{3,})/];
    for(var i = 0; i < pats.length; i++){ m = t.match(pats[i]); if(m && ok(+m[1], +m[2])) return {lat:+m[1], lng:+m[2]}; }
    return null; }

  var lastErr = '';
  function j(url, opt){ return fetch(url, opt).then(function(r){ if(!r.ok) return r.text().then(function(t){ var m = ''; try { var e = JSON.parse(t).error || {}; m = (e.status || ('http ' + r.status)) + ': ' + (e.message || ''); } catch(x){ m = 'http ' + r.status; } throw new Error(m); }); return r.json(); }); }
  function uniq(list){ var seen = {}, out = []; list.forEach(function(x){ var k = (x.label + '|' + (x.pid || (isFinite(x.lat) ? x.lat.toFixed(3) + '|' + x.lng.toFixed(3) : x.sub || ''))).toLowerCase(); if(!seen[k]){ seen[k] = 1; out.push(x); } }); return out; }
  function kmTo(c, x){ var dx = (x.lng - c[1]) * 111 * Math.cos(c[0] * Math.PI / 180), dy = (x.lat - c[0]) * 111; return Math.sqrt(dx * dx + dy * dy); }

  var SESS = '';
  function newSess(){ SESS = (Date.now().toString(36) + Math.random().toString(36).slice(2, 12)); return SESS; }
  function google(q, c){ var K = key(); if(!K) return Promise.reject(); if(!SESS) newSess();
    return j('https://places.googleapis.com/v1/places:autocomplete', {method:'POST', headers:{'Content-Type':'application/json', 'X-Goog-Api-Key':K, 'X-Goog-FieldMask':'suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat'},
      body:JSON.stringify({input:q, sessionToken:SESS, includedRegionCodes:['ug', 'ke', 'rw', 'tz'], locationBias:{circle:{center:{latitude:c[0], longitude:c[1]}, radius:40000}}})}).then(function(r){
      return (r.suggestions || []).filter(function(s){ return s.placePrediction; }).slice(0, 6).map(function(s){ var p = s.placePrediction, f = p.structuredFormat || {}; return {label:(f.mainText && f.mainText.text) || '', sub:(f.secondaryText && f.secondaryText.text) || '', pid:p.placeId}; }); }); }
  function googleDetail(pid){ var st = SESS; SESS = ''; return j('https://places.googleapis.com/v1/places/' + encodeURIComponent(pid) + (st ? '?sessionToken=' + encodeURIComponent(st) : ''), {headers:{'X-Goog-Api-Key':key(), 'X-Goog-FieldMask':'location,displayName,formattedAddress'}}).then(function(r){ return {lat:r.location.latitude, lng:r.location.longitude, label:(r.displayName && r.displayName.text) || '', sub:r.formattedAddress || ''}; }); }
  function photon(q, c){ return j('https://photon.komoot.io/api/?limit=8&lang=en&bbox=' + BBOX + '&lat=' + c[0] + '&lon=' + c[1] + '&q=' + encodeURIComponent(q)).then(function(r){
    return (r.features || []).map(function(f){ var p = f.properties || {}, g = f.geometry && f.geometry.coordinates; if(!g) return null; var name = p.name || [p.housenumber, p.street].filter(Boolean).join(' ') || p.suburb || p.district || p.city || '';
      var sub = [p.street && p.name ? p.street : '', p.suburb || p.district, p.city || p.county, p.country].filter(Boolean).join(', '); return name ? {label:name, sub:sub, lat:g[1], lng:g[0]} : null; }).filter(Boolean); }); }
  function nomi(q, c){ return j('https://nominatim.openstreetmap.org/search?format=json&limit=6&addressdetails=1&countrycodes=ug,ke,tz,rw,bi,ss,cd&viewbox=32.35,0.55,32.85,0.05&q=' + encodeURIComponent(q)).then(function(r){
    return (r || []).map(function(x){ var a = x.address || {}, parts = (x.display_name || '').split(','); return {label:parts[0].trim(), sub:parts.slice(1, 4).join(',').trim(), lat:+x.lat, lng:+x.lon}; }); }); }

  function search(q, center, ctx){ q = String(q || '').trim(); var c = center || KLA; ctx = String(ctx || '').split(',')[0].trim(); if(q.length < 2) return Promise.resolve([]);
    var p = parse(q); if(p) return Promise.resolve([{label:'Shared location', sub:p.lat.toFixed(5) + ', ' + p.lng.toFixed(5), lat:p.lat, lng:p.lng, exact:true}]);
    var osm = function(){ return [photon(q, c), ctx ? photon(q + ' ' + ctx, c) : Promise.resolve([]), /kampala|entebbe|wakiso|mukono|jinja|nairobi|kigali/i.test(q) ? Promise.resolve([]) : photon(q + ' Kampala', c), nomi(ctx ? q + ' ' + ctx : q, c), ctx ? nomi(q, c) : Promise.resolve([]), q.split(/\s+/).length > 1 ? photon(q.split(/\s+/)[0] + (ctx ? ' ' + ctx : ' Kampala'), c) : Promise.resolve([])]; };
    var run = function(jobs, sortIt){ return Promise.all(jobs.map(function(x){ return x.catch(function(){ return []; }); })).then(function(rs){ var all = uniq([].concat.apply([], rs)); if(sortIt) all.sort(function(a, b){ return kmTo(c, a) - kmTo(c, b); }); return all.slice(0, 7); }); };
    if(!key()) return run(osm(), true);
    lastErr = '';
    var gj = [google(ctx && !/,/.test(q) ? q + ' ' + ctx : q, c)];
    return Promise.all(gj.map(function(x){ return x.catch(function(e){ lastErr = (e && e.message) || 'unknown error'; return []; }); })).then(function(rs){ var all = uniq([].concat.apply([], rs)).slice(0, 7);
      if(all.length) return all; return run(osm(), true); }); }
  var typedOK = function(q){ return q.length >= 3 && !parse(q); };
  function pick(x){ return x.pid ? googleDetail(x.pid).then(function(d){ return d; }) : Promise.resolve(x); }
  function reverse(a, b){
    return j('https://nominatim.openstreetmap.org/reverse?format=json&zoom=18&lat=' + a + '&lon=' + b).then(function(r){ return (r && r.display_name || '').split(',').slice(0, 3).join(',').trim(); }).catch(function(){ return ''; }).then(function(t){ if(t || !key()) return t;
      return nearby(a, b).then(function(L){ return L[0] ? 'Near ' + L[0].label : ''; }); }); }

  function attach(inp, o){ if(!inp || inp.__vpl) return; inp.__vpl = 1; o = o || {}; css(); var ctxOf = function(){ return typeof o.context === 'function' ? o.context() : (o.context || ''); }, cenOf = function(){ return o.center && (typeof o.center === 'function' ? o.center() : o.center); };
    var wrap = D.createElement('div'); wrap.className = 'vpl'; inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp); var dd = D.createElement('div'); dd.className = 'vpl-dd'; dd.style.display = 'none'; wrap.appendChild(dd);
    inp.setAttribute('autocomplete', 'off'); var T, seq = 0, cur = [], sel = -1;
    function hide(){ dd.style.display = 'none'; sel = -1; }
    function choose(x){ hide(); if(x.typed){ if(o.onTyped) o.onTyped(x.label); return; } pick(x).then(function(d){ if(!d) return; inp.value = d.exact ? '' : (d.label + (d.sub ? ', ' + d.sub.split(',').slice(0, 2).join(',') : '')); if(o.onPick) o.onPick(d.lat, d.lng, d.label, d); }).catch(function(){ if(o.onError) o.onError('We could not open that place. Try another name or tap the map.'); }); }
    function render(list, q){ if(o.asTyped && typedOK(q)) list = list.concat([{typed:true, label:q, sub:'Keep exactly what I typed. I will tap the map to place the pin.'}]); cur = list; sel = -1; if(!list.length && /goo\.gl|maps\.app/i.test(q)){ dd.innerHTML = '<div class="vh">This short link cannot be read here. Ask them to use WhatsApp &gt; Share &gt; <b>Location</b> and copy the long link, or search their area name instead.</div>'; dd.style.display = ''; return; }
      if(!list.length && W.VelosPlaces && W.VelosPlaces.lastError()){ dd.innerHTML = '<div class="vh">Google search problem: ' + esc(W.VelosPlaces.lastError()).slice(0, 200) + '<br>Tell Velos support this message. You can still tap the map to place your pin.</div>'; dd.style.display = ''; return; }
      if(!list.length){ dd.innerHTML = '<div class="vh">Not on the map yet. Try the area name, a nearby landmark, or paste a shared location link. You can always tap the map to place the pin yourself.</div>'; dd.style.display = ''; return; }
      dd.innerHTML = list.map(function(x, i){ return '<div data-i="' + i + '">' + (x.typed ? '📝 Use “' : '📍 ') + '<b>' + esc(x.label) + '</b>' + (x.typed ? '”' : '') + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</div>'; }).join('') + '<div class="vh">' + (W.VelosPlaces && W.VelosPlaces.lastError() ? 'Google search problem: ' + esc(W.VelosPlaces.lastError()).slice(0, 160) + ' (showing free map results)' : 'Not the right place? Add more detail, or drag the pin on the map.') + '</div>'; dd.style.display = '';
      dd.querySelectorAll('[data-i]').forEach(function(e){ e.onmousedown = e.ontouchstart = function(ev){ ev.preventDefault(); choose(cur[+e.getAttribute('data-i')]); }; }); }
    function run(){ var q = inp.value.trim(), my = ++seq; if(q.length < 3 && !parse(q)){ hide(); return; } search(q, cenOf(), ctxOf()).then(function(l){ if(my === seq) render(l, q); }); }
    inp.addEventListener('input', function(){ clearTimeout(T); T = setTimeout(run, 500); });
    inp.addEventListener('focus', function(){ if(cur.length && inp.value.trim().length >= 3) dd.style.display = ''; });
    inp.addEventListener('blur', function(){ setTimeout(hide, 180); });
    inp.addEventListener('keydown', function(e){ var it = dd.querySelectorAll('[data-i]');
      if(e.key === 'ArrowDown' && it.length){ e.preventDefault(); sel = Math.min(it.length - 1, sel + 1); it.forEach(function(x, i){ x.className = i === sel ? 'on' : ''; }); }
      else if(e.key === 'ArrowUp' && it.length){ e.preventDefault(); sel = Math.max(0, sel - 1); it.forEach(function(x, i){ x.className = i === sel ? 'on' : ''; }); }
      else if(e.key === 'Enter'){ e.preventDefault(); if(sel >= 0 && cur[sel]) choose(cur[sel]); else search(inp.value, cenOf(), ctxOf()).then(function(l){ if(l[0]) choose(l[0]); else if(o.onError) o.onError('Place not found. Try the area or a landmark, or tap the map.'); }); } });
    return {go:function(){ inp.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter'})); }}; }

  /* "this order is for someone else" */
  function receiver(box){ css(); if(!box) return null; box.innerHTML = '<div class="vpl-rc"><label><input type="checkbox" id="vpr-on"> This order is for someone else</label><div id="vpr-f" style="display:none"><input id="vpr-n" placeholder="Receiver\'s name *"><input id="vpr-p" type="tel" placeholder="Receiver\'s phone *">'
      + '<div style="margin:10px 0 4px;font-weight:700;font-size:14px">Is it a surprise?</div>'
      + '<label style="display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-size:14px"><input type="radio" name="vpr-s" value="0" checked style="width:auto;margin-top:3px"><span><b>No, tell them</b><br><span style="opacity:.8;font-size:12.5px">They get a link to follow the order from preparation to delivery, and see it came from you.</span></span></label>'
      + '<label style="display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-size:14px"><input type="radio" name="vpr-s" value="1" style="width:auto;margin-top:3px"><span><b>Yes, it is a surprise 🎁</b><br><span style="opacity:.8;font-size:12.5px">They are not told who it is from or what it is. The rider calls them shortly before arriving. You can follow everything.</span></span></label>'
      + '<textarea id="vpr-m" rows="2" maxlength="160" placeholder="Add a short message for them (optional)" style="margin-top:6px"></textarea>'
      + '<div style="font-size:12.5px;color:#9fb0e0">The rider will call the receiver at this address.</div></div></div>';
    var on = box.querySelector('#vpr-on'); on.onchange = function(){ box.querySelector('#vpr-f').style.display = on.checked ? '' : 'none'; };
    var sv = function(){ var r = box.querySelector('input[name=vpr-s]:checked'); return !!(r && r.value === '1'); };
    return {get:function(){ return {on:on.checked, name:box.querySelector('#vpr-n').value.trim(), phone:box.querySelector('#vpr-p').value.trim(), surprise:sv(), msg:box.querySelector('#vpr-m').value.trim()}; },
      label:function(){ var r = this.get(); return r.on ? 'For ' + r.name + ' (' + r.phone + ')' + (r.surprise ? ' · SURPRISE GIFT: call them 5-10 min before arriving and do NOT say who sent it' : '') : ''; },
      error:function(){ var r = this.get(); if(!r.on) return ''; if(r.name.length < 2 || r.phone.replace(/\D/g, '').length < 7) return 'Please add the receiver\'s name and phone number.'; return ''; }}; }
  /* places near a pin (Google only): petrol stations, supermarkets, malls, schools, banks, hospitals, restaurants */
  function nearby(a, b){ if(!key()) return Promise.resolve([]);
    return j('https://places.googleapis.com/v1/places:searchNearby', {method:'POST', headers:{'Content-Type':'application/json', 'X-Goog-Api-Key':key(), 'X-Goog-FieldMask':'places.displayName,places.location,places.primaryTypeDisplayName'},
      body:JSON.stringify({includedTypes:['gas_station', 'supermarket', 'shopping_mall', 'school', 'bank', 'hospital', 'restaurant', 'church', 'mosque', 'pharmacy', 'hotel'], maxResultCount:12, rankPreference:'DISTANCE', locationRestriction:{circle:{center:{latitude:a, longitude:b}, radius:700}}})}).then(function(r){
      return (r.places || []).map(function(p){ return {label:(p.displayName && p.displayName.text) || '', sub:(p.primaryTypeDisplayName && p.primaryTypeDisplayName.text) || '', lat:p.location.latitude, lng:p.location.longitude}; }).filter(function(x){ return x.label; }); }).catch(function(e){ lastErr = (e && e.message) || ''; return []; }); }
  function chips(box, a, b, onPick){ if(!box) return; box.innerHTML = ''; if(!key()) return; var my = box.__n = (box.__n || 0) + 1; box.innerHTML = '<div style="font-size:12.5px;color:#9fb0e0;margin:6px 0">Looking for places near this pin…</div>';
    nearby(a, b).then(function(L){ if(my !== box.__n) return; if(!L.length){ box.innerHTML = ''; return; } css();
      box.innerHTML = '<div style="font-size:12.5px;color:#9fb0e0;margin:6px 0">Near this pin. Tap one to use it as your landmark:</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + L.map(function(x, i){ return '<button type="button" data-n="' + i + '" style="width:auto;margin:0;padding:7px 11px;border-radius:99px;border:1px solid #3a4a85;background:#0a1130;color:#f4f1ea;font-size:13px;cursor:pointer">' + esc(x.label) + (x.sub ? ' <span style="color:#9fb0e0">· ' + esc(x.sub) + '</span>' : '') + '</button>'; }).join('') + '</div>';
      box.querySelectorAll('[data-n]').forEach(function(e){ e.onclick = function(){ onPick(L[+e.getAttribute('data-n')]); }; }); }); }
  W.VelosPlaces = {nearby:nearby, chips:chips, lastError:function(){ return lastErr; }, attach:attach, search:search, parse:parse, reverse:reverse, receiver:receiver, hasGoogle:function(){ return !!key(); }};
})(window, document);
