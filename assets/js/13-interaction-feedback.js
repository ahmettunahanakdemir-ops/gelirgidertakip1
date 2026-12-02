// ============================================================================
//  Akış Bütçe — Etkileşim geri bildirim
// ----------------------------------------------------------------------------
//  Bu dosya etkileşim geri bildirim ile ilgili kodları içerir.
//  Başlıca fonksiyonlar: release.
//  Konum: 00-Guncel-Calisma/Kaynak/gelirgidertakip1-main/assets/js/
//
//  Bölümler:
//    1. Ayarlar, sabitler ve durum
//    2. Fonksiyonlar
//    3. Başlangıç ve olay bağlantıları
// ============================================================================

// ----------------------------------------------------------------------------
//  Sayfa yüklenince bir kez çalışan bölüm (IIFE).
//  İçindeki değişkenler dışarıya sızmaz.
// ----------------------------------------------------------------------------
// Visual feedback starts on contact; actual actions retain their native click handling.
(() => {
  // ==========================================================================
  //  1) AYARLAR, SABİTLER VE DURUM
  // ==========================================================================

  let pressed = null;


  // ==========================================================================
  //  2) FONKSİYONLAR
  // ==========================================================================

  // --------------------------------------------------------------------------
  //  release()
  //  Sürüm paketi işlemini yapar.
  // --------------------------------------------------------------------------
  const release = () => {
    pressed?.classList.remove('is-touch-pressed');
    pressed = null;
  };


  // ==========================================================================
  //  3) BAŞLANGIÇ VE OLAY BAĞLANTILARI
  // ==========================================================================

  document.addEventListener(
    'pointerdown',
    event => {
      if (!event.isPrimary || event.button !== 0) return;
      document.documentElement.dataset.interactionModality = 'pointer';
      release();
      const target = event.target.closest?.("button, [role='button'], .file-trigger");
      if (!target || target.disabled || target.getAttribute('aria-disabled') === 'true') return;
      pressed = target;
      pressed.classList.add('is-touch-pressed');
    },
    { passive: true, capture: true }
  );

  document.addEventListener(
    'keydown',
    event => {
      if (
        [
          'Tab',
          'Enter',
          ' ',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'Home',
          'End',
        ].includes(event.key)
      ) {
        document.documentElement.dataset.interactionModality = 'keyboard';
      }
    },
    { passive: true, capture: true }
  );

  ['pointerup', 'pointercancel'].forEach(name =>
    document.addEventListener(name, release, { passive: true, capture: true })
  );

  window.addEventListener('blur', release);
})();
