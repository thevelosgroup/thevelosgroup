/* Velos Passport Photo Studio
   Take (or choose) a photo, and Velos turns it into a clean passport-style portrait on a pure white background,
   sized 35 x 45 mm (630 x 810 px), ready for the public Velos ID card.
   - Live camera with a face guide, steady-light tips and a 3-2-1 timer.
   - Background removal runs on the person's own phone (nothing is sent to a third party): the Google MediaPipe
     selfie model is loaded once from the jsDelivr CDN. If it cannot load, a built-in "plain wall" method is used.
   - Smart framing (head centred, head size and head-room), soft edges, edge colour clean-up and gentle exposure fix.
   - Quality checks with plain advice. The person always confirms the result before it is used.
   Public API:  VelosPhoto.open({ file?, title?, onDone(file, info), onCancel() })
*/
(function (W, D) {
  'use strict';
  var OW = 630, OH = 810;                       /* 35 x 45 mm at ~457 dpi */
  var MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/';
  var seg = null, segP = null;

  /* ---------- small helpers ---------- */
  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function cnv(w, h) { var c = D.createElement('canvas'); c.width = w; c.height = h; return c; }
  function loadScript(src) { return new Promise(function (ok, no) { var s = D.createElement('script'); s.src = src; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = function () { no(new Error('script')); }; D.head.appendChild(s); }); }

  /* ---------- the ML model (optional, loaded once) ---------- */
  function initSeg() {
    if (seg) return Promise.resolve(seg);
    if (segP) return segP;
    segP = new Promise(function (ok) {
      var done = false, fin = function (v) { if (!done) { done = true; ok(v); } };
      setTimeout(function () { fin(null); }, 20000);
      (W.SelfieSegmentation ? Promise.resolve() : loadScript(MP + 'selfie_segmentation.js')).then(function () {
        var s = new W.SelfieSegmentation({ locateFile: function (f) { return MP + f; } });
        s.setOptions({ modelSelection: 0, selfieMode: false });
        s.onResults(function (r) { if (s.__cb) { var cb = s.__cb; s.__cb = null; cb(r); } });
        return s.initialize ? s.initialize().then(function () { seg = s; fin(s); }) : (seg = s, fin(s));
      }).catch(function () { fin(null); });
    });
    return segP;
  }
  function mlMask(src) {      /* -> Float32Array (w*h) of person confidence, or null */
    return initSeg().then(function (s) {
      if (!s) return null;
      return new Promise(function (ok) {
        var t = setTimeout(function () { s.__cb = null; ok(null); }, 15000);
        s.__cb = function (r) {
          clearTimeout(t);
          try {
            var m = r && r.segmentationMask; if (!m) return ok(null);
            var c = cnv(src.width, src.height), x = c.getContext('2d'); x.drawImage(m, 0, 0, c.width, c.height);
            var d = x.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height, out = new Float32Array(n), opaque = true, i;
            for (i = 3; i < d.length; i += 4) { if (d[i] < 250) { opaque = false; break; } }
            for (i = 0; i < n; i++) out[i] = (opaque ? d[i * 4] : d[i * 4 + 3]) / 255;
            ok(out);
          } catch (e) { ok(null); }
        };
        s.send({ image: src }).catch(function () { clearTimeout(t); s.__cb = null; ok(null); });
      });
    });
  }

  /* ---------- fallback: plain-wall segmentation (works best with an even wall behind the person) ---------- */
  function wallMask(src) {
    var sc = Math.min(1, 320 / Math.max(src.width, src.height)), w = Math.max(8, Math.round(src.width * sc)), h = Math.max(8, Math.round(src.height * sc));
    var c = cnv(w, h), x = c.getContext('2d'); x.drawImage(src, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, n = w * h, Y = new Float32Array(n), U = new Float32Array(n), V = new Float32Array(n), i, j;
    for (i = 0; i < n; i++) { var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; Y[i] = .299 * r + .587 * g + .114 * b; U[i] = -.169 * r - .331 * g + .5 * b; V[i] = .5 * r - .419 * g - .081 * b; }
    /* background model = border pixels (top, left, right strips, never the bottom where the shoulders are) */
    var bw = Math.max(3, Math.round(w * .07)), bh = Math.max(3, Math.round(h * .07)), sy = [], su = [], sv = [];
    function take(px, py) { var k = py * w + px; sy.push(Y[k]); su.push(U[k]); sv.push(V[k]); }
    for (j = 0; j < h * .75; j += 1) for (i = 0; i < w; i++) { if (i < bw || i >= w - bw || j < bh) take(i, j | 0); }
    function med(a) { var b = a.slice().sort(function (p, q) { return p - q; }); return b[b.length >> 1]; }
    var my = med(sy), mu = med(su), mv = med(sv), dev = [];
    for (i = 0; i < sy.length; i++) dev.push(Math.hypot((sy[i] - my) * .6, su[i] - mu, sv[i] - mv));
    var spread = med(dev), busy = spread > 14;
    var t = clamp(spread * 3 + 10, 16, 60), dist = new Float32Array(n);
    for (i = 0; i < n; i++) dist[i] = Math.hypot((Y[i] - my) * .6, U[i] - mu, V[i] - mv);
    var m = new Uint8Array(n);
    for (i = 0; i < n; i++) m[i] = dist[i] > t ? 1 : 0;
    m = morph(m, w, h, 'open', 1); m = morph(m, w, h, 'close', 3);
    /* keep the region that contains the centre of the picture (the person), fill holes */
    var seedX = (w / 2) | 0, seedY = (h * .55) | 0, seed = -1, rad;
    for (rad = 0; rad < w / 3 && seed < 0; rad += 2) { for (j = -rad; j <= rad && seed < 0; j += 2) for (i = -rad; i <= rad; i += 2) { var px = seedX + i, py = seedY + j; if (px >= 0 && py >= 0 && px < w && py < h && m[py * w + px]) { seed = py * w + px; break; } } }
    var keep = new Uint8Array(n);
    if (seed >= 0) { var q = [seed]; keep[seed] = 1; while (q.length) { var k = q.pop(), kx = k % w, ky = (k / w) | 0; if (kx > 0 && m[k - 1] && !keep[k - 1]) { keep[k - 1] = 1; q.push(k - 1); } if (kx < w - 1 && m[k + 1] && !keep[k + 1]) { keep[k + 1] = 1; q.push(k + 1); } if (ky > 0 && m[k - w] && !keep[k - w]) { keep[k - w] = 1; q.push(k - w); } if (ky < h - 1 && m[k + w] && !keep[k + w]) { keep[k + w] = 1; q.push(k + w); } } }
    keep = fillHoles(keep, w, h);
    var f = new Float32Array(n); for (i = 0; i < n; i++) f[i] = keep[i];
    f = blur(f, w, h, 1.5);
    var out = cnv(w, h), ox = out.getContext('2d'), od = ox.createImageData(w, h);
    for (i = 0; i < n; i++) { od.data[i * 4] = od.data[i * 4 + 1] = od.data[i * 4 + 2] = 255; od.data[i * 4 + 3] = f[i] * 255; }
    ox.putImageData(od, 0, 0);
    var big = cnv(src.width, src.height), bx = big.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(out, 0, 0, big.width, big.height);
    var bd = bx.getImageData(0, 0, big.width, big.height).data, res = new Float32Array(big.width * big.height);
    for (i = 0; i < res.length; i++) res[i] = bd[i * 4 + 3] / 255;
    res.busy = busy; res.empty = seed < 0; return res;
  }
  function morph(m, w, h, kind, r) {
    function er(a) { var o = new Uint8Array(a.length), x, y, i, j, ok; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { ok = 1; for (j = -r; j <= r && ok; j++) for (i = -r; i <= r; i++) { var xx = x + i, yy = y + j; if (xx < 0 || yy < 0 || xx >= w || yy >= h || !a[yy * w + xx]) { ok = 0; break; } } o[y * w + x] = ok; } return o; }
    function di(a) { var o = new Uint8Array(a.length), x, y, i, j, ok; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { ok = 0; for (j = -r; j <= r && !ok; j++) for (i = -r; i <= r; i++) { var xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < w && yy < h && a[yy * w + xx]) { ok = 1; break; } } o[y * w + x] = ok; } return o; }
    return kind === 'open' ? di(er(m)) : er(di(m));
  }
  function fillHoles(m, w, h) {
    var out = new Uint8Array(m.length), seen = new Uint8Array(m.length), q = [], i;
    function push(k) { if (!m[k] && !seen[k]) { seen[k] = 1; q.push(k); } }
    for (i = 0; i < w; i++) { push(i); push((h - 1) * w + i); } for (i = 0; i < h; i++) { push(i * w); push(i * w + w - 1); }
    while (q.length) { var k = q.pop(), x = k % w, y = (k / w) | 0; if (x > 0) push(k - 1); if (x < w - 1) push(k + 1); if (y > 0) push(k - w); if (y < h - 1) push(k + w); }
    for (i = 0; i < m.length; i++) out[i] = seen[i] ? 0 : 1; return out;
  }
  /* separable box blur (3 passes ~ gaussian) on a float plane */
  function blur(a, w, h, r) {
    r = Math.max(0, Math.round(r)); if (!r) return a;
    var b1 = new Float32Array(a.length), b2 = new Float32Array(a.length), p, src = a;
    for (p = 0; p < 3; p++) { boxH(src, b1, w, h, r); boxV(b1, b2, w, h, r); src = b2; }
    return b2;
  }
  function boxH(s, d, w, h, r) { var x, y, acc, k, base, n = 2 * r + 1; for (y = 0; y < h; y++) { base = y * w; acc = 0; for (x = -r; x <= r; x++) acc += s[base + clamp(x, 0, w - 1)]; for (x = 0; x < w; x++) { d[base + x] = acc / n; acc += s[base + clamp(x + r + 1, 0, w - 1)] - s[base + clamp(x - r, 0, w - 1)]; } } }
  function boxV(s, d, w, h, r) { var x, y, acc, n = 2 * r + 1; for (x = 0; x < w; x++) { acc = 0; for (y = -r; y <= r; y++) acc += s[clamp(y, 0, h - 1) * w + x]; for (y = 0; y < h; y++) { d[y * w + x] = acc / n; acc += s[clamp(y + r + 1, 0, h - 1) * w + x] - s[clamp(y - r, 0, h - 1) * w + x]; } } }

  /* edge-aware refinement: a guided filter (He et al.) of the matte p against the grey picture I */
  function boxMean(a, w, h, r) { var t = new Float32Array(a.length), o = new Float32Array(a.length); boxH(a, t, w, h, r); boxV(t, o, w, h, r); return o; }
  function guided(I, p, w, h, r, eps) {
    var n = I.length, i, Ip = new Float32Array(n), II = new Float32Array(n);
    for (i = 0; i < n; i++) { Ip[i] = I[i] * p[i]; II[i] = I[i] * I[i]; }
    var mI = boxMean(I, w, h, r), mp = boxMean(p, w, h, r), mIp = boxMean(Ip, w, h, r), mII = boxMean(II, w, h, r), A = Ip, B = II;
    for (i = 0; i < n; i++) { var v = mII[i] - mI[i] * mI[i], c = mIp[i] - mI[i] * mp[i], k = c / (v + eps); A[i] = k; B[i] = mp[i] - k * mI[i]; }
    var mA = boxMean(A, w, h, r), mB = boxMean(B, w, h, r), o = new Float32Array(n);
    for (i = 0; i < n; i++) o[i] = clamp(mA[i] * I[i] + mB[i], 0, 1);
    return o;
  }

  /* ---------- measuring the person and framing the picture ---------- */
  function measure(m, w, h) {
    var top = -1, bot = -1, y, x, rowW = new Float32Array(h), rowC = new Float32Array(h);
    for (y = 0; y < h; y++) { var c = 0, sx = 0; for (x = 0; x < w; x++) { if (m[y * w + x] > .5) { c++; sx += x; } } rowW[y] = c; rowC[y] = c ? sx / c : 0; if (c > w * .02) { if (top < 0) top = y; bot = y; } }
    if (top < 0) return null;
    var hs = bot - top + 1, y1 = top + Math.round(hs * .06), y2 = top + Math.round(hs * .26), ws = [], cs = [];
    for (y = y1; y <= y2; y++) if (rowW[y] > 0) { ws.push(rowW[y]); cs.push(rowC[y]); }
    if (!ws.length) return null;
    ws.sort(function (a, b) { return a - b; }); cs.sort(function (a, b) { return a - b; });
    var hw = ws[Math.round(ws.length * .75)], cx = cs[cs.length >> 1];
    return { top: top, bottom: bot, height: hs, headW: hw, cx: cx };
  }
  /* decide the crop (in source pixels) that puts the head in the passport position */
  function frame(m, w, h, mm) {
    var ar = OW / OH, baseH = Math.min(h, w / ar), baseW = baseH * ar, cw = baseW, ch = baseH, cx = w / 2, cy = h / 2, conf = false;
    if (mm && mm.headW > w * .06) {
      var s = (mm.headW / .50);                    /* head width should be about half of the picture width */
      cw = clamp(s, baseW * .55, w); ch = cw / ar; if (ch > h) { ch = h; cw = ch * ar; }
      cx = mm.cx; var topWanted = ch * .10; cy = mm.top - topWanted + ch / 2; conf = true;
    }
    var x0 = clamp(cx - cw / 2, 0, w - cw), y0 = clamp(cy - ch / 2, 0, h - ch);
    return { x: x0, y: y0, w: cw, h: ch, smart: conf };
  }

  /* ---------- turn a frame into the final passport portrait ---------- */
  async function build(src, opts) {
    opts = opts || {};
    var w = src.width, h = src.height, usedML = true, m = await mlMask(src);
    if (!m) { usedML = false; m = wallMask(src); }
    var empty = !!m.empty, mm = measure(m, w, h);
    var fr = frame(m, w, h, mm);
    /* the mask, drawn through the same crop as the picture */
    var mc = cnv(w, h), mx = mc.getContext('2d'), md = mx.createImageData(w, h), i;
    for (i = 0; i < w * h; i++) { md.data[i * 4] = md.data[i * 4 + 1] = md.data[i * 4 + 2] = 255; md.data[i * 4 + 3] = clamp(m[i], 0, 1) * 255; }
    mx.putImageData(md, 0, 0);
    var oc = cnv(OW, OH), ox = oc.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(src, fr.x, fr.y, fr.w, fr.h, 0, 0, OW, OH);
    var fg = ox.getImageData(0, 0, OW, OH), n = OW * OH;
    var mo = cnv(OW, OH), mox = mo.getContext('2d'); mox.imageSmoothingQuality = 'high'; mox.drawImage(mc, fr.x, fr.y, fr.w, fr.h, 0, 0, OW, OH);
    var ad = mox.getImageData(0, 0, OW, OH).data, a = new Float32Array(n);
    for (i = 0; i < n; i++) a[i] = ad[i * 4 + 3] / 255;
    /* 1. dissolve stair-steps from low-resolution / hard masks, 2. firm up the matte,
       3. snap the edge to the real picture edge (guided filter against the photo), 4. pull the edge in a hair, 5. feather */
    var pre = usedML ? 2 : 1; a = blur(a, OW, OH, pre);
    for (i = 0; i < n; i++) a[i] = smooth(usedML ? .28 : .22, usedML ? .72 : .78, a[i]);
    var gi = new Float32Array(n), dd = fg.data; for (i = 0; i < n; i++) gi[i] = (.299 * dd[i * 4] + .587 * dd[i * 4 + 1] + .114 * dd[i * 4 + 2]) / 255;
    a = guided(gi, a, OW, OH, 5, .0035);
    for (i = 0; i < n; i++) a[i] = smooth(.2, .8, a[i]);
    var inner = blur(a, OW, OH, 2); for (i = 0; i < n; i++) a[i] = Math.min(a[i], smooth(.4, .9, inner[i]));
    a = blur(a, OW, OH, 1);
    /* 4. edge colour clean-up: where the matte is partly see-through, take colour from the solid interior */
    var wgt = new Float32Array(n), cr = new Float32Array(n), cg = new Float32Array(n), cb = new Float32Array(n), d = fg.data;
    for (i = 0; i < n; i++) { var s = a[i] > .96 ? 1 : 0; wgt[i] = s; cr[i] = d[i * 4] * s; cg[i] = d[i * 4 + 1] * s; cb[i] = d[i * 4 + 2] * s; }
    var bw = blur(wgt, OW, OH, 5), br = blur(cr, OW, OH, 5), bg2 = blur(cg, OW, OH, 5), bb = blur(cb, OW, OH, 5);
    for (i = 0; i < n; i++) { if (a[i] < .96 && bw[i] > .02) { var k = .75 * (1 - a[i] * .4); d[i * 4] = d[i * 4] * (1 - k) + (br[i] / bw[i]) * k; d[i * 4 + 1] = d[i * 4 + 1] * (1 - k) + (bg2[i] / bw[i]) * k; d[i * 4 + 2] = d[i * 4 + 2] * (1 - k) + (bb[i] / bw[i]) * k; } }
    /* 5. gentle exposure: only if clearly too dark or too bright, and only on the person */
    var sum = 0, cnt = 0; for (i = 0; i < n; i += 3) { if (a[i] > .95) { sum += (.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) / 255; cnt++; } }
    var mean = cnt ? sum / cnt : .5, gamma = 1, adj = (opts.bright || 0);
    if (mean < .34) gamma = Math.pow(.42 / Math.max(mean, .05), .5) ; else if (mean > .70) gamma = Math.pow(.62 / mean, .5);
    gamma = clamp(gamma, .75, 1.45);
    var lut = new Uint8ClampedArray(256); for (i = 0; i < 256; i++) { var v = Math.pow(i / 255, 1 / gamma); lut[i] = clamp(v * 255 + adj * 40, 0, 255); }
    /* 6. composite on pure white */
    var out = ox.createImageData(OW, OH), od = out.data;
    for (i = 0; i < n; i++) { var al = a[i], j = i * 4; od[j] = lut[d[j]] * al + 255 * (1 - al); od[j + 1] = lut[d[j + 1]] * al + 255 * (1 - al); od[j + 2] = lut[d[j + 2]] * al + 255 * (1 - al); od[j + 3] = 255; }
    ox.putImageData(out, 0, 0);
    /* quality notes */
    var q = quality(a, out, mm, fr, w, h, { usedML: usedML, empty: empty, busy: !!m.busy, mean: mean });
    return { canvas: oc, notes: q, usedML: usedML, smart: fr.smart, mean: mean, alpha: a };
  }
  function lumOf(od, i) { return (.299 * od[i * 4] + .587 * od[i * 4 + 1] + .114 * od[i * 4 + 2]); }
  function quality(a, img, mm, fr, w, h, info) {
    var notes = [], ok = [], od = img.data, n = OW * OH, i, x, y;
    if (info.empty) { notes.push({ t: 'We could not find a person in the picture. Face the camera in good light and try again.', hard: true }); return notes; }
    /* coverage / size / position of the person in the finished picture */
    var top = -1, bot = -1, minX = OW, maxX = 0, rowTop = 0;
    for (y = 0; y < OH; y++) { var c = 0; for (x = 0; x < OW; x += 2) if (a[y * OW + x] > .5) { c++; if (x < minX) minX = x; if (x > maxX) maxX = x; } if (c > 8) { if (top < 0) top = y; bot = y; } }
    var coverage = 0; for (i = 0; i < n; i += 5) if (a[i] > .5) coverage++; coverage = coverage * 5 / n;
    if (coverage < .28) notes.push({ t: 'You look too far away. Move closer so your head and shoulders fill the frame.' });
    else if (coverage > .85) notes.push({ t: 'You are very close. Move back a little so your shoulders are visible.' });
    else ok.push('Head and shoulders fill the frame');
    if (top >= 0 && top < OH * .02) notes.push({ t: 'The top of your head is cut off. Lower the phone slightly.' });
    else if (top > OH * .24) notes.push({ t: 'There is too much space above your head. Raise the phone slightly.' });
    else if (top >= 0) ok.push('Head-room is correct');
    /* lighting: brightness of the person and the left-right balance */
    if (info.mean < .26) notes.push({ t: 'The photo is dark. Face a window or a light.' }); else if (info.mean > .78) notes.push({ t: 'The photo is very bright. Move away from direct light.' }); else ok.push('Good lighting');
    var l = 0, r = 0, lc = 0, rc = 0, cx = (minX + maxX) / 2;
    for (y = Math.round(OH * .2); y < Math.round(OH * .55); y += 2) for (x = 0; x < OW; x += 2) { var k = y * OW + x; if (a[k] > .95) { if (x < cx) { l += lumOf(od, k); lc++; } else { r += lumOf(od, k); rc++; } } }
    if (lc > 50 && rc > 50) { var dl = Math.abs(l / lc - r / rc) / 255; if (dl > .16) notes.push({ t: 'One side of your face is in shadow. Face the light so it falls evenly on both sides.' }); else ok.push('Even light on your face'); }
    /* sharpness (variance of the Laplacian on the face area) */
    var g = new Float32Array(n); for (i = 0; i < n; i++) g[i] = lumOf(od, i);
    var s = 0, s2 = 0, cn = 0;
    for (y = Math.round(OH * .18); y < Math.round(OH * .55); y += 2) for (x = Math.round(OW * .25); x < Math.round(OW * .75); x += 2) { var k2 = y * OW + x, lap = 4 * g[k2] - g[k2 - 1] - g[k2 + 1] - g[k2 - OW] - g[k2 + OW]; s += lap; s2 += lap * lap; cn++; }
    var vr = cn ? (s2 / cn - (s / cn) * (s / cn)) : 0;
    if (vr < 14) notes.push({ t: 'The photo looks blurred. Hold the phone steady, then try again.' }); else ok.push('Sharp and clear');
    /* head centred */
    if (maxX > minX) { var off = ((minX + maxX) / 2 - OW / 2) / OW; if (Math.abs(off) > .12) notes.push({ t: 'Please centre your face in the frame.' }); }
    if (!info.usedML && info.busy) notes.push({ t: 'The background behind you is busy, so the edges may look rough. Stand in front of a plain wall for a perfect result.' });
    notes.ok = ok; return notes;
  }

  /* ---------- the studio screen ---------- */
  var CSS = '#vph{position:fixed;inset:0;z-index:2147483000;background:#050a1c;color:#f4f1ea;font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;display:flex;flex-direction:column;align-items:center;overflow:auto}' +
    '#vph *{box-sizing:border-box}#vph .top{width:100%;max-width:520px;display:flex;align-items:center;justify-content:space-between;padding:14px 16px}#vph .top b{font:700 17px Georgia,serif;color:#e8c766}' +
    '#vph .x{background:none;border:1px solid #2a3560;color:#f4f1ea;border-radius:999px;padding:8px 14px;font:600 14px system-ui;cursor:pointer}' +
    '#vph .stage{position:relative;width:min(92vw,420px);aspect-ratio:7/9;background:#000;border-radius:18px;overflow:hidden;box-shadow:0 0 0 2px #e8c766,0 18px 50px rgba(0,0,0,.6)}' +
    '#vph video,#vph .stage canvas,#vph .stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#vph video.m{transform:scaleX(-1)}' +
    '#vph .guide{position:absolute;inset:0;pointer-events:none}#vph .tip{position:absolute;left:10px;right:10px;bottom:10px;text-align:center;background:rgba(5,10,28,.72);border-radius:12px;padding:8px 10px;font-size:13.5px}' +
    '#vph .cd{position:absolute;inset:0;display:none;align-items:center;justify-content:center;font:700 120px Georgia,serif;color:#fff;text-shadow:0 4px 30px rgba(0,0,0,.7)}' +
    '#vph .row{display:flex;gap:10px;align-items:center;justify-content:center;margin:14px 0;width:min(92vw,420px)}#vph .btn{flex:1;padding:13px 14px;border-radius:12px;border:1px solid #2a3560;background:#0f1730;color:#f4f1ea;font:600 15px system-ui;cursor:pointer}' +
    '#vph .btn.p{background:#e8c766;color:#111;border:0}#vph .btn:disabled{opacity:.5}#vph .shut{flex:none;width:76px;height:76px;border-radius:50%;border:4px solid #fff;background:#e8c766;box-shadow:0 0 0 4px rgba(232,199,102,.35);cursor:pointer}' +
    '#vph .list{width:min(92vw,420px);margin:0 0 6px;padding:0;list-style:none;font-size:13.5px}#vph .list li{padding:5px 0 5px 24px;position:relative;color:#c9d1e6}#vph .list li:before{content:"✓";position:absolute;left:0;color:#7ee2a8;font-weight:700}#vph .list li.w{color:#ffd9a0}#vph .list li.w:before{content:"!";color:#ffb347}' +
    '#vph .msg{width:min(92vw,420px);text-align:center;color:#c9d1e6;margin:10px 0}#vph .sp{width:46px;height:46px;border-radius:50%;border:4px solid #2a3560;border-top-color:#e8c766;animation:vphs 1s linear infinite;margin:0 auto 12px}@keyframes vphs{to{transform:rotate(360deg)}}' +
    '#vph input[type=range]{width:100%;accent-color:#e8c766}#vph .rg{width:min(92vw,420px);color:#9aa6c4;font-size:13px;margin:4px 0}';

  var OPEN = null;
  function open(o) {
    if (OPEN) return; o = o || {};
    if (!D.getElementById('vph-css')) { var st = el('style'); st.id = 'vph-css'; st.textContent = CSS; D.head.appendChild(st); }
    var root = el('div'); root.id = 'vph'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Passport photo');
    D.body.appendChild(root); OPEN = root; initSeg();                   /* start loading the model while the person is posing */
    var stream = null, facing = 'user', src = null, result = null, bright = 0, closed = false;
    function stop() { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } }
    function close(cancel) { if (closed) return; closed = true; stop(); root.remove(); OPEN = null; D.body.style.overflow = ''; if (cancel && o.onCancel) o.onCancel(); }
    D.body.style.overflow = 'hidden';
    function head(t) { return '<div class="top"><b>' + (t || o.title || 'Passport photo') + '</b><button class="x" data-a="close">Cancel</button></div>'; }
    function bind() { var b = root.querySelector('[data-a=close]'); if (b) b.onclick = function () { close(true); }; }
    var guide = '<svg class="guide" viewBox="0 0 70 90" preserveAspectRatio="none"><defs><mask id="vphm"><rect width="70" height="90" fill="#fff"/><ellipse cx="35" cy="38" rx="18" ry="24" fill="#000"/></mask></defs><rect width="70" height="90" fill="rgba(5,10,28,.45)" mask="url(#vphm)"/><ellipse cx="35" cy="38" rx="18" ry="24" fill="none" stroke="#e8c766" stroke-width=".6" stroke-dasharray="2 1.4"/><path d="M6 90C8 72 20 64 35 64s27 8 29 26" fill="none" stroke="rgba(232,199,102,.7)" stroke-width=".5" stroke-dasharray="2 1.4"/></svg>';

    /* --- screen 1: camera --- */
    function camera() {
      root.innerHTML = head() + '<div class="stage"><video class="m" playsinline muted autoplay></video>' + guide + '<div class="cd"></div><div class="tip" id="vph-t">Starting the camera…</div></div>' +
        '<div class="row"><button class="btn" data-a="pick">🖼️ Choose a photo</button><button class="shut" data-a="shoot" aria-label="Take photo"></button><button class="btn" data-a="flip">🔄 Flip</button></div>' +
        '<p class="msg" style="font-size:13px">Stand in front of a plain wall in good light. Look straight at the camera and keep your face inside the oval. We replace the background with pure white.</p>';
      bind(); var v = root.querySelector('video'), tip = root.querySelector('#vph-t');
      function start() {
        stop();
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { tip.textContent = 'This browser cannot open the camera. Choose a photo instead.'; return; }
        navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false }).then(function (s) {
          stream = s; v.srcObject = s; v.className = facing === 'user' ? 'm' : ''; v.play && v.play().catch(function () {}); tip.textContent = 'Centre your face in the oval and tap the gold button.';
        }, function () { tip.textContent = 'Camera permission is needed. Allow the camera, or choose a photo instead.'; });
      }
      start();
      root.querySelector('[data-a=flip]').onclick = function () { facing = facing === 'user' ? 'environment' : 'user'; start(); };
      root.querySelector('[data-a=pick]').onclick = pick;
      root.querySelector('[data-a=shoot]').onclick = function () {
        if (!stream || !v.videoWidth) return; var cd = root.querySelector('.cd'), n = 3; cd.style.display = 'flex'; cd.textContent = n;
        var iv = setInterval(function () { n--; if (n > 0) { cd.textContent = n; return; } clearInterval(iv); cd.style.display = 'none'; grab(v); }, 800);
      };
    }
    function grab(v) {
      var c = cnv(v.videoWidth, v.videoHeight); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      if (facing === 'user') { /* the picture is saved the right way round (not mirrored) */ }
      stop(); process(limit(c));
    }
    function limit(c) { var m = 1400, k = Math.min(1, m / Math.max(c.width, c.height)); if (k === 1) return c; var o2 = cnv(Math.round(c.width * k), Math.round(c.height * k)); o2.getContext('2d').drawImage(c, 0, 0, o2.width, o2.height); return o2; }
    function pick() {
      var f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = function () { var file = f.files && f.files[0]; if (file) fromFile(file); }; f.click();
    }
    function fromFile(file) {
      stop(); busy('Opening your photo…');
      var fr = new FileReader(); fr.onerror = function () { fail('We could not open that photo.'); };
      fr.onload = function () { var im = new Image(); im.onload = function () { var c = cnv(im.naturalWidth, im.naturalHeight); c.getContext('2d').drawImage(im, 0, 0); process(limit(c)); }; im.onerror = function () { fail('We could not read that picture. Try a normal photo (JPG or PNG).'); }; im.src = fr.result; };
      fr.readAsDataURL(file);
    }
    function busy(t) { root.innerHTML = head() + '<div style="margin-top:60px;text-align:center"><div class="sp"></div><p class="msg" id="vph-b">' + t + '</p></div>'; bind(); }
    function fail(t) { root.innerHTML = head() + '<p class="msg" style="margin-top:50px">' + t + '</p><div class="row"><button class="btn p" data-a="again">Try again</button></div>'; bind(); root.querySelector('[data-a=again]').onclick = camera; }
    async function process(c) {
      src = c; busy('Preparing your passport photo…');
      var t = setTimeout(function () { var b = root.querySelector('#vph-b'); if (b) b.textContent = 'Setting the white background… the first time can take a few seconds.'; }, 2500);
      try { result = await build(src, { bright: bright }); } catch (e) { clearTimeout(t); return fail('Something went wrong while preparing the photo. Please try again.'); }
      clearTimeout(t); review();
    }
    /* --- screen 2: review --- */
    function review() {
      var notes = result.notes, hard = notes.some(function (n) { return n.hard; });
      var items = (notes.ok || []).map(function (t) { return '<li>' + t + '</li>'; }).join('') + notes.map(function (n) { return '<li class="w">' + n.t + '</li>'; }).join('');
      root.innerHTML = head('Your passport photo') + '<div class="stage" style="background:#fff"><img alt="Your passport photo on a white background" id="vph-img"></div>' +
        '<div class="rg">Brightness<input type="range" min="-1" max="1" step="0.1" value="' + bright + '" id="vph-br" aria-label="Brightness"></div>' +
        '<ul class="list">' + items + '</ul>' +
        '<div class="row"><button class="btn" data-a="retake">↩ Retake</button><button class="btn p" data-a="use"' + (hard ? ' disabled' : '') + '>✓ Use this photo</button></div>' +
        '<p class="msg" style="font-size:12.5px">This photo appears on your Velos ID card, so make sure your face is clear, your expression is neutral and nothing covers your face.</p>';
      bind(); root.querySelector('#vph-img').src = result.canvas.toDataURL('image/jpeg', .92);
      root.querySelector('[data-a=retake]').onclick = camera;
      var br = root.querySelector('#vph-br'); br.onchange = function () { bright = +br.value; process(src); };
      root.querySelector('[data-a=use]').onclick = function () {
        result.canvas.toBlob(function (b) {
          var file = new File([b], 'passport-photo.jpg', { type: 'image/jpeg' });
          close(false); if (o.onDone) o.onDone(file, { white: true, ml: result.usedML, notes: notes.length });
        }, 'image/jpeg', .93);
      };
    }
    if (o.file) fromFile(o.file); else camera();
  }

  W.VelosPhoto = { open: open, _build: build, _wall: wallMask, _size: [OW, OH] };
})(window, document);
