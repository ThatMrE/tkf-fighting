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
})();
