// ============================================================================
//  Akış Bütçe — Açılış PWA
// ----------------------------------------------------------------------------
//  Bu dosya açılış pwa ile ilgili kodları içerir.
//  Başlıca fonksiyonlar: hideStartupSplash, registerServiceWorker.
//  Konum: 00-Guncel-Calisma/Kaynak/gelirgidertakip1-main/assets/js/
// ============================================================================

// ----------------------------------------------------------------------------
//  hideStartupSplash()
//  Açılış açılış ekranı bölümünü gizler.
// ----------------------------------------------------------------------------
function hideStartupSplash() {

  // Açılış işlemini tamamlar.
  const finishStartup = () => {
    startupSplashFinished = true;
    document.documentElement.classList.remove('startup-splash-active');
    renderAuthState();

    if (loginScreen && !currentUser) {
      loginScreen.removeAttribute('aria-hidden');
    }

    if (appShell && currentUser) {
      appShell.removeAttribute('aria-hidden');
    }
  };

  if (!appSplashScreen) {
    finishStartup();
    return;
  }

  loginScreen.hidden = true;
  loginScreen.setAttribute('aria-hidden', 'true');
  appShell.hidden = true;
  appShell.setAttribute('aria-hidden', 'true');

  window.setTimeout(() => {
    appSplashScreen.classList.add('is-hidden');
    finishStartup();
  }, 1400);

  window.setTimeout(() => {
    appSplashScreen.remove();
  }, 2100);
}


// ----------------------------------------------------------------------------
//  registerServiceWorker()
//  Hizmet işçi kaydını yapar.
// ----------------------------------------------------------------------------
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    return;
  }

  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';

  if (!isHttp) {
    return;
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  });
}
