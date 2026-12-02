// ============================================================================
//  Akış Bütçe — Arama enter kapatma
// ----------------------------------------------------------------------------
//  Bu dosya arama enter kapatma ile ilgili kodları içerir.
//  Başlıca fonksiyonlar: tokens, isSearchField, touchDevice.
//  Konum: 00-Guncel-Calisma/Kaynak/gelirgidertakip1-main/assets/js/
//
//  Bölümler:
//    1. Başlangıç ve olay bağlantıları
//    2. Ayarlar, sabitler ve durum
//    3. Fonksiyonlar
//    4. Başlangıç ve olay bağlantıları (devam)
// ============================================================================

// ----------------------------------------------------------------------------
//  Sayfa yüklenince bir kez çalışan bölüm (IIFE).
//  İçindeki değişkenler dışarıya sızmaz.
// ----------------------------------------------------------------------------
// Ortak: dokunmatik cihazlarda arama kutusunda klavyenin "Ara/Enter" tuşuna basınca klavye kapanır,
// sonuçlar ekranda görünür. Yalnızca arama kutuları etkilenir (type=search veya adı/ipucu "ara/arama/search/filtre").
(function () {
  // ==========================================================================
  //  1) BAŞLANGIÇ VE OLAY BAĞLANTILARI
  // ==========================================================================

  if (window.__tmSearchEnterClose) return;
  window.__tmSearchEnterClose = true;


  // ==========================================================================
  //  2) AYARLAR, SABİTLER VE DURUM
  // ==========================================================================

  // Anahtarlar.
  var TOKENS = {
    ara: 1,
    arama: 1,
    search: 1,
    filtre: 1,
    filter: 1,
    bul: 1,
    query: 1,
    q: 1,
    sorgu: 1,
  };


  // ==========================================================================
  //  3) FONKSİYONLAR
  // ==========================================================================

  // --------------------------------------------------------------------------
  //  tokens(value)
  //  Anahtarlar işlemini yapar.
  // --------------------------------------------------------------------------
  function tokens(value) {
    return String(value || '')
      .replace(/([a-zçğıöşü])([A-ZÇĞİÖŞÜ])/g, '$1 $2')
      .toLocaleLowerCase('tr-TR')
      .split(/[^a-zçğıöşü0-9]+/)
      .filter(Boolean);
  }


  // --------------------------------------------------------------------------
  //  isSearchField(el)
  //  Arama alan olup olmadığını denetler (doğru/yanlış döndürür).
  // --------------------------------------------------------------------------
  function isSearchField(el) {
    if (!el || el.tagName !== 'INPUT' || el.readOnly || el.disabled) return false;
    if (el.hasAttribute('data-keep-keyboard')) return false; // ör. Kasa: art arda ürün girişi
    var type = String(el.type || 'text').toLowerCase();
    if (type === 'search') return true;
    if (type !== 'text') return false;

    var words = tokens(
      [
        el.id,
        el.name,
        el.className,
        el.getAttribute('aria-label'),
        el.placeholder,
        el.getAttribute('role'),
      ].join(' ')
    );

    return words.some(function (w) {
      return TOKENS[w] === 1;
    });
  }


  // --------------------------------------------------------------------------
  //  touchDevice()
  //  Dokunma cihaz işlemini yapar.
  // --------------------------------------------------------------------------
  function touchDevice() {
    try {
      return (
        (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
        navigator.maxTouchPoints > 0
      );
    } catch (e) {
      return false;
    }
  }


  // ==========================================================================
  //  4) BAŞLANGIÇ VE OLAY BAĞLANTILARI (DEVAM)
  // ==========================================================================

  document.addEventListener(
    'focusin',
    function (e) {
      var el = e.target;

      if (isSearchField(el) && !el.hasAttribute('enterkeyhint'))
        el.setAttribute('enterkeyhint', 'search');
    },
    true
  );

  document.addEventListener(
    'keydown',
    function (e) {
      if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
      var el = e.target;
      if (!isSearchField(el) || !touchDevice()) return;

      // Sayfanın kendi Enter işlemi (filtreleme/arama) önce çalışsın, sonra klavye kapansın.
      setTimeout(function () {
        try {
          el.blur();
        } catch (err) {}
      }, 0);
    },
    false
  );
})();
