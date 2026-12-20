/* Temporary Christmas theme. Active 2026-12-21 00:00 through 2026-12-28 23:59
   Malaysia time (UTC+8). ?xmas=1 forces on, ?xmas=0 forces off. */
(function () {
  'use strict';

  var MYT_OFFSET_MS = 8 * 60 * 60 * 1000;
  // Compare Malaysia wall time by shifting the UTC epoch, then reading UTC fields.
  var START_MYT = Date.UTC(2026, 11, 21, 0, 0, 0, 0);
  var END_MYT = Date.UTC(2026, 11, 28, 23, 59, 59, 999);
  var BANNER_KEY = 'iht_xmas_banner_dismissed';
  var FLAKE_COUNT = 18;

  function malaysiaEpoch(nowMs) {
    return (typeof nowMs === 'number' ? nowMs : Date.now()) + MYT_OFFSET_MS;
  }

  function inDateWindow(nowMs) {
    var t = malaysiaEpoch(nowMs);
    return t >= START_MYT && t <= END_MYT;
  }

  function malaysiaDateStamp(nowMs) {
    var d = new Date(malaysiaEpoch(nowMs));
    var m = String(d.getUTCMonth() + 1).padStart(2, '0');
    var day = String(d.getUTCDate()).padStart(2, '0');
    return d.getUTCFullYear() + '-' + m + '-' + day;
  }

  function urlOverride() {
    try {
      var v = new URLSearchParams(location.search).get('xmas');
      if (v === '1') return true;
      if (v === '0') return false;
    } catch (e) {}
    return null;
  }

  function isActive() {
    var forced = urlOverride();
    if (forced !== null) return forced;
    return inDateWindow();
  }

  function bannerDismissedToday() {
    try {
      return localStorage.getItem(BANNER_KEY) === malaysiaDateStamp();
    } catch (e) {
      return false;
    }
  }

  function dismissBanner() {
    try { localStorage.setItem(BANNER_KEY, malaysiaDateStamp()); } catch (e) {}
    var el = document.getElementById('xmas-banner');
    if (el) el.remove();
  }

  function injectStyles() {
    if (document.getElementById('xmas-theme-style')) return;
    var css = [
      'html.xmas-theme .topbar{background:#B3202A;border-bottom:2px solid #1E7B45;color:#fff}',
      'html.xmas-theme .topbar h1,html.xmas-theme .hamburger-btn{color:#fff}',
      'html.xmas-theme .btn-primary{background:#1E7B45;color:#fff}',
      'html.xmas-theme .btn-primary:hover{background:#186339}',
      '#xmas-banner{display:flex;align-items:center;justify-content:space-between;gap:8px;',
      'padding:7px 12px;background:#1E7B45;color:#fff;font-size:13px;font-weight:600;',
      'line-height:1.3;border-bottom:1px solid rgba(255,255,255,.15)}',
      '#xmas-banner span{flex:1;min-width:0}',
      '#xmas-banner button{flex-shrink:0;background:transparent;border:none;color:#fff;',
      'font-size:18px;line-height:1;cursor:pointer;padding:4px 6px;border-radius:4px}',
      '#xmas-banner button:hover{background:rgba(255,255,255,.15)}',
      '#xmas-snow{position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden}',
      '#xmas-snow i{position:absolute;top:-12px;color:#fff;opacity:.75;font-style:normal;',
      'line-height:1;animation-name:xmas-fall;animation-timing-function:linear;animation-iteration-count:infinite}',
      '@keyframes xmas-fall{0%{transform:translateY(-10px)}100%{transform:translateY(110vh)}}',
      '@media (max-width:420px){#xmas-banner{font-size:12px;padding:6px 10px}}',
      '@media (prefers-reduced-motion:reduce){#xmas-snow{display:none!important}}'
    ].join('');
    var style = document.createElement('style');
    style.id = 'xmas-theme-style';
    style.textContent = css;
    document.head.appendChild(style);
  }

  function addBanner() {
    if (bannerDismissedToday()) return;
    if (document.getElementById('xmas-banner')) return;
    var topbar = document.querySelector('.topbar');
    if (!topbar || !topbar.parentNode) return;
    var banner = document.createElement('div');
    banner.id = 'xmas-banner';
    banner.setAttribute('role', 'status');
    var text = document.createElement('span');
    text.textContent = '🎄 Merry Christmas from Ipoh Hydrotech';
    var close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Dismiss Christmas banner');
    close.textContent = '×';
    close.addEventListener('click', dismissBanner);
    banner.appendChild(text);
    banner.appendChild(close);
    topbar.parentNode.insertBefore(banner, topbar.nextSibling);
  }

  function addSnow() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (document.getElementById('xmas-snow')) return;
    var layer = document.createElement('div');
    layer.id = 'xmas-snow';
    layer.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < FLAKE_COUNT; i++) {
      var flake = document.createElement('i');
      flake.textContent = '❄';
      flake.style.left = (Math.random() * 100) + '%';
      flake.style.fontSize = (8 + Math.random() * 8) + 'px';
      flake.style.animationDuration = (8 + Math.random() * 8) + 's';
      flake.style.animationDelay = (-Math.random() * 12) + 's';
      flake.style.opacity = String(0.35 + Math.random() * 0.45);
      layer.appendChild(flake);
    }
    document.body.appendChild(layer);
  }

  function applyTheme() {
    injectStyles();
    document.documentElement.classList.add('xmas-theme');
    addBanner();
    addSnow();
  }

  function start() {
    if (!isActive()) return;
    applyTheme();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
