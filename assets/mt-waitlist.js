(function () {
  function initToggle() {
    var btn = document.querySelector('[data-mtw-switch]');
    var room = document.querySelector('[data-mtw-room]');
    var label = document.querySelector('[data-mtw-toggle-label]');
    if (!btn || !room) return;
    btn.addEventListener('click', function () {
      var isWarm = room.classList.contains('is-warm');
      room.classList.toggle('is-warm', !isWarm);
      room.classList.toggle('is-cold', isWarm);
      btn.setAttribute('aria-pressed', String(!isWarm));
      if (label) label.textContent = !isWarm ? 'Luz cálida' : 'Luz fría';
    });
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
    initKitSelection();
  });
})();
