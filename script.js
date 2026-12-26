/* TKF site behaviour: menu, zone tagging on the thermal feeds. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- menu ----
  var nav = document.getElementById('nav'), toggle = document.getElementById('nav-toggle');
  if (nav && toggle) {
    var setOpen = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'CLOSE' : 'MENU';
      document.documentElement.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', function () { setOpen(false); });
  }

  // ---- hero: the scale is the scoring table ----
  var READ = {
    body: '// Body tag. 3 pts. That is the round.',
    limb: '// Limb tag. 1 pt.',
    ring: '// Ring-out. 1 pt to the opponent.',
    head: '// Head contact. Disqualified.'
  };
  function ready(fn) {
    if (document.querySelector('canvas.is-live')) fn(); else document.addEventListener('thermal:ready', fn, { once: true });
  }
  var scale = document.getElementById('scale'), feed = document.getElementById('feed'), read = document.getElementById('read');
  if (scale && feed) ready(function () {
    var zones = scale.querySelectorAll('.zone'), timer = 0, touched = false, turn = 0;
    function fire(zone, by, announce) {
      if (!feed.thermal) return;
      feed.thermal.tag(zone, by);
      zones.forEach(function (z) { z.setAttribute('aria-pressed', String(z.dataset.zone === zone)); });
      if (announce) read.textContent = READ[zone];
      clearTimeout(timer);
      timer = setTimeout(function () { zones.forEach(function (z) { z.setAttribute('aria-pressed', 'false'); }); }, 2600);
    }
    zones.forEach(function (z) {
      z.addEventListener('click', function () { touched = true; turn++; fire(z.dataset.zone, turn % 2 ? 'A' : 'B', true); });
    });
    // an unprompted exchange now and then, until the visitor takes over
    if (!reduce) {
      var demo = ['body', 'limb', 'ring', 'limb'], i = 0;
      setInterval(function () {
        if (touched || document.hidden || feed.thermal.busy()) return;
        var r = feed.getBoundingClientRect();
        if (r.bottom < 80 || r.top > window.innerHeight) return;
        read.setAttribute('aria-live', 'off');
        fire(demo[i % demo.length], i % 2 ? 'B' : 'A', true);
        read.setAttribute('aria-live', 'polite'); i++;
      }, 5600);
    }
  });

  // ---- rules: the table drives the body map ----
  var scores = document.getElementById('scores'), map = document.getElementById('bodymap'), zr = document.getElementById('zone-read');
  if (scores && map) ready(function () {
    var TEXT = { body: '// Body. Torso or outer body. 3 pts.', limb: '// Limb. Arm or leg. 1 pt.', head: '// Head or neck. Never a target. DQ.' };
    var rows = scores.querySelectorAll('tr[data-zone]');
    function pick(zone) {
      rows.forEach(function (r) {
        var on = r.dataset.zone === zone;
        r.classList.toggle('is-on', on && zone !== 'head');
        r.querySelector('button').setAttribute('aria-pressed', String(on));
      });
      if (map.thermal) map.thermal.zone(zone);
      zr.textContent = zone ? TEXT[zone] : '// Select body, limb or head.';
    }
    rows.forEach(function (r) {
      r.querySelector('button').addEventListener('click', function () {
        pick(r.querySelector('button').getAttribute('aria-pressed') === 'true' ? null : r.dataset.zone);
      });
      r.addEventListener('mouseenter', function () { if (map.thermal) map.thermal.zone(r.dataset.zone); });
      r.addEventListener('mouseleave', function () {
        var held = scores.querySelector('button[aria-pressed="true"]');
        if (map.thermal) map.thermal.zone(held ? held.closest('tr').dataset.zone : null);
      });
    });
  });

  // ---- email signup popup ----
  // Shown once per visitor, after a pause or some scrolling. Not on the register page, which has its own form.
  (function signup() {
    var KEY = 'tkf-signup', DAYS = 30;
    if (!window.HTMLDialogElement || /register/.test(location.pathname)) return;
    var seen = null;
    try { seen = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* storage blocked */ }
    if (seen && (seen.done || Date.now() - seen.t < DAYS * 864e5)) return;
    var remember = function (done) { try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), done: !!done })); } catch (e) { /* ignore */ } };

    var d = document.createElement('dialog');
    d.className = 'signup'; d.setAttribute('aria-labelledby', 'signup-title');
    d.innerHTML =
      '<button class="signup__close" type="button" aria-label="Close">Close</button>' +
      '<p class="label signup__eyebrow">Fight night news</p>' +
      '<h2 id="signup-title">Know when the <span>next bout</span> is called.</h2>' +
      '<p class="signup__lead">One email when a date is set and when registration opens. Nothing else.</p>' +
      '<form class="signup__form" name="tkf-signup" method="POST" action="/" novalidate>' +
        '<input type="hidden" name="form-name" value="tkf-signup">' +
        '<input type="hidden" name="page" value="' + location.pathname + '">' +
        '<p class="signup__trap" aria-hidden="true"><label>Company <input type="text" name="company" tabindex="-1" autocomplete="off"></label></p>' +
        '<label for="signup-email">Email address</label>' +
        '<div class="signup__row"><input id="signup-email" type="email" name="email" autocomplete="email" required aria-describedby="signup-status">' +
        '<button class="btn" type="submit">Sign me up</button></div>' +
        '<p class="signup__status" id="signup-status" role="status"></p>' +
      '</form>' +
      '<button class="signup__no" type="button">No thanks</button>';
    document.body.appendChild(d);

    var form = d.querySelector('form'), email = d.querySelector('#signup-email'), status = d.querySelector('.signup__status');
    var submit = form.querySelector('button[type="submit"]'), opened = false;
    function open() {
      if (opened || d.open || (nav && nav.classList.contains('is-open'))) return;
      opened = true; cleanup(); d.showModal(); email.focus();
    }
    function close() { if (d.open) d.close(); }
    d.addEventListener('close', function () { if (!d.dataset.done) remember(false); });
    d.addEventListener('click', function (e) { if (e.target === d) close(); });   // click on the backdrop
    d.querySelector('.signup__close').addEventListener('click', close);
    d.querySelector('.signup__no').addEventListener('click', close);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!email.value.trim() || !email.checkValidity()) {
        status.textContent = 'Enter a valid email address.'; status.className = 'signup__status is-bad'; email.setAttribute('aria-invalid', 'true'); email.focus(); return;
      }
      email.removeAttribute('aria-invalid');
      submit.disabled = true; submit.textContent = 'Sending'; status.textContent = ''; status.className = 'signup__status';
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
        .then(function (r) { if (!r.ok) throw new Error(String(r.status)); })
        .then(function () {
          d.dataset.done = '1'; remember(true);
          d.querySelector('h2').innerHTML = 'You are <span>on the list.</span>';
          d.querySelector('.signup__lead').textContent = 'We will write when the next date is set.';
          form.hidden = true;
          var no = d.querySelector('.signup__no'); no.textContent = 'Back to the site'; no.className = 'btn signup__done'; no.focus();
        })
        .catch(function () {
          submit.disabled = false; submit.textContent = 'Sign me up';
          status.textContent = 'That did not send. Check your connection and try again.'; status.className = 'signup__status is-bad';
        });
    });

    var timer = setTimeout(open, 9000);
    function onScroll() { if (window.scrollY > (document.documentElement.scrollHeight - window.innerHeight) * 0.45) open(); }
    function cleanup() { clearTimeout(timer); window.removeEventListener('scroll', onScroll); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.tkfSignup = open;
  })();
})();
