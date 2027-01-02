(function () {
  'use strict';

  var STORAGE_KEY = 'pg_font_scale_v1';
  var MIN_SCALE = 0.85;
  var MAX_SCALE = 1.5;
  var STEP = 0.05;
  var DEFAULT_SCALE = 1.0;

  var PRESETS = [
    { label: '小', scale: 0.9 },
    { label: '标准', scale: 1.0 },
    { label: '大', scale: 1.15 },
    { label: '特大', scale: 1.3 }
  ];

  function clamp(val) {
    var n = parseFloat(val);
    if (!isFinite(n)) return DEFAULT_SCALE;
    n = Math.round(n * 100) / 100;
    if (n < MIN_SCALE) return MIN_SCALE;
    if (n > MAX_SCALE) return MAX_SCALE;
    return n;
  }

  function loadScale() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) return clamp(saved);
    } catch (e) {}
    return DEFAULT_SCALE;
  }

  function saveScale(scale) {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(scale));
    } catch (e) {}
  }

  function applyScale(scale) {
    var s = clamp(scale);
    var root = document.documentElement;
    root.style.setProperty('--font-scale', String(s));
    root.style.fontSize = (16 * s).toFixed(2) + 'px';
    if (s >= 1.15) {
      root.setAttribute('data-font-large', 'true');
    } else {
      root.removeAttribute('data-font-large');
    }
    return s;
  }

  // Apply immediately to avoid FOUC
  var currentScale = applyScale(loadScale());

  function injectStyles() {
    if (document.getElementById('pg-font-ctrl-style')) return;
    var css = [
      'html,body{max-width:100%;overflow-x:clip}',
      '.pg-fc-wrap{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9999;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",system-ui,sans-serif;font-size:14px;line-height:1.4;color:#18323e}',
      '.pg-fc-wrap.pg-fc-lift{bottom:calc(78px + env(safe-area-inset-bottom,0px))}',
      '.pg-fc-wrap *{box-sizing:border-box;font-family:inherit}',
      '.pg-fc-fab{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:46px;height:42px;padding:0 13px;border-radius:999px;border:1px solid rgba(24,50,62,.18);background:rgba(255,255,255,.94);color:#143a47;font-size:14px;font-weight:700;letter-spacing:.3px;box-shadow:0 6px 20px rgba(12,34,48,.16);cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:transform .15s ease,box-shadow .15s ease}',
      '.pg-fc-fab:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(12,34,48,.22)}',
      '.pg-fc-fab:active{transform:scale(.96)}',
      '.pg-fc-fab-badge{font-size:11px;font-weight:600;opacity:.75}',
      '.pg-fc-panel{position:absolute;right:0;bottom:52px;width:min(268px,calc(100vw - 28px));padding:14px;border-radius:14px;border:1px solid rgba(24,50,62,.15);background:rgba(255,255,255,.97);color:#18323e;box-shadow:0 14px 36px rgba(12,34,48,.22);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transform-origin:bottom right;transition:opacity .15s ease,transform .15s ease}',
      '.pg-fc-panel[hidden]{display:none!important}',
      '.pg-fc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}',
      '.pg-fc-title{font-size:13px;font-weight:700;margin:0}',
      '.pg-fc-val{font-size:12px;font-weight:700;color:#0f6c66;background:rgba(15,108,102,.1);padding:2px 8px;border-radius:999px;font-variant-numeric:tabular-nums}',
      '.pg-fc-row{display:flex;align-items:center;gap:8px;margin-bottom:10px}',
      '.pg-fc-step{flex:0 0 auto;min-width:40px;height:34px;min-height:34px;padding:0 10px;border-radius:8px;border:1px solid rgba(24,50,62,.18);background:#f4f7f8;color:inherit;font-size:13px;font-weight:700;cursor:pointer}',
      '.pg-fc-step:hover{border-color:#0f6c66}',
      '.pg-fc-step:disabled{opacity:.4;cursor:not-allowed}',
      '.pg-fc-range{flex:1;min-width:0;margin:0;accent-color:#0f6c66;cursor:pointer;height:24px}',
      '.pg-fc-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}',
      '.pg-fc-preset{height:32px;min-height:32px;padding:0 4px;border-radius:8px;border:1px solid rgba(24,50,62,.16);background:#f7f9fa;color:inherit;font-size:12px;font-weight:600;cursor:pointer}',
      '.pg-fc-preset.is-active{background:#0f6c66;border-color:#0f6c66;color:#fff}',
      '.pg-fc-wrap.pg-fc-dark .pg-fc-fab{background:rgba(41,42,41,.94);color:#f0efec;border-color:rgba(131,189,162,.35);box-shadow:0 6px 22px rgba(0,0,0,.4)}',
      '.pg-fc-wrap.pg-fc-dark .pg-fc-panel{background:rgba(36,38,36,.97);color:#f0efec;border-color:rgba(131,189,162,.3);box-shadow:0 14px 38px rgba(0,0,0,.48)}',
      '.pg-fc-wrap.pg-fc-dark .pg-fc-val{color:#83bda2;background:rgba(131,189,162,.16)}',
      '.pg-fc-wrap.pg-fc-dark .pg-fc-step,.pg-fc-wrap.pg-fc-dark .pg-fc-preset{background:#323432;border-color:#454945;color:#f0efec}',
      '.pg-fc-wrap.pg-fc-dark .pg-fc-range{accent-color:#83bda2}',
      '.pg-fc-wrap.pg-fc-dark .pg-fc-preset.is-active{background:#3c8768;border-color:#3c8768;color:#fff}',
      '@media print{.pg-fc-wrap{display:none!important}}'
    ].join('');
    var style = document.createElement('style');
    style.id = 'pg-font-ctrl-style';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function isDarkTheme() {
    var root = document.documentElement;
    if (root.getAttribute('data-theme') === 'dark') return true;
    if (root.getAttribute('data-theme') === 'light') return false;
    return false;
  }

  function mountWidget() {
    if (!document.body || document.getElementById('pg-font-ctrl')) return;
    injectStyles();

    var wrap = document.createElement('div');
    wrap.id = 'pg-font-ctrl';
    wrap.className = 'pg-fc-wrap';

    function syncThemeAndPosition() {
      wrap.classList.toggle('pg-fc-dark', isDarkTheme());
      var hasBottomNav = !!document.querySelector('.bottom-nav');
      wrap.classList.toggle('pg-fc-lift', hasBottomNav);
    }

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'pg-fc-fab';
    fab.setAttribute('aria-label', '调节页面字体大小');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'pg-font-ctrl-panel');

    var fabLabel = document.createElement('span');
    fabLabel.textContent = 'Aa';
    var fabBadge = document.createElement('span');
    fabBadge.className = 'pg-fc-fab-badge';
    fab.appendChild(fabLabel);
    fab.appendChild(fabBadge);

    var panel = document.createElement('div');
    panel.id = 'pg-font-ctrl-panel';
    panel.className = 'pg-fc-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', '字体大小调节');
    panel.hidden = true;

    var head = document.createElement('div');
    head.className = 'pg-fc-head';
    var title = document.createElement('p');
    title.className = 'pg-fc-title';
    title.textContent = '字体大小';
    var valText = document.createElement('span');
    valText.className = 'pg-fc-val';
    head.appendChild(title);
    head.appendChild(valText);

    var row = document.createElement('div');
    row.className = 'pg-fc-row';

    var btnMinus = document.createElement('button');
    btnMinus.type = 'button';
    btnMinus.className = 'pg-fc-step';
    btnMinus.setAttribute('aria-label', '缩小字体');
    btnMinus.textContent = 'A-';

    var range = document.createElement('input');
    range.type = 'range';
    range.className = 'pg-fc-range';
    range.min = String(MIN_SCALE);
    range.max = String(MAX_SCALE);
    range.step = String(STEP);
    range.setAttribute('aria-label', '字体缩放比例');

    var btnPlus = document.createElement('button');
    btnPlus.type = 'button';
    btnPlus.className = 'pg-fc-step';
    btnPlus.setAttribute('aria-label', '放大字体');
    btnPlus.textContent = 'A+';

    row.appendChild(btnMinus);
    row.appendChild(range);
    row.appendChild(btnPlus);

    var presetsBox = document.createElement('div');
    presetsBox.className = 'pg-fc-presets';
    var presetBtns = [];
    for (var i = 0; i < PRESETS.length; i++) {
      (function (p) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pg-fc-preset';
        b.textContent = p.label;
        b.addEventListener('click', function () {
          setScale(p.scale);
        });
        presetsBox.appendChild(b);
        presetBtns.push({ el: b, scale: p.scale });
      })(PRESETS[i]);
    }

    panel.appendChild(head);
    panel.appendChild(row);
    panel.appendChild(presetsBox);
    wrap.appendChild(panel);
    wrap.appendChild(fab);
    document.body.appendChild(wrap);

    function renderState() {
      var pct = Math.round(currentScale * 100);
      valText.textContent = pct + '%';
      fabBadge.textContent = pct === 100 ? '' : pct + '%';
      range.value = String(currentScale);
      btnMinus.disabled = currentScale <= MIN_SCALE + 0.001;
      btnPlus.disabled = currentScale >= MAX_SCALE - 0.001;
      for (var j = 0; j < presetBtns.length; j++) {
        var active = Math.abs(presetBtns[j].scale - currentScale) < 0.01;
        presetBtns[j].el.classList.toggle('is-active', active);
        presetBtns[j].el.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }

    function setScale(next) {
      currentScale = applyScale(next);
      saveScale(currentScale);
      renderState();
    }

    function setOpen(open) {
      panel.hidden = !open;
      fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    fab.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(panel.hidden);
    });

    panel.addEventListener('click', function (e) {
      e.stopPropagation();
    });

    btnMinus.addEventListener('click', function () {
      setScale(currentScale - STEP);
    });

    btnPlus.addEventListener('click', function () {
      setScale(currentScale + STEP);
    });

    range.addEventListener('input', function () {
      setScale(range.value);
    });

    document.addEventListener('click', function () {
      if (!panel.hidden) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) setOpen(false);
    });

    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEY && e.newValue !== null) {
        currentScale = applyScale(e.newValue);
        renderState();
      }
    });

    syncThemeAndPosition();
    renderState();

    if (typeof MutationObserver !== 'undefined') {
      var obs = new MutationObserver(syncThemeAndPosition);
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountWidget);
  } else {
    mountWidget();
  }
})();
