(function () {
  function initToggle() {
    var btn = document.querySelector('[data-mtw-switch]');
    var demo = document.querySelector('[data-mtw-demo]');
    var label = document.querySelector('[data-mtw-toggle-label]');
    if (!btn || !demo) return;
    btn.addEventListener('click', function () {
      var isWarm = demo.dataset.mtwState === 'warm';
      demo.dataset.mtwState = isWarm ? 'cold' : 'warm';
      btn.setAttribute('aria-pressed', String(!isWarm));
      if (label) label.textContent = !isWarm ? 'Luz cálida (después)' : 'Luz fría (antes)';
    });
  }

  function initBeforeAfter() {
    var slider = document.querySelector('[data-mtw-ba-slider]');
    var afterWrap = document.querySelector('[data-mtw-ba-after]');
    var handle = document.querySelector('[data-mtw-ba-handle]');
    if (!slider || !afterWrap || !handle) return;

    function syncImageWidth() {
      var width = slider.getBoundingClientRect().width;
      afterWrap.style.setProperty('--mtw-ba-full-width', width + 'px');
      var img = afterWrap.querySelector('.mtw-ba-img');
      if (img) img.style.width = width + 'px';
    }

    function setPosition(ratio) {
      ratio = Math.min(1, Math.max(0, ratio));
      afterWrap.style.width = (ratio * 100) + '%';
      handle.style.left = (ratio * 100) + '%';
    }

    function ratioFromEvent(clientX) {
      var rect = slider.getBoundingClientRect();
      return (clientX - rect.left) / rect.width;
    }

    var dragging = false;
    slider.addEventListener('pointerdown', function (e) {
      dragging = true;
      setPosition(ratioFromEvent(e.clientX));
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      setPosition(ratioFromEvent(e.clientX));
    });
    window.addEventListener('pointerup', function () { dragging = false; });
    window.addEventListener('resize', syncImageWidth);

    syncImageWidth();
    setPosition(0.5);
  }

  function captureUtm() {
    try {
      var params = new URLSearchParams(window.location.search);
      var source = params.get('utm_source');
      if (source) {
        sessionStorage.setItem('mtw_utm_source', source.toLowerCase());
      }
    } catch (e) { /* almacenamiento no disponible, seguimos sin romper nada */ }
  }

  function getUtmSource() {
    try {
      return sessionStorage.getItem('mtw_utm_source') || 'directo';
    } catch (e) {
      return 'directo';
    }
  }

  function trackKitClick(kitSlug) {
    try {
      if (window.fbq) window.fbq('trackCustom', 'ClickKit', { kit: kitSlug });
      if (window.ttq) window.ttq.track('ClickButton', { content_name: 'kit_' + kitSlug });
    } catch (e) { /* si no hay píxel configurado, no pasa nada */ }
  }

  function initKitSelection() {
    var pills = document.querySelectorAll('[data-mtw-pill]');
    var tagsField = document.querySelector('[data-mtw-tags-field]');
    var formSection = document.getElementById('mtw-form');

    function selectKit(slug) {
      pills.forEach(function (p) {
        p.setAttribute('aria-pressed', String(p.dataset.mtwPill === slug));
      });
      if (tagsField) {
        tagsField.value = 'lista-espera, kit-' + slug + ', origen-' + getUtmSource();
      }
    }

    pills.forEach(function (p) {
      p.addEventListener('click', function () { selectKit(p.dataset.mtwPill); });
    });

    document.querySelectorAll('[data-mtw-elegir-kit]').forEach(function (btnEl) {
      btnEl.addEventListener('click', function () {
        var slug = btnEl.dataset.mtwElegirKit;
        selectKit(slug);
        trackKitClick(slug);
        if (formSection) formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Fija el origen aunque el usuario no toque ningún botón de kit
    if (tagsField) {
      var current = tagsField.value || 'lista-espera, kit-habitacion';
      tagsField.value = current + ', origen-' + getUtmSource();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    captureUtm();
    initToggle();
    initBeforeAfter();
    initKitSelection();
  });
})();
