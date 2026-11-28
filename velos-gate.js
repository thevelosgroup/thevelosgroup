/* Velos role landing: every sign-in screen speaks to its own audience (riders, sales agents, stores, restaurants,
   partners, staff, customers) instead of one generic page. It wraps the existing sign-in card without changing how
   sign-in works: a hero above it, and "why / how it works / what you need" below it. Add one line to a page:
   <script src="velos-gate.js" defer></script>   (the role is chosen from the page name) */
(function (W, D) {
  if (W.__vgate) return; W.__vgate = 1;
  var PATH = (location.pathname.split('/').pop() || '').toLowerCase().replace('.html', '');
  var C = {
    rider: { tag: 'Velos Riders', h: 'Deliver with pride. Get paid for every trip.', p: 'Join the verified delivery team that brings food and shopping to customers across Uganda.',
      why: [['💰', 'Paid per delivery', 'See the amount before you accept. Earnings are paid on a regular schedule to your mobile money.'], ['🛵', 'Clear, fair jobs', 'Pick-up and drop-off details, distance and customer contact, all in one place.'], ['🪪', 'Verified and recognised', 'Your Velos ID card and reflector jacket show customers you are genuine.'], ['📸', 'Protected by proof', 'Photo proof at pick-up and delivery protects you from disputes.']],
      steps: ['Create your login', 'Complete your rider profile: ID, permit and vehicle', 'Read and sign your agreement online', 'Get approved, collect your ID card and start earning'],
      need: ['A valid riding permit (motorcycle) or a roadworthy bicycle', 'A registered motorcycle or bicycle', 'Your National ID', 'A smartphone with WhatsApp and mobile money', 'A helmet, and willingness to wear the Velos jacket'], note: 'Every application is reviewed by the Velos team before you can start.' },
    agent: { tag: 'Velos Sales Agents', h: 'Build your own income. Help businesses grow around you.', p: 'Introduce shops, restaurants and customers to Velos and earn on every completed, paid sale.',
      why: [['🔗', 'Your own agent code and link', 'Every sale you bring in is credited to you automatically.'], ['📊', 'Live tracking', 'See your sales, earnings and payouts in the app at any time.'], ['🪪', 'Official Velos ID card', 'Customers and businesses can scan it to confirm you are genuine.'], ['🤝', 'Support and materials', 'Approved materials and a team that helps you succeed.']],
      steps: ['Create your login', 'Complete your agent profile', 'Read and sign your agreement online', 'Get approved, receive your ID card and your agent code'],
      need: ['Your National ID', 'A smartphone and a mobile money number for payouts', 'Honest, respectful selling', 'Good knowledge of your area'], note: 'Your terms are set out in your agreement. Every application is reviewed before you can start.' },
    vendor: { tag: 'Velos Partner Stores', h: 'Open your store. We bring the customers.', p: 'From honey and fish to electronics and fashion, small businesses sell on Velos with delivery, payments and marketing handled for them.',
      why: [['🌍', 'Reach more customers', 'Your products are shown across Uganda and East Africa.'], ['🛵', 'We deliver for you', 'Velos riders collect from your door and deliver with photo proof.'], ['💳', 'We collect the money', 'Customers pay Velos. You are paid for every completed order.'], ['📣', 'We do the marketing', 'Your store is promoted on the website, apps and social channels.']],
      steps: ['Create your login', 'Choose what you sell and pin your exact location', 'Pay the one-time registration fee', 'Read and sign the agreement written for your goods', 'Get verified and go live'],
      need: ['Your business details, or your National ID if you are an individual seller', 'A mobile money or bank account for payouts', 'Clear photos and prices for your products'], note: '' },
    restaurant: { tag: 'Velos Foods Partners', h: 'Put your kitchen in front of hungry customers.', p: 'Receive orders, manage your menu and track your payouts, with Velos riders collecting for delivery.',
      why: [['🍽️', 'Orders in real time', 'New orders reach you the moment customers pay.'], ['🛵', 'Riders collect for you', 'Velos riders pick up and deliver. You focus on the food.'], ['📋', 'Your menu, your control', 'Update dishes, prices and availability whenever you need.'], ['💰', 'Clear payouts', 'See every order and every payout in one place.']],
      steps: ['Create your login', 'Complete your restaurant profile and pin your location', 'Add your menu and documents', 'Read and sign your agreement online', 'Get verified and start receiving orders'],
      need: ['Your trading licence', 'A health or food-handling certificate', 'Your exact location', 'Clear photos of your dishes and prices'], note: '' },
    partner: { tag: 'Velos Partner Network', h: 'Get booked by verified clients.', p: 'For skilled technicians and security companies: receive jobs, build your reputation and get paid safely.',
      why: [['🛠️', 'Jobs sent to you', 'Clients book through Velos and the job comes to your phone.'], ['✅', 'A verified profile', 'Your Velos verification builds trust with every client.'], ['🔒', 'Safe, clear payments', 'Payouts are shown before you accept a job.'], ['📈', 'Grow your reputation', 'Good work leads to more jobs.']],
      steps: ['Create your login with the same email you used to apply', 'Wait for the Velos team to verify you', 'Read and sign your agreement online', 'Start receiving jobs'],
      need: ['The email address used on your application', 'Your ID and any licences for your trade', 'A phone number clients can reach'], note: '' },
    account: { tag: 'My Velos Account', h: 'Everything you order, in one place.', p: 'Sign in to follow your orders, save your details and get updates from The Velos Group.',
      why: [['📦', 'Track every order', 'Food, shopping, services and stays, all in one list.'], ['🔁', 'Order again quickly', 'Your details are saved, so checkout takes seconds.'], ['🔔', 'Stay informed', 'Updates when your order is confirmed, on the way and delivered.'], ['🧾', 'Receipts on hand', 'Find your receipts and bookings whenever you need them.']], steps: [], need: [], note: '' },
    admin: { tag: 'Velos Staff Portal', h: 'Authorised personnel only.', p: 'Sign in with your Velos staff account. Access is granted by the Velos administrator.',
      why: [['🔐', 'Two-step verification', 'Staff accounts are protected with a second code.'], ['🧾', 'Every action is logged', 'Changes are recorded against your name.']], steps: [], need: [], note: 'If you have lost access, contact the Velos administrator. Do not share your sign-in with anyone.' }
  };
  C.team = Object.assign({}, C.admin, { tag: 'Velos Team Portal', h: 'For the Velos team.', p: 'Accountants, customer relations and staff sign in here. Access is granted by the Velos administrator.' });
  var R = C[PATH]; if (!R) return;
  var CSS = '.vg{font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;color:#f4f1ea;margin:0 0 16px}.vg *{box-sizing:border-box}'
    + '.vg-hero{border:1px solid #2a3560;border-radius:18px;padding:22px 18px;background:radial-gradient(120% 140% at 0% 0%,#17265a 0%,#0f1730 55%,#0a1024 100%);position:relative;overflow:hidden}'
    + '.vg-hero:after{content:"";position:absolute;right:-60px;top:-60px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(232,199,102,.22),transparent 70%)}'
    + '.vg-logo{display:flex;align-items:center;gap:10px;margin-bottom:14px;padding-right:48px}.vg-logo img{height:34px;width:auto}.vg-logo b{font:700 11px system-ui;letter-spacing:.2em;text-transform:uppercase;color:#e8c766}'
    + '.vg-hero h1{font:700 clamp(24px,6vw,34px)/1.18 Georgia,serif;margin:0 0 10px;color:#fff;position:relative;z-index:1}.vg-hero p{margin:0;color:#c9d1e6;font-size:15px;position:relative;z-index:1}'
    + '.vg-sec{margin:20px 0 6px}.vg-sec h2{font:700 12px system-ui;letter-spacing:.14em;text-transform:uppercase;color:#e8c766;margin:0 0 10px}'
    + '.vg-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:340px){.vg-g{grid-template-columns:1fr}}.vg-i{padding:12px}.vg-i span{font-size:12.5px}'
    + '.vg-i{border:1px solid #2a3560;border-radius:14px;padding:14px;background:#0f1730}.vg-i i{font-style:normal;font-size:22px;display:block;margin-bottom:6px}.vg-i b{display:block;font-size:15px;margin-bottom:3px}.vg-i span{color:#a3adc6;font-size:13.5px;line-height:1.45}'
    + '.vg-st{list-style:none;margin:0;padding:0;counter-reset:s}.vg-st li{counter-increment:s;position:relative;padding:0 0 14px 40px;color:#dfe5f5;font-size:14.5px;min-height:30px}.vg-st li:before{content:counter(s);position:absolute;left:0;top:-1px;width:28px;height:28px;border-radius:50%;background:#e8c766;color:#080d1f;font:700 14px/28px system-ui;text-align:center}'
    + '.vg-st li:not(:last-child):after{content:"";position:absolute;left:13px;top:30px;bottom:2px;width:2px;background:#2a3560}'
    + '.vg-nd{list-style:none;margin:0;padding:0}.vg-nd li{padding:5px 0 5px 26px;position:relative;color:#dfe5f5;font-size:14.5px}.vg-nd li:before{content:"✓";position:absolute;left:0;color:#7fd99a;font-weight:700}'
    + '.vg-wide.vg{width:calc(100% - 24px);max-width:520px;margin:14px auto 0}.vg-note{margin:14px 0 0;color:#8f9bb8;font-size:13px}.vg-hd{display:none!important}.vg-lead{margin:18px 0 8px;font:700 12px system-ui;letter-spacing:.14em;text-transform:uppercase;color:#e8c766}';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hero() {
    var d = D.createElement('div'); d.className = 'vg vg-top' + (PATH === 'admin' || PATH === 'team' ? ' vg-wide' : ''); d.setAttribute('data-vg', '1');
    d.innerHTML = '<div class="vg-hero"><div class="vg-logo"><img src="logo-mark.png" alt="" onerror="this.style.display=\'none\'"><b>' + esc(R.tag) + '</b></div><h1>' + esc(R.h) + '</h1><p>' + esc(R.p) + '</p></div>'
      + (R.why.length ? '<div class="vg-sec"><h2>Why ' + (PATH === 'admin' || PATH === 'team' ? 'it is secure' : 'Velos') + '</h2><div class="vg-g">' + R.why.map(function (w) { return '<div class="vg-i"><i>' + w[0] + '</i><b>' + esc(w[1]) + '</b><span>' + esc(w[2]) + '</span></div>'; }).join('') + '</div></div>' : '')
      + (R.steps.length || R.need.length || PATH === 'account' ? '' : '') + '<div class="vg-lead">' + (PATH === 'admin' || PATH === 'team' ? 'Staff sign-in' : PATH === 'account' ? 'Sign in or create your account' : 'Sign in or get started') + '</div>';
    return d;
  }
  function after() {
    if (!R.steps.length && !R.need.length && !R.note) return null;
    var d = D.createElement('div'); d.className = 'vg' + (PATH === 'admin' || PATH === 'team' ? ' vg-wide' : ''); d.setAttribute('data-vg', '2');
    d.innerHTML = (R.steps.length ? '<div class="vg-sec"><h2>How it works</h2><ol class="vg-st">' + R.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' : '')
      + (R.need.length ? '<div class="vg-sec"><h2>What you need</h2><ul class="vg-nd">' + R.need.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' : '')
      + (R.note ? '<p class="vg-note">' + esc(R.note) + '</p>' : '');
    return d;
  }
  function inject() {
    var em = D.getElementById('em'), pw = D.getElementById('pw'); if (!em || !pw) return;
    var card = em.closest('.c') || em.closest('#login') || em.closest('.box'); if (!card) return;
    var host = card.parentElement; if (!host) return; CARD = card; if (host.querySelector('[data-vg]')) { sync(); return; }
    /* hide the old plain title and tagline that sat above the sign-in card (not the card itself) */
    Array.prototype.forEach.call(host.children, function (ch) { if (ch === card) return; if (ch.compareDocumentPosition(card) & 4) { if (/^(H1|P)$/.test(ch.tagName) || ch.classList.contains('pg') || (ch.tagName === 'DIV' && !ch.querySelector('input') && ch.querySelector('h1,h2,img'))) ch.classList.add('vg-hd'); } });
    var top = hero(); host.insertBefore(top, host.firstChild);
    var aft = after(); if (aft) { if (card.nextSibling) host.insertBefore(aft, card.nextSibling); else host.appendChild(aft); }
    sync();
  }
  /* the landing blocks belong to the sign-in screen only: hide them as soon as the person is signed in and the sign-in card is gone */
  var CARD = null;
  function sync() { if (!CARD) return; var on = CARD.getClientRects().length > 0 && getComputedStyle(CARD).visibility !== 'hidden'; Array.prototype.forEach.call(D.querySelectorAll('[data-vg]'), function (e) { e.style.display = on ? '' : 'none'; }); }
  var st = D.createElement('style'); st.textContent = CSS; D.head.appendChild(st);
  var t = null; function go() { clearTimeout(t); t = setTimeout(inject, 60); }
  function start() { inject(); try { new MutationObserver(go).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); } catch (e) {} }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})(window, document);
