// ============================================================================
//  Akış Bütçe — Durum çubuk ayarlar
// ----------------------------------------------------------------------------
//  Bu dosya durum çubuk ayarlar ile ilgili kodları içerir.
//  Konum: 00-Guncel-Calisma/Kaynak/gelirgidertakip1-main/assets/js/
// ============================================================================

// ----------------------------------------------------------------------------
//  Sayfa yüklenince bir kez çalışan bölüm (IIFE).
//  İçindeki değişkenler dışarıya sızmaz.
// ----------------------------------------------------------------------------
// Tema/palet değişikliği sonrası iPhone ana ekran uygulaması yenilendiyse Ayarlar'a geri dön.
(() => {
  let reopen = false;

  try {
    reopen = sessionStorage.getItem('akis-budget-reopen-settings') === '1';
    sessionStorage.removeItem('akis-budget-reopen-settings');
  } catch {}

  if (!reopen) return;
  const startedAt = Date.now();

  // Zamanlayıcı.
  const timer = setInterval(() => {
    const shell = document.getElementById('appShell');

    if (shell && !shell.hidden && typeof switchView === 'function') {
      clearInterval(timer);
      switchView('settingsView');
    } else if (Date.now() - startedAt > 20000) {
      clearInterval(timer);
    }
  }, 200);
})();
