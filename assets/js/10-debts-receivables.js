// ============================================================================
//  Akış Bütçe — Borçlar alacaklar
// ----------------------------------------------------------------------------
//  Bu dosya borçlar alacaklar ile ilgili kodları içerir.
//  Başlıca fonksiyonlar: borcAlacakGecerliTarihMi, borcAlacakAyaEkle,
//  borcAlacakOdemeKaydiniNormalizeEt, borcAlacakTaksitleriniOlustur,
//  borcAlacakTaksitleriniNormalizeEt, borcAlacakOdemeleriniTaksitlereDagit,
//  borcAlacakKaydiniNormalizeEt, buluttanBorcAlacakKayitlariniOku ve 60 tane
//  daha.
//  Konum: 00-Guncel-Calisma/Kaynak/gelirgidertakip1-main/assets/js/
//
//  Bölümler:
//    1. Ayarlar, sabitler ve durum
//    2. Fonksiyonlar
// ============================================================================

// ============================================================================
//  1) AYARLAR, SABİTLER VE DURUM
// ============================================================================

const borcEklemePenceresi         = document.getElementById('debtModal');
const borcEklemeFormu             = document.getElementById('debtForm');
const borcPencereBasligi          = document.getElementById('debtModalTitle');
const borcPencereKickerAlani      = document.getElementById('debtModalKicker');
const borcPencereNotuAlani        = document.getElementById('debtModalNote');
const borcTuruAlani               = document.getElementById('debtKindInput');
const borcListeTuruAlani          = document.getElementById('debtListTypeInput');
const borcKisiAlani               = document.getElementById('debtPersonInput');
const borcTutariAlani             = document.getElementById('debtAmountInput');
const borcBaslangicTarihiAlani    = document.getElementById('debtStartDateInput');
const borcVadeTarihiAlani         = document.getElementById('debtDueDateInput');
const borcTaksitSayisiEtiketi     = document.getElementById('debtInstallmentCountField');
const borcTaksitSayisiAlani       = document.getElementById('debtInstallmentCountInput');
const borcNotuAlani               = document.getElementById('debtNoteInput');
const borcFormDurumu              = document.getElementById('debtFormStatus');
const borcKaydetButtonu           = document.getElementById('debtSubmitButton');
const borcDuzenleOdemeButtonu     = document.getElementById('debtEditPaymentButton');
const borcPenceresiniAcButtonu    = document.getElementById('openDebtModalButton');
const taksitPenceresiniAcButtonu  = document.getElementById('openInstallmentModalButton');
const alacakPenceresiniAcButtonu  = document.getElementById('openReceivableModalButton');
const borcPenceresiniKapatButtonu = document.getElementById('closeDebtModalButton');

const borcDurumuFiltresi        = document.getElementById('debtStatusFilter');
const borcListeDurumu           = document.getElementById('debtListStatus');
const borcKayitListesi          = document.getElementById('debtRecordList');
const alacakDurumuFiltresi      = document.getElementById('receivableStatusFilter');
const alacakListeDurumu         = document.getElementById('receivableListStatus');
const alacakKayitListesi        = document.getElementById('receivableRecordList');
const toplamBorcAlani           = document.getElementById('debtOwedTotal');
const toplamTaksitAlani         = document.getElementById('debtInstallmentTotal');
const toplamAlacakAlani         = document.getElementById('debtReceivableTotal');
const acikBorcAlacakSayisiAlani = document.getElementById('debtOpenCount');

const borcSekmeButtonlari          = Array.from(document.querySelectorAll('[data-debt-tab]'));
const borcSekmePanelleri           = Array.from(document.querySelectorAll('[data-debt-tab-panel]'));
const borcTaksitDurumuFiltresi     = document.getElementById('debtInstallmentStatusFilter');
const borcTaksitListeDurumu        = document.getElementById('debtInstallmentListStatus');
const borcTaksitListesi            = document.getElementById('debtInstallmentList');
const isaretliTaksitBolumu         = document.getElementById('scheduledInstallmentSection');
const isaretliTaksitBasligi        = document.getElementById('scheduledInstallmentTitle');
const isaretliTaksitDurumuAlani    = document.getElementById('scheduledInstallmentStatus');
const isaretliTaksitListesi        = document.getElementById('scheduledInstallmentList');
const isaretliTaksitSayfalamaAlani = document.getElementById('scheduledInstallmentPagination');

// İşaretli taksit önceki sayfa buttonu.
const isaretliTaksitOncekiSayfaButtonu = document.getElementById(
  'scheduledInstallmentPreviousPage'
);
const isaretliTaksitSonrakiSayfaButtonu = document.getElementById('scheduledInstallmentNextPage');
const isaretliTaksitSayfaEtiketi = document.getElementById('scheduledInstallmentPageLabel');
const OTOMATIK_TAKSIT_SAYFA_BOYUTU = 20;
let isaretliTaksitSayfasi = 1;

const borcOdemePenceresi = document.getElementById('debtPaymentModal');
const borcOdemeFormu = document.getElementById('debtPaymentForm');
const borcOdemePencereBasligi = document.getElementById('debtPaymentModalTitle');
const borcOdemeOzeti = document.getElementById('debtPaymentSummary');
const borcOdemeTutariAlani = document.getElementById('debtPaymentAmountInput');
const borcOdemeTamamiButtonu = document.getElementById('debtPaymentFullAmountButton');
const borcOdemeTarihiAlani = document.getElementById('debtPaymentDateInput');
const borcOdemeHesabiEtiketi = document.getElementById('debtPaymentAccountLabel');
const borcOdemeHesabiEtiketMetni = document.getElementById('debtPaymentAccountLabelText');
const borcOdemeHesabiAlani = document.getElementById('debtPaymentAccountInput');
const borcOdemeTaksitAlani = document.getElementById('debtPaymentInstallmentField');
const borcOdemeTaksitSecimi = document.getElementById('debtPaymentInstallmentInput');
const borcOdemeNotuAlani = document.getElementById('debtPaymentNoteInput');
const borcOdemeFormDurumu = document.getElementById('debtPaymentFormStatus');
const borcOdemeKaydetButtonu = document.getElementById('debtPaymentSubmitButton');
const borcOdemePenceresiniKapatButtonu = document.getElementById('closeDebtPaymentModalButton');



// ============================================================================
//  2) FONKSİYONLAR
// ============================================================================

// ----------------------------------------------------------------------------
//  borcAlacakGecerliTarihMi(value)
//  Borç alacak gecerli tarih mi işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakGecerliTarihMi(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));
}


// ----------------------------------------------------------------------------
//  borcAlacakAyaEkle(value, monthOffset)
//  Borç alacak aya ekler.
// ----------------------------------------------------------------------------
function borcAlacakAyaEkle(value, monthOffset) {
  if (!borcAlacakGecerliTarihMi(value)) {
    return '';
  }

  const [year, month, day] = value.split('-').map(Number);
  const monthStart  = new Date(Date.UTC(year, month - 1 + monthOffset, 1));
  const targetYear  = monthStart.getUTCFullYear();
  const targetMonth = monthStart.getUTCMonth();
  const lastDay     = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const targetDay   = Math.min(day, lastDay);

  return `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemeKaydiniNormalizeEt(item)
//  Borç alacak ödeme kaydını normalize et işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakOdemeKaydiniNormalizeEt(item) {

  if (!item || typeof item !== 'object') {
    return null;
  }

  const tutar = Math.abs(roundMoney(Number(item.amount || 0)));
  const tarih = borcAlacakGecerliTarihMi(item.date) ? String(item.date) : '';

  if (!tutar || !tarih) {
    return null;
  }

  const dagitimlar = Array.isArray(item.allocations)
    ? item.allocations
        .map(allocation => ({
          installmentId: String(allocation?.installmentId || ''),
          amount: Math.abs(roundMoney(Number(allocation?.amount || 0))),
        }))
        .filter(allocation => allocation.installmentId && allocation.amount > 0)
    : [];

  return {
    id: String(item.id || crypto.randomUUID()),
    amount: tutar,
    date: tarih,
    note: String(item.note || '').trim(),
    transactionId: String(item.transactionId || ''),
    allocations: dagitimlar,
    createdAt: String(item.createdAt || ''),
  };
}


// ----------------------------------------------------------------------------
//  borcAlacakTaksitleriniOlustur(kayitId, toplamTutar, taksitSayisi, ilkVadeTarihi)
//  Borç alacak taksitlerini oluşturur.
// ----------------------------------------------------------------------------
function borcAlacakTaksitleriniOlustur(kayitId, toplamTutar, taksitSayisi, ilkVadeTarihi) {
  const sayi = Math.max(1, Math.min(60, Math.trunc(Number(taksitSayisi || 1))));

  if (sayi <= 1 || !borcAlacakGecerliTarihMi(ilkVadeTarihi)) {
    return [];
  }

  const toplamKurus = Math.round(Math.abs(Number(toplamTutar || 0)) * 100);
  const tabanKurus  = Math.floor(toplamKurus / sayi);
  let kalanKurus  = toplamKurus - tabanKurus * sayi;

  return Array.from({ length: sayi }, (_, index) => {
    const taksitKurusu = tabanKurus + (kalanKurus > 0 ? 1 : 0);
    kalanKurus = Math.max(0, kalanKurus - 1);
    return {
      id: `${kayitId}-installment-${index + 1}`,
      number: index + 1,
      dueDate: borcAlacakAyaEkle(ilkVadeTarihi, index),
      amount: roundMoney(taksitKurusu / 100),
    };
  });
}


// ----------------------------------------------------------------------------
//  borcAlacakTaksitleriniNormalizeEt(source, kayitId, toplamTutar, taksitSayisi, ilkVadeTarihi)
//  Borç alacak taksitlerini normalize et işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakTaksitleriniNormalizeEt(
  source,
  kayitId,
  toplamTutar,
  taksitSayisi,
  ilkVadeTarihi
) {
  const beklenen = borcAlacakTaksitleriniOlustur(kayitId, toplamTutar, taksitSayisi, ilkVadeTarihi);

  if (!beklenen.length) {
    return [];
  }

  const mevcutlar = new Map(
    (Array.isArray(source) ? source : [])
      .filter(item => item && typeof item === 'object')
      .map(item => [String(item.id || ''), item])
      .filter(([id]) => id)
  );

  return beklenen.map(item => {
    const mevcut = mevcutlar.get(item.id);
    return {
      ...item,
      dueDate: borcAlacakGecerliTarihMi(mevcut?.dueDate) ? String(mevcut.dueDate) : item.dueDate,
    };
  });
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemeleriniTaksitlereDagit(odemeler, taksitler, options = {})
//  Borç alacak odemelerini taksitlere dagit işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakOdemeleriniTaksitlereDagit(odemeler, taksitler, options = {}) {

  if (!taksitler.length) {
    return odemeler.map(item => ({ ...item, allocations: [] }));
  }

  const { eskiDagitimlariKoru = true } = options;
  const taksitSirasi = [...taksitler].sort((left, right) => {
    if (left.dueDate !== right.dueDate) return left.dueDate.localeCompare(right.dueDate);
    return left.number - right.number;
  });
  const kalanlar = new Map(taksitSirasi.map(item => [item.id, Number(item.amount || 0)]));
  const siraliOdemeler = [...odemeler].sort((left, right) => {
    if (left.date !== right.date) return left.date.localeCompare(right.date);
    return getRecordTimestamp(left.createdAt) - getRecordTimestamp(right.createdAt);
  });

  const dagitilanlar = siraliOdemeler.map(odeme => {
    let kalanOdeme = Number(odeme.amount || 0);
    const dagitimlar = [];

    if (eskiDagitimlariKoru) {
      odeme.allocations.forEach(allocation => {
        const taksitKalani = Number(kalanlar.get(allocation.installmentId) || 0);
        const ayrilan = roundMoney(
          Math.min(kalanOdeme, taksitKalani, Number(allocation.amount || 0))
        );
        if (ayrilan <= 0) return;
        dagitimlar.push({ installmentId: allocation.installmentId, amount: ayrilan });
        kalanlar.set(allocation.installmentId, roundMoney(taksitKalani - ayrilan));
        kalanOdeme = roundMoney(kalanOdeme - ayrilan);
      });
    }

    for (const taksit of taksitSirasi) {
      if (kalanOdeme <= 0) break;
      const taksitKalani = Number(kalanlar.get(taksit.id) || 0);
      if (taksitKalani <= 0) continue;
      const ayrilan = roundMoney(Math.min(kalanOdeme, taksitKalani));
      dagitimlar.push({ installmentId: taksit.id, amount: ayrilan });
      kalanlar.set(taksit.id, roundMoney(taksitKalani - ayrilan));
      kalanOdeme = roundMoney(kalanOdeme - ayrilan);
    }

    return { ...odeme, allocations: dagitimlar };
  });

  const dagitimHaritasi = new Map(dagitilanlar.map(item => [item.id, item]));

  return odemeler.map(item => dagitimHaritasi.get(item.id) || item);
}


// ----------------------------------------------------------------------------
//  borcAlacakKaydiniNormalizeEt(item)
//  Borç alacak kaydını normalize et işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakKaydiniNormalizeEt(item) {

  if (!item || typeof item !== 'object' || typeof item.id !== 'string') {
    return null;
  }

  const tur       = item.kind === 'receivable' ? 'receivable' : item.kind === 'debt' ? 'debt' : '';
  const kisi      = String(item.person || '').trim();
  const eskiTutar = Number(item.amount);
  const odemeler = (Array.isArray(item.payments) ? item.payments : [])
    .map(borcAlacakOdemeKaydiniNormalizeEt)
    .filter(Boolean);
  const odemeToplami = roundMoney(
    odemeler.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
  );
  const hamAnaTutar = Number(item.originalAmount);
  const anaTutar =
    Number.isFinite(hamAnaTutar) && hamAnaTutar > 0
      ? Math.abs(roundMoney(hamAnaTutar))
      : Number.isFinite(eskiTutar) && eskiTutar > 0
        ? roundMoney(eskiTutar + odemeToplami)
        : 0;
  const baslangicTarihi = borcAlacakGecerliTarihMi(item.startDate) ? String(item.startDate) : '';
  const vadeTarihi      = borcAlacakGecerliTarihMi(item.dueDate) ? String(item.dueDate) : '';
  const hamTaksitSayisi = Math.max(1, Math.min(60, Math.trunc(Number(item.installmentCount || 1))));
  const listeTuru =
    tur === 'receivable'
      ? 'receivable'
      : item.listType === 'installment' || item.planType === 'installment' || hamTaksitSayisi > 1
        ? 'installment'
        : 'debt';
  const taksitSayisi = listeTuru === 'installment' ? Math.max(2, hamTaksitSayisi) : 1;

  if (!tur || !kisi || !anaTutar || !baslangicTarihi) {
    return null;
  }

  const taksitler = borcAlacakTaksitleriniNormalizeEt(
    item.installments,
    item.id,
    anaTutar,
    taksitSayisi,
    vadeTarihi
  );
  const dagitilmisOdemeler = borcAlacakOdemeleriniTaksitlereDagit(odemeler, taksitler);
  const elleKapatildi = Boolean(
    item.manualClosed ||
    (item.status === 'closed' && !Number.isFinite(hamAnaTutar) && odemeToplami === 0)
  );
  const kalanTutar = elleKapatildi ? 0 : Math.max(0, roundMoney(anaTutar - odemeToplami));
  const durum = kalanTutar <= 0 ? 'closed' : 'open';

  return {
    id: item.id,
    kind: tur,
    listType: listeTuru,
    person: kisi,
    originalAmount: anaTutar,
    amount: kalanTutar,
    startDate: baslangicTarihi,
    dueDate: vadeTarihi,
    installmentCount: taksitSayisi,
    installments: taksitler,
    payments: dagitilmisOdemeler,
    sourceTransactionId: String(item.sourceTransactionId || ''),
    openingTransactionId: String(item.openingTransactionId || ''),
    note: String(item.note || '').trim(),
    status: durum,
    // v495: an "alacak" may be collected with more money than was owed.
    overpaidAmount: tur === 'receivable' ? Math.max(0, roundMoney(odemeToplami - anaTutar)) : 0,
    manualClosed: elleKapatildi,
    closedAt: durum === 'closed' ? String(item.closedAt || '') : '',
    createdAt: String(item.createdAt || ''),
    updatedAt: String(item.updatedAt || item.createdAt || ''),
  };
}


// ----------------------------------------------------------------------------
//  buluttanBorcAlacakKayitlariniOku(source)
//  Buluttan borç alacak kayıtlarını okur.
// ----------------------------------------------------------------------------
function buluttanBorcAlacakKayitlariniOku(source) {
  return Array.isArray(source) ? source.map(borcAlacakKaydiniNormalizeEt).filter(Boolean) : [];
}


// ----------------------------------------------------------------------------
//  bulutaHazirBorcAlacakKayitlari(source = borcAlacakKayitlari)
//  Buluta hazir borç alacak kayıtları işlemini yapar.
// ----------------------------------------------------------------------------
function bulutaHazirBorcAlacakKayitlari(source = borcAlacakKayitlari) {
  return applyDeletedProfileTombstones(
    buluttanBorcAlacakKayitlariniOku(source),
    silinenBorcAlacakIzleri
  );
}


// ----------------------------------------------------------------------------
//  silinenBorcAlacakIzleriniYukle()
//  Silinen borç alacak izlerini yükler.
// ----------------------------------------------------------------------------
function silinenBorcAlacakIzleriniYukle() {
  return mergeDeletedProfileTombstones(loadJsonState(SILINEN_BORC_ALACAK_STORAGE_KEY, []));
}


// ----------------------------------------------------------------------------
//  borcAlacakKayitlariniYukle()
//  Borç alacak kayıtlarını yükler.
// ----------------------------------------------------------------------------
function borcAlacakKayitlariniYukle() {
  return applyDeletedProfileTombstones(
    buluttanBorcAlacakKayitlariniOku(loadJsonState(BORC_ALACAK_STORAGE_KEY, [])),
    silinenBorcAlacakIzleri
  );
}


// ----------------------------------------------------------------------------
//  borcAlacakSilmeIziniKaydet(kayitId, silinmeTarihi = getTurkeyNowDateTime())
//  Borç alacak silme izini kaydeder.
// ----------------------------------------------------------------------------
function borcAlacakSilmeIziniKaydet(kayitId, silinmeTarihi = getTurkeyNowDateTime()) {
  silinenBorcAlacakIzleri = mergeDeletedProfileTombstones(silinenBorcAlacakIzleri, {
    id: String(kayitId || ''),
    deletedAt: silinmeTarihi,
  });
  localStorage.setItem(
    getStorageKey(SILINEN_BORC_ALACAK_STORAGE_KEY),
    JSON.stringify(silinenBorcAlacakIzleri)
  );
}


// ----------------------------------------------------------------------------
//  borcAlacakKayitlariniKaliciKaydet(options = {})
//  Borç alacak kayıtlarını kalici kaydeder.
// ----------------------------------------------------------------------------
function borcAlacakKayitlariniKaliciKaydet(options = {}) {
  const { syncCloud = true } = options;
  borcAlacakKayitlari = applyDeletedProfileTombstones(
    buluttanBorcAlacakKayitlariniOku(borcAlacakKayitlari),
    silinenBorcAlacakIzleri
  );
  localStorage.setItem(getStorageKey(BORC_ALACAK_STORAGE_KEY), JSON.stringify(borcAlacakKayitlari));
  localStorage.setItem(
    getStorageKey(SILINEN_BORC_ALACAK_STORAGE_KEY),
    JSON.stringify(mergeDeletedProfileTombstones(silinenBorcAlacakIzleri))
  );

  if (syncCloud) {
    syncUserProfileToCloud();
  }
}


// ----------------------------------------------------------------------------
//  setupBorcAlacakTakibi()
//  Borç alacak takibi kurulumunu yapar.
// ----------------------------------------------------------------------------
function setupBorcAlacakTakibi() {

  if (!borcEklemeFormu || borcEklemeFormu.dataset.debtReady === 'true') {
    return;
  }

  borcEklemeFormu.dataset.debtReady = 'true';
  borcPenceresiniAcButtonu?.addEventListener('click', () => borcAlacakPenceresiniAc('', 'debt'));

  taksitPenceresiniAcButtonu?.addEventListener('click', () =>
    borcAlacakPenceresiniAc('', 'installment')
  );

  alacakPenceresiniAcButtonu?.addEventListener('click', () =>
    borcAlacakPenceresiniAc('', 'receivable')
  );

  borcPenceresiniKapatButtonu?.addEventListener('click', borcAlacakPenceresiniKapat);

  borcDuzenleOdemeButtonu?.addEventListener('click', () => {
    const kayitId = String(duzenlenenBorcAlacakId || '');
    if (!kayitId) return;
    borcAlacakPenceresiniKapat();
    borcAlacakOdemePenceresiniAc(kayitId);
  });

  borcEklemePenceresi?.addEventListener('click', event => {
    if (event.target === borcEklemePenceresi) borcAlacakPenceresiniKapat();
  });

  borcEklemeFormu.addEventListener('submit', borcAlacakKaydiniKaydet);
  borcListeTuruAlani?.addEventListener('change', borcAlacakTakipTuruAlanlariniGuncelle);
  borcTaksitSayisiAlani?.addEventListener('input', borcTaksitZorunlulugunuGuncelle);
  borcDurumuFiltresi?.addEventListener('change', borcAlacaklariEkranaBas);
  alacakDurumuFiltresi?.addEventListener('change', borcAlacaklariEkranaBas);
  borcKayitListesi?.addEventListener('click', borcAlacakListeIsleminiYonet);
  alacakKayitListesi?.addEventListener('click', borcAlacakListeIsleminiYonet);

  borcSekmeButtonlari.forEach(button => {
    button.addEventListener('click', () => borcAlacakSekmesiniAc(button.dataset.debtTab));
  });

  borcTaksitDurumuFiltresi?.addEventListener('change', () => {
    isaretliTaksitSayfasi = 1;
    borcAlacakTaksitleriniEkranaBas();
  });

  borcTaksitListesi?.addEventListener('click', borcAlacakTaksitIsleminiYonet);
  isaretliTaksitListesi?.addEventListener('click', borcAlacakOtomatikTaksitIsleminiYonet);

  isaretliTaksitOncekiSayfaButtonu?.addEventListener('click', () =>
    borcAlacakOtomatikTaksitSayfasiniDegistir(-1)
  );

  isaretliTaksitSonrakiSayfaButtonu?.addEventListener('click', () =>
    borcAlacakOtomatikTaksitSayfasiniDegistir(1)
  );

  borcOdemePenceresiniKapatButtonu?.addEventListener('click', borcAlacakOdemePenceresiniKapat);

  borcOdemePenceresi?.addEventListener('click', event => {
    if (event.target === borcOdemePenceresi) borcAlacakOdemePenceresiniKapat();
  });

  borcOdemeFormu?.addEventListener('submit', borcAlacakOdemesiniKaydet);
  borcOdemeTamamiButtonu?.addEventListener('click', borcAlacakOdemeTutarininTamaginiYaz);
  borcOdemeTaksitSecimi?.addEventListener('change', borcAlacakOdemeTutarSiniriniGuncelle);

  window.setInterval(
    () => {
      if (typeof activeView !== 'undefined' && activeView === 'debtsView') {
        borcAlacaklariEkranaBas();
      }
    },
    60 * 60 * 1000
  );
}


// ----------------------------------------------------------------------------
//  borcAlacakSekmesiniAc(sekme = 'debts')
//  Borç alacak sekmesini açar.
// ----------------------------------------------------------------------------
function borcAlacakSekmesiniAc(sekme = 'debts') {
  aktifBorcAlacakSekmesi = ['debts', 'installments', 'receivables'].includes(sekme)
    ? sekme
    : 'debts';
  if (aktifBorcAlacakSekmesi === 'debts' && borcDurumuFiltresi) borcDurumuFiltresi.value = 'open';

  if (aktifBorcAlacakSekmesi === 'receivables' && alacakDurumuFiltresi)
    alacakDurumuFiltresi.value = 'open';

  if (aktifBorcAlacakSekmesi === 'installments') {
    if (borcTaksitDurumuFiltresi) borcTaksitDurumuFiltresi.value = 'open';
    isaretliTaksitSayfasi = 1;
  }

  borcSekmeButtonlari.forEach(button => {
    const aktif = button.dataset.debtTab === aktifBorcAlacakSekmesi;
    button.classList.toggle('is-active', aktif);
    button.setAttribute('aria-selected', aktif ? 'true' : 'false');
  });

  borcSekmePanelleri.forEach(panel => {
    panel.hidden = panel.dataset.debtTabPanel !== aktifBorcAlacakSekmesi;
  });

  borcAlacaklariEkranaBas();
}


// ----------------------------------------------------------------------------
//  borcTaksitZorunlulugunuGuncelle()
//  Borç taksit zorunlulugunu günceller.
// ----------------------------------------------------------------------------
function borcTaksitZorunlulugunuGuncelle() {
  if (!borcVadeTarihiAlani) return;
  borcVadeTarihiAlani.required = borcEklemeFormu?.dataset.listType === 'installment';
}


// ----------------------------------------------------------------------------
//  createNewTransactionFollowControl(options = {})
//  Yeni işlem takip denetim nesnesini oluşturur.
// ----------------------------------------------------------------------------
function createNewTransactionFollowControl(options = {}) {

  const control = document.createElement('fieldset');
  control.className = 'new-transaction-follow transaction-follow-settings';
  control.innerHTML = `
    <label class="transaction-follow-toggle">
      <input data-follow-selected type="checkbox" />
      <span>Borçlarım bölümünde takip edilsin</span>
    </label>
    <div class="transaction-follow-options" data-follow-options hidden>
      <label>Takip türü<select data-follow-type>
        <option value="debt">Borçlarıma eklensin</option>
        <option value="receivable">Alacaklarıma eklensin</option>
      </select></label>
      <label>Vade tarihi<input data-follow-date type="date" /></label>
    </div>`;
  control.querySelector('[data-follow-selected]').checked = Boolean(options.selected);
  control.querySelector('[data-follow-type]').value =
    options.listType === 'receivable' ? 'receivable' : 'debt';
  control.querySelector('[data-follow-date]').value = options.dueDate || '';
  const checkbox = control.querySelector('[data-follow-selected]');

  // İlgili verisini eşitler.
  const sync = () => {
    control.querySelector('[data-follow-options]').hidden = !checkbox.checked;
  };
  checkbox.addEventListener('change', sync);
  control.addEventListener('change', sync);
  sync();

  return control;
}


// ----------------------------------------------------------------------------
//  readNewTransactionFollowControl(root)
//  Yeni işlem takip denetim verisini okur.
// ----------------------------------------------------------------------------
function readNewTransactionFollowControl(root) {
  return {
    selected: Boolean(root?.querySelector('[data-follow-selected]')?.checked),
    listType: root?.querySelector('[data-follow-type]')?.value || 'debt',
    dueDate: root?.querySelector('[data-follow-date]')?.value || '',
  };
}


// ----------------------------------------------------------------------------
//  resetNewTransactionFollowControl(root)
//  Yeni işlem takip denetim durumunu sıfırlar.
// ----------------------------------------------------------------------------
function resetNewTransactionFollowControl(root) {
  const control = root?.querySelector('.new-transaction-follow');
  if (!control) return;
  root.querySelector('[data-follow-selected]').checked = false;
  control.querySelector('[data-follow-type]').value = 'debt';
  control.querySelector('[data-follow-date]').value = '';
  control.querySelector('[data-follow-options]').hidden = true;
}


// ----------------------------------------------------------------------------
//  validateNewTransactionFollow(entry, options, isDebtPayment = false)
//  Yeni işlem takip geçerliliğini denetler.
// ----------------------------------------------------------------------------
function validateNewTransactionFollow(entry, options, isDebtPayment = false) {
  if (!options?.selected) return '';

  if (isDebtPayment || entry.debtPaymentId)
    return 'Ödeme / tahsilat işlemi ayrıca yeni borç veya alacak olarak eklenemez.';

  return borcAlacakIslemDuzenlemeTakibiniDogrula(entry, options);
}


// ----------------------------------------------------------------------------
//  applyNewTransactionFollow(entry, options)
//  Yeni işlem takip ayarını uygular.
// ----------------------------------------------------------------------------
function applyNewTransactionFollow(entry, options) {
  if (options?.selected) borcAlacakIslemDuzenlemesiniTakibeUygula(entry, options);
}


// ----------------------------------------------------------------------------
//  borcAlacakIslemTakipKaydiniBul(islemId)
//  Borç alacak işlem takip kaydını bulur.
// ----------------------------------------------------------------------------
function borcAlacakIslemTakipKaydiniBul(islemId) {
  const kimlik = String(islemId || '');
  return kimlik
    ? borcAlacakKayitlari.find(item => item.sourceTransactionId === kimlik) || null
    : null;
}


// ----------------------------------------------------------------------------
//  borcAlacakIslemDuzenlemeTakibiniDogrula(islem, options = {})
//  Borç alacak işlem duzenleme takibini doğrular.
// ----------------------------------------------------------------------------
function borcAlacakIslemDuzenlemeTakibiniDogrula(islem, options = {}) {

  const mevcutKayit = borcAlacakIslemTakipKaydiniBul(islem?.id);

  if (!options.selected) {
    return mevcutKayit?.payments?.length
      ? 'Ödeme veya tahsilat geçmişi olan takip kaydı buradan kaldırılamaz. Borçlarım bölümündeki Sil düğmesini kullan.'
      : '';
  }

  const listeTuru = String(options.listType || '');

  if (!['debt', 'installment', 'receivable'].includes(listeTuru)) {
    return 'Geçerli bir takip türü seçmelisin.';
  }

  const vadeTarihi = String(options.dueDate || '');

  if (vadeTarihi && vadeTarihi < String(islem?.date || '')) {
    return 'Takip vadesi işlem tarihinden önce olamaz.';
  }

  if (listeTuru === 'installment' && !borcAlacakGecerliTarihMi(vadeTarihi)) {
    return 'Taksit takibi için ilk taksit tarihini seçmelisin.';
  }

  const odemeToplami = roundMoney(
    (mevcutKayit?.payments || []).reduce((sum, item) => sum + item.amount, 0)
  );

  if (Number(islem?.amount || 0) < odemeToplami) {
    return `İşlem tutarı, takip kaydına işlenmiş ${currency.format(odemeToplami)} tutarından düşük olamaz.`;
  }

  return '';
}


// ----------------------------------------------------------------------------
//  borcAlacakIslemDuzenlemesiniTakibeUygula(islem, options = {})
//  Borç alacak işlem düzenlemesini takibe uygular.
// ----------------------------------------------------------------------------
function borcAlacakIslemDuzenlemesiniTakibeUygula(islem, options = {}) {

  const mevcutKayit = borcAlacakIslemTakipKaydiniBul(islem?.id);

  if (!options.selected) {
    if (!mevcutKayit) return;
    borcAlacakSilmeIziniKaydet(mevcutKayit.id, getTurkeyNowDateTime());
    borcAlacakKayitlari = borcAlacakKayitlari.filter(item => item.id !== mevcutKayit.id);
    borcAlacakKayitlariniKaliciKaydet();
    borcAlacaklariEkranaBas();

    return;
  }

  const listeTuru = ['debt', 'installment', 'receivable'].includes(options.listType)
    ? options.listType
    : 'debt';
  const simdi      = getTurkeyNowDateTime();
  const kayitId    = mevcutKayit?.id || crypto.randomUUID();
  const anaTutar   = Math.abs(roundMoney(Number(islem.amount || 0)));
  const vadeTarihi = borcAlacakGecerliTarihMi(options.dueDate) ? String(options.dueDate) : '';
  const taksitSayisi =
    listeTuru === 'installment'
      ? Math.max(2, Math.min(60, Math.trunc(Number(options.installmentCount || 2))))
      : 1;
  const taksitPlaniDegisti = Boolean(
    mevcutKayit &&
    (mevcutKayit.originalAmount !== anaTutar ||
      mevcutKayit.installmentCount !== taksitSayisi ||
      mevcutKayit.dueDate !== vadeTarihi ||
      mevcutKayit.listType !== listeTuru)
  );
  const taksitler = borcAlacakTaksitleriniOlustur(kayitId, anaTutar, taksitSayisi, vadeTarihi);
  const odemeler = taksitPlaniDegisti
    ? borcAlacakOdemeleriniTaksitlereDagit(mevcutKayit?.payments || [], taksitler, {
        eskiDagitimlariKoru: false,
      })
    : mevcutKayit?.payments || [];
  const sonrakiKayit = borcAlacakKaydiniNormalizeEt({
    id: kayitId,
    kind: listeTuru === 'receivable' ? 'receivable' : 'debt',
    listType: listeTuru,
    person: islem.title,
    originalAmount: anaTutar,
    amount: anaTutar,
    startDate: islem.date,
    dueDate: vadeTarihi,
    installmentCount: taksitSayisi,
    installments: taksitler,
    payments: odemeler,
    sourceTransactionId: islem.id,
    openingTransactionId: mevcutKayit?.openingTransactionId || '',
    note: [islem.category, islem.note].filter(Boolean).join(' · ').slice(0, 180),
    status: mevcutKayit?.status || 'open',
    manualClosed: mevcutKayit?.manualClosed || false,
    closedAt: mevcutKayit?.closedAt || '',
    createdAt: mevcutKayit?.createdAt || simdi,
    updatedAt: simdi,
  });
  if (!sonrakiKayit) return;

  borcAlacakKayitlari = mevcutKayit
    ? borcAlacakKayitlari.map(item => (item.id === mevcutKayit.id ? sonrakiKayit : item))
    : [sonrakiKayit, ...borcAlacakKayitlari];

  borcAlacakKayitlariniKaliciKaydet();
  borcAlacaklariEkranaBas();
}


// ----------------------------------------------------------------------------
//  borcAlacakPencereMetinleriniGuncelle()
//  Borç alacak pencere metinlerini günceller.
// ----------------------------------------------------------------------------
function borcAlacakPencereMetinleriniGuncelle() {

  const listeTuru = ['debt', 'installment', 'receivable'].includes(
    borcEklemeFormu?.dataset.listType
  )
    ? borcEklemeFormu.dataset.listType
    : 'debt';
  const kayitDuzenleniyor = Boolean(duzenlenenBorcAlacakId);
  const metinler = {
    debt: ['Manuel Borç Takibi', kayitDuzenleniyor ? 'Borç kaydını düzenle' : 'Yeni borç ekle', ''],
    installment: [
      'Manuel Taksit Takibi',
      kayitDuzenleniyor ? 'Taksit planını düzenle' : 'Yeni taksit planı ekle',
      '',
    ],
    receivable: [
      'Manuel Alacak Takibi',
      kayitDuzenleniyor ? 'Alacak kaydını düzenle' : 'Yeni alacak ekle',
      '',
    ],
  };
  if (borcPencereKickerAlani) borcPencereKickerAlani.textContent = metinler[listeTuru][0];
  if (borcPencereBasligi) borcPencereBasligi.textContent = metinler[listeTuru][1];

  if (borcPencereNotuAlani) {
    const notMetni = metinler[listeTuru][2] || '';
    borcPencereNotuAlani.textContent = notMetni;
    borcPencereNotuAlani.hidden = !notMetni;
  }
}


// ----------------------------------------------------------------------------
//  borcAlacakTakipTuruAlanlariniGuncelle()
//  Borç alacak takip türü alanlarını günceller.
// ----------------------------------------------------------------------------
function borcAlacakTakipTuruAlanlariniGuncelle() {
  const listeTuru = ['debt', 'installment', 'receivable'].includes(borcListeTuruAlani?.value)
    ? borcListeTuruAlani.value
    : 'debt';
  if (borcEklemeFormu) borcEklemeFormu.dataset.listType = listeTuru;
  if (borcTuruAlani) borcTuruAlani.value = listeTuru === 'receivable' ? 'receivable' : 'debt';
  if (borcTaksitSayisiEtiketi) borcTaksitSayisiEtiketi.hidden = listeTuru !== 'installment';

  if (borcTaksitSayisiAlani) {
    borcTaksitSayisiAlani.required = listeTuru === 'installment';
    borcTaksitSayisiAlani.min = listeTuru === 'installment' ? '2' : '1';

    if (listeTuru === 'installment' && Number(borcTaksitSayisiAlani.value || 0) < 2) {
      borcTaksitSayisiAlani.value = '2';
    }
  }

  borcTaksitZorunlulugunuGuncelle();
  borcAlacakPencereMetinleriniGuncelle();
}


// ----------------------------------------------------------------------------
//  borcAlacakTurunuDegistir(kayitId)
//  Borç alacak turunu degistir işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakTurunuDegistir(kayitId) {
  borcAlacakPenceresiniAc(kayitId);
  window.setTimeout(() => borcListeTuruAlani?.focus(), 0);
}


// ----------------------------------------------------------------------------
//  borcAlacakPenceresiniAc(kayitId = '', istenenListeTuru = aktifBorcAlacakSekmesi, …)
//  Borç alacak penceresini açar.
// ----------------------------------------------------------------------------
function borcAlacakPenceresiniAc(
  kayitId = '',
  istenenListeTuru = aktifBorcAlacakSekmesi,
  kaynakIslemId = ''
) {

  duzenlenenBorcAlacakId = String(kayitId || '');

  const kayit = duzenlenenBorcAlacakId
    ? borcAlacakKayitlari.find(item => item.id === duzenlenenBorcAlacakId)
    : null;
  const kaynakIslem =
    !kayit && kaynakIslemId ? transactions.find(item => item.id === String(kaynakIslemId)) : null;
  const listeTuru =
    kayit?.listType ||
    (['debt', 'installment', 'receivable'].includes(istenenListeTuru) ? istenenListeTuru : 'debt');

  borcEklemeFormu?.reset();

  if (borcEklemeFormu) {
    borcEklemeFormu.dataset.listType = listeTuru;
    borcEklemeFormu.dataset.sourceTransactionId =
      kayit?.sourceTransactionId || kaynakIslem?.id || '';
  }

  if (borcListeTuruAlani) borcListeTuruAlani.value = listeTuru;
  if (borcTuruAlani) borcTuruAlani.value = listeTuru === 'receivable' ? 'receivable' : 'debt';
  if (borcKisiAlani) borcKisiAlani.value = kayit?.person || kaynakIslem?.title || '';
  if (borcTutariAlani) borcTutariAlani.value = kayit?.originalAmount || kaynakIslem?.amount || '';

  if (borcBaslangicTarihiAlani) {
    borcBaslangicTarihiAlani.value =
      kayit?.startDate ||
      (borcAlacakGecerliTarihMi(kaynakIslem?.date) ? kaynakIslem.date : getTurkeyTodayISO());
  }

  if (borcVadeTarihiAlani) borcVadeTarihiAlani.value = kayit?.dueDate || '';
  if (borcTaksitSayisiEtiketi) borcTaksitSayisiEtiketi.hidden = listeTuru !== 'installment';

  if (borcTaksitSayisiAlani) {
    borcTaksitSayisiAlani.required = listeTuru === 'installment';
    borcTaksitSayisiAlani.min = listeTuru === 'installment' ? '2' : '1';
    borcTaksitSayisiAlani.value = String(
      kayit?.installmentCount || (listeTuru === 'installment' ? 2 : 1)
    );
  }

  if (borcNotuAlani) {
    borcNotuAlani.value =
      kayit?.note ||
      [kaynakIslem?.category, kaynakIslem?.note].filter(Boolean).join(' · ').slice(0, 180);
  }

  if (borcKaydetButtonu) borcKaydetButtonu.textContent = kayit ? 'Güncelle' : 'Kaydet';

  if (borcDuzenleOdemeButtonu) {
    const odemeYapilabilir = Boolean(kayit && Number(kayit.amount || 0) > 0);
    borcDuzenleOdemeButtonu.hidden = !odemeYapilabilir;
    borcDuzenleOdemeButtonu.textContent = kayit?.kind === 'receivable' ? 'Tahsil Et' : 'Ödeme Yap';
  }

  if (borcFormDurumu) borcFormDurumu.textContent = '';
  borcAlacakTakipTuruAlanlariniGuncelle();
  if (borcEklemePenceresi) borcEklemePenceresi.hidden = false;
  window.setTimeout(() => borcKisiAlani?.focus(), 0);
}


// ----------------------------------------------------------------------------
//  borcAlacakPenceresiniKapat()
//  Borç alacak penceresini kapatır.
// ----------------------------------------------------------------------------
function borcAlacakPenceresiniKapat() {
  duzenlenenBorcAlacakId = '';
  borcEklemeFormu?.reset();

  if (borcEklemeFormu) {
    borcEklemeFormu.dataset.listType = 'debt';
    borcEklemeFormu.dataset.sourceTransactionId = '';
  }

  if (borcListeTuruAlani) borcListeTuruAlani.value = 'debt';
  if (borcBaslangicTarihiAlani) borcBaslangicTarihiAlani.value = getTurkeyTodayISO();

  if (borcTaksitSayisiAlani) {
    borcTaksitSayisiAlani.min = '2';
    borcTaksitSayisiAlani.value = '2';
  }

  if (borcTaksitSayisiEtiketi) borcTaksitSayisiEtiketi.hidden = true;
  if (borcFormDurumu) borcFormDurumu.textContent = '';
  if (borcKaydetButtonu) borcKaydetButtonu.textContent = 'Kaydet';
  if (borcDuzenleOdemeButtonu) borcDuzenleOdemeButtonu.hidden = true;
  if (borcPencereBasligi) borcPencereBasligi.textContent = 'Yeni borç ekle';
  borcAlacakPencereMetinleriniGuncelle();
  if (borcEklemePenceresi) borcEklemePenceresi.hidden = true;
}


// ----------------------------------------------------------------------------
//  borcAlacakGeciciDurumunuSifirla()
//  Borç alacak gecici durumunu sıfırlar.
// ----------------------------------------------------------------------------
function borcAlacakGeciciDurumunuSifirla() {
  if (borcDurumuFiltresi) borcDurumuFiltresi.value = 'open';
  if (alacakDurumuFiltresi) alacakDurumuFiltresi.value = 'open';
  if (borcTaksitDurumuFiltresi) borcTaksitDurumuFiltresi.value = 'open';
  isaretliTaksitSayfasi = 1;
  if (borcListeDurumu) borcListeDurumu.textContent = '';
  if (alacakListeDurumu) alacakListeDurumu.textContent = '';
  borcAlacakPenceresiniKapat();
  borcAlacakOdemePenceresiniKapat();
  borcAlacakSekmesiniAc('debts');
}


// ----------------------------------------------------------------------------
//  borcAlacakKaydiniKaydet(event)
//  Borç alacak kaydını kaydeder.
// ----------------------------------------------------------------------------
function borcAlacakKaydiniKaydet(event) {

  event.preventDefault();
  const anaTutar        = Math.abs(roundMoney(readSignedNumber(borcTutariAlani?.value, 0)));
  const kisi            = String(borcKisiAlani?.value || '').trim();
  const baslangicTarihi = String(borcBaslangicTarihiAlani?.value || '');
  const vadeTarihi      = String(borcVadeTarihiAlani?.value || '');
  const listeTuru = ['debt', 'installment', 'receivable'].includes(borcListeTuruAlani?.value)
    ? borcListeTuruAlani.value
    : borcEklemeFormu?.dataset.listType || 'debt';
  const kaynakIslemId = String(borcEklemeFormu?.dataset.sourceTransactionId || '');
  const taksitSayisi =
    listeTuru === 'installment'
      ? Math.max(2, Math.min(60, Math.trunc(Number(borcTaksitSayisiAlani?.value || 2))))
      : 1;

  if (!kisi || !anaTutar || !borcAlacakGecerliTarihMi(baslangicTarihi)) {
    if (borcFormDurumu)
      borcFormDurumu.textContent = 'Kişi / kurum, tutar ve başlangıç tarihi zorunlu.';

    return;
  }

  if (vadeTarihi && vadeTarihi < baslangicTarihi) {
    if (borcFormDurumu)
      borcFormDurumu.textContent = 'Vade tarihi başlangıç tarihinden önce olamaz.';

    return;
  }

  if (listeTuru === 'installment' && !borcAlacakGecerliTarihMi(vadeTarihi)) {
    if (borcFormDurumu)
      borcFormDurumu.textContent = 'Taksitli kayıt için ilk taksit tarihini seçmelisin.';

    return;
  }

  const oncekiKayit = duzenlenenBorcAlacakId
    ? borcAlacakKayitlari.find(item => item.id === duzenlenenBorcAlacakId)
    : null;
  const ayniKaynaktanKayit = kaynakIslemId
    ? borcAlacakKayitlari.find(
        item => item.sourceTransactionId === kaynakIslemId && item.id !== oncekiKayit?.id
      )
    : null;

  if (ayniKaynaktanKayit) {
    if (borcFormDurumu)
      borcFormDurumu.textContent = 'Bu gelir/gider hareketi zaten bir takip listesine eklenmiş.';

    return;
  }

  const odemeToplami = roundMoney(
    (oncekiKayit?.payments || []).reduce((sum, item) => sum + item.amount, 0)
  );

  if (anaTutar < odemeToplami) {
    if (borcFormDurumu)
      borcFormDurumu.textContent = `Toplam tutar, işlenmiş ${currency.format(odemeToplami)} ödemeden düşük olamaz.`;

    return;
  }

  const simdi = getTurkeyNowDateTime();
  const kayitId = oncekiKayit?.id || crypto.randomUUID();
  const taksitPlaniDegisti = Boolean(
    oncekiKayit &&
    (oncekiKayit.originalAmount !== anaTutar ||
      oncekiKayit.installmentCount !== taksitSayisi ||
      oncekiKayit.dueDate !== vadeTarihi ||
      oncekiKayit.listType !== listeTuru)
  );
  const taksitler = borcAlacakTaksitleriniOlustur(kayitId, anaTutar, taksitSayisi, vadeTarihi);
  const odemeler = taksitPlaniDegisti
    ? borcAlacakOdemeleriniTaksitlereDagit(oncekiKayit?.payments || [], taksitler, {
        eskiDagitimlariKoru: false,
      })
    : oncekiKayit?.payments || [];
  const sonrakiKayit = borcAlacakKaydiniNormalizeEt({
    id: kayitId,
    kind: listeTuru === 'receivable' ? 'receivable' : 'debt',
    listType: listeTuru,
    person: kisi,
    originalAmount: anaTutar,
    amount: anaTutar,
    startDate: baslangicTarihi,
    dueDate: vadeTarihi,
    installmentCount: taksitSayisi,
    installments: taksitler,
    payments: odemeler,
    sourceTransactionId: kaynakIslemId || oncekiKayit?.sourceTransactionId || '',
    openingTransactionId: oncekiKayit?.openingTransactionId || '',
    note: borcNotuAlani?.value || '',
    status: oncekiKayit?.status || 'open',
    manualClosed: oncekiKayit?.manualClosed || false,
    closedAt: oncekiKayit?.closedAt || '',
    createdAt: oncekiKayit?.createdAt || simdi,
    updatedAt: simdi,
  });

  if (!sonrakiKayit) {
    if (borcFormDurumu) borcFormDurumu.textContent = 'Kayıt bilgileri geçerli değil.';
    return;
  }

  borcAlacakKayitlari = oncekiKayit
    ? borcAlacakKayitlari.map(item => (item.id === oncekiKayit.id ? sonrakiKayit : item))
    : [sonrakiKayit, ...borcAlacakKayitlari];

  borcAlacakKayitlariniKaliciKaydet();
  borcAlacakSekmesiniAc(
    listeTuru === 'receivable'
      ? 'receivables'
      : listeTuru === 'installment'
        ? 'installments'
        : 'debts'
  );
  borcAlacakPenceresiniKapat();
}


// ----------------------------------------------------------------------------
//  borcAlacakListeIsleminiYonet(event)
//  Borç alacak liste işlemini yonet işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakListeIsleminiYonet(event) {
  const button = event.target.closest('button[data-debt-action]');
  if (!button) return;
  const kayitId = String(button.dataset.debtId || '');
  const islem = String(button.dataset.debtAction || '');
  if (islem === 'change-type') borcAlacakTurunuDegistir(kayitId);
  if (islem === 'edit') borcAlacakPenceresiniAc(kayitId);
  if (islem === 'pay') borcAlacakOdemePenceresiniAc(kayitId);
  if (islem === 'reopen') borcAlacakKaydiniYenidenAc(kayitId);
  if (islem === 'delete') borcAlacakKaydiniSilmeOnayi(kayitId);
}


// ----------------------------------------------------------------------------
//  borcAlacakTaksitIsleminiYonet(event)
//  Borç alacak taksit işlemini yonet işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakTaksitIsleminiYonet(event) {
  const button = event.target.closest('button[data-debt-action]');
  if (!button) return;
  const islem = String(button.dataset.debtAction || '');

  if (islem === 'pay-installment') {
    borcAlacakOdemePenceresiniAc(button.dataset.debtId, button.dataset.installmentId);
    return;
  }

  if (islem === 'change-type') borcAlacakTurunuDegistir(button.dataset.debtId);
  if (islem === 'edit') borcAlacakPenceresiniAc(button.dataset.debtId);
  if (islem === 'delete') borcAlacakKaydiniSilmeOnayi(button.dataset.debtId);
}


// ----------------------------------------------------------------------------
//  borcAlacakKaydiniYenidenAc(kayitId)
//  Borç alacak kaydını yeniden açar.
// ----------------------------------------------------------------------------
function borcAlacakKaydiniYenidenAc(kayitId) {
  const simdi = getTurkeyNowDateTime();

  borcAlacakKayitlari = borcAlacakKayitlari.map(item =>
    item.id === kayitId
      ? borcAlacakKaydiniNormalizeEt({
          ...item,
          amount: item.originalAmount,
          status: 'open',
          manualClosed: false,
          closedAt: '',
          updatedAt: simdi,
        })
      : item
  );

  borcAlacakKayitlariniKaliciKaydet();
  borcAlacaklariEkranaBas();
}


// ----------------------------------------------------------------------------
//  borcAlacakKaydiniSilmeOnayi(kayitId)
//  Borç alacak kaydını silme onayi işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakKaydiniSilmeOnayi(kayitId) {
  const kayit = borcAlacakKayitlari.find(item => item.id === kayitId);
  if (!kayit) return;

  openGenericConfirmModal(
    'Kaydı silmek istediğine emin misin?',
    `${kayit.person} için ${currency.format(kayit.originalAmount)} tutarındaki manuel kayıt ve ödeme geçmişi silinecek.`,
    () => {
      const silinmeTarihi = getTurkeyNowDateTime();
      borcAlacakSilmeIziniKaydet(kayit.id, silinmeTarihi);
      borcAlacakKayitlari = borcAlacakKayitlari.filter(item => item.id !== kayit.id);
      borcAlacakKayitlariniKaliciKaydet();
      borcAlacaklariEkranaBas();
    }
  );
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemeHesaplariniDoldur(kayit)
//  Borç alacak ödeme hesaplarini doldur işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakOdemeHesaplariniDoldur(kayit) {

  if (!borcOdemeHesabiAlani) return;
  const oncekiDeger = borcOdemeHesabiAlani.value;
  const hesaplar = paymentAccounts.filter(
    item => kayit?.kind !== 'receivable' || item.type !== 'credit_card'
  );
  borcOdemeHesabiAlani.innerHTML = '';
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = hesaplar.length
    ? kayit?.kind === 'receivable'
      ? 'Tahsilatın yatırılacağı hesabı seç'
      : 'Ödemenin çıkacağı hesabı seç'
    : 'Önce Kartlar / Hesaplar bölümünden hesap ekle';
  borcOdemeHesabiAlani.append(placeholder);

  hesaplar.forEach(hesap => {
    const option = document.createElement('option');
    option.value = hesap.id;
    option.textContent = `${formatPaymentAccountName(hesap)} · ${currency.format(Number(hesap.balance || 0))}`;
    borcOdemeHesabiAlani.append(option);
  });

  borcOdemeHesabiAlani.value = hesaplar.some(item => item.id === oncekiDeger) ? oncekiDeger : '';
  if (borcOdemeHesabiEtiketi) borcOdemeHesabiEtiketi.hidden = false;

  if (borcOdemeHesabiEtiketMetni) {
    borcOdemeHesabiEtiketMetni.textContent =
      kayit?.kind === 'receivable'
        ? 'Tahsilatın yatırılacağı hesap'
        : 'Borç ödemesinin çıkacağı hesap';
  }
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemeYonteminiHesaptanBul(hesap)
//  Borç alacak ödeme yontemini hesaptan bulur.
// ----------------------------------------------------------------------------
function borcAlacakOdemeYonteminiHesaptanBul(hesap) {
  if (hesap?.type === 'credit_card') return 'credit_card';
  if (hesap?.type === 'cash') return 'cash';
  return 'bank_account';
}


// ----------------------------------------------------------------------------
//  borcAlacakGelirGiderOdemesiniDogrula(islem, kayitId, options = {})
//  Borç alacak gelir gider ödemesini doğrular.
// ----------------------------------------------------------------------------
function borcAlacakGelirGiderOdemesiniDogrula(islem, kayitId, options = {}) {

  const kayit        = borcAlacakKayitlari.find(item => item.id === String(kayitId || ''));
  const oncekiOdeme  = options.previousPayment || null;
  const ayrilanTutar = Math.max(0, Number(options.reservedAmount || 0));

  if (!kayit || (!oncekiOdeme && (kayit.status !== 'open' || Number(kayit.amount || 0) <= 0))) {
    return 'Ödeme veya tahsilat için açık bir borç/alacak kaydı seçmelisin.';
  }

  if (islem?.type === 'transfer' || Boolean(islem?.isInstallment)) {
    return 'Borç ödemesi veya alacak tahsilatı tek bir gelir/gider kaydı olmalı.';
  }

  const beklenenTur = kayit.kind === 'receivable' ? 'income' : 'expense';

  if (islem?.type !== beklenenTur) {
    return kayit.kind === 'receivable'
      ? 'Alacak tahsilatı için işlem tipini Gelir seçmelisin.'
      : 'Borç veya taksit ödemesi için işlem tipini Gider seçmelisin.';
  }

  const tutar = Math.abs(roundMoney(Number(islem?.amount || 0)));
  const azamiTutar = Math.max(
    0,
    roundMoney(Number(kayit.amount || 0) + Number(oncekiOdeme?.amount || 0) - ayrilanTutar)
  );

  if (!tutar || (tutar > azamiTutar && kayit.kind !== 'receivable')) {
    return `Bu kayıttan en fazla ${currency.format(azamiTutar)} düşebilirsin.`;
  }

  const hesap = paymentAccounts.find(item => item.id === String(islem?.paymentAccountId || ''));

  if (!hesap) {
    return 'Ödeme veya tahsilat için Kartlar / Hesaplar bölümünde tanımlı bir hesap seçmelisin.';
  }

  if (kayit.kind === 'receivable' && hesap.type === 'credit_card') {
    return 'Alacak tahsilatı için nakit veya banka hesabı seçmelisin.';
  }

  return '';
}


// ----------------------------------------------------------------------------
//  borcAlacakSiraliOdemePlani(islem, ids)
//  Borç alacak sirali ödeme plani işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakSiraliOdemePlani(islem, ids) {
  if (!ids.length || ids.some(id => !id) || new Set(ids).size !== ids.length) {
    return { error: 'Her sıra için farklı bir açık kayıt seçmelisin.' };
  }

  let remaining = roundMoney(islem.amount);

  if (!Number.isFinite(remaining) || remaining <= 0)
    return { error: 'Geçerli bir toplam tutar gir.' };

  const pays = [];

  for (const id of ids) {
    const kayit  = borcAlacakKayitlari.find(item => item.id === id);
    const amount = roundMoney(Math.min(remaining, kayit?.amount || 0));
    const error  = borcAlacakGelirGiderOdemesiniDogrula({ ...islem, amount: amount || 0.01 }, id);
    if (error) return { error };

    if (amount > 0) {
      pays.push({ id, amount });
      remaining = roundMoney(remaining - amount);
    }
  }

  return { pays, extra: remaining };
}


// ----------------------------------------------------------------------------
//  borcAlacakGelirGiderOdemesiniHazirla(islem, kayitId)
//  Borç alacak gelir gider ödemesini hazırlar.
// ----------------------------------------------------------------------------
function borcAlacakGelirGiderOdemesiniHazirla(islem, kayitId) {
  const kayit = borcAlacakKayitlari.find(item => item.id === String(kayitId || ''));
  if (!kayit) return islem;
  const odemeId = crypto.randomUUID();

  return {
    ...islem,
    isInstallment: false,
    installmentGroupId: '',
    installmentNumber: 0,
    installmentCount: 0,
    installmentCompleted: false,
    installmentCompletedAt: '',
    debtReceivableId: kayit.id,
    debtPaymentId: odemeId,
    debtInstallmentId: '',
    debtAction: kayit.kind === 'receivable' ? 'collection' : 'payment',
    debtAppliedAmount: Number(islem.amount || 0),
  };
}


// ----------------------------------------------------------------------------
//  borcAlacakGelirGiderOdemesiniUygula(islem, options = {})
//  Borç alacak gelir gider ödemesini uygular.
// ----------------------------------------------------------------------------
function borcAlacakGelirGiderOdemesiniUygula(islem, options = {}) {

  const { persist = true, renderLists = true } = options;
  const kayit = borcAlacakKayitlari.find(item => item.id === String(islem?.debtReceivableId || ''));
  if (!kayit || !islem?.debtPaymentId) return false;

  if (
    kayit.payments.some(item => item.id === islem.debtPaymentId || item.transactionId === islem.id)
  )
    return true;

  const odeme = borcAlacakOdemeKaydiniNormalizeEt({
    id: islem.debtPaymentId,
    amount: islem.amount,
    date: islem.date,
    note: islem.note,
    transactionId: islem.id,
    allocations: [],
    createdAt: islem.createdAt || getTurkeyNowDateTime(),
  });
  if (!odeme) return false;
  const simdi = getTurkeyNowDateTime();
  const guncellenenKayit = borcAlacakKaydiniNormalizeEt({
    ...kayit,
    payments: [...kayit.payments, odeme],
    manualClosed: false,
    closedAt: Number(islem.amount || 0) >= Number(kayit.amount || 0) ? simdi : '',
    updatedAt: simdi,
  });
  if (!guncellenenKayit) return false;

  borcAlacakKayitlari = borcAlacakKayitlari.map(item =>
    item.id === kayit.id ? guncellenenKayit : item
  );

  if (persist) borcAlacakKayitlariniKaliciKaydet();
  if (renderLists) borcAlacaklariEkranaBas();
  return true;
}


// ----------------------------------------------------------------------------
//  borcAlacakGelirGiderOdemesiniGeriAl(islem)
//  Borç alacak gelir gider ödemesini geri al işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakGelirGiderOdemesiniGeriAl(islem) {

  if (islem?.debtAction === 'split-payment' || islem?.debtAction === 'split-collection') {
    const simdi = getTurkeyNowDateTime();
    let degisti = false;

    borcAlacakKayitlari = borcAlacakKayitlari.map(kayit => {
      const payments = kayit.payments.filter(odeme => odeme.transactionId !== islem.id);
      if (payments.length === kayit.payments.length) return kayit;
      degisti = true;

      return borcAlacakKaydiniNormalizeEt({
        ...kayit,
        payments,
        manualClosed: false,
        closedAt: '',
        updatedAt: simdi,
      });
    });

    if (degisti) {
      borcAlacakKayitlariniKaliciKaydet();
      borcAlacaklariEkranaBas();
    }

    return degisti;
  }

  const kayit = borcAlacakKayitlari.find(item => item.id === String(islem?.debtReceivableId || ''));
  if (!kayit) return false;

  const kalanOdemeler = kayit.payments.filter(item => {
    if (islem?.debtPaymentId && item.id === islem.debtPaymentId) return false;
    return item.transactionId !== String(islem?.id || '');
  });
  if (kalanOdemeler.length === kayit.payments.length) return false;
  const simdi = getTurkeyNowDateTime();
  const guncellenenKayit = borcAlacakKaydiniNormalizeEt({
    ...kayit,
    payments: kalanOdemeler,
    manualClosed: false,
    closedAt: '',
    updatedAt: simdi,
  });
  if (!guncellenenKayit) return false;

  borcAlacakKayitlari = borcAlacakKayitlari.map(item =>
    item.id === kayit.id ? guncellenenKayit : item
  );

  borcAlacakKayitlariniKaliciKaydet();
  borcAlacaklariEkranaBas();

  return true;
}


// ----------------------------------------------------------------------------
//  borcAlacakGelirGiderDuzenlemesiniDogrula(oncekiIslem, sonrakiIslem)
//  Borç alacak gelir gider düzenlemesini doğrular.
// ----------------------------------------------------------------------------
function borcAlacakGelirGiderDuzenlemesiniDogrula(oncekiIslem, sonrakiIslem) {
  if (['split-payment', 'split-collection'].includes(oncekiIslem?.debtAction)) {
    return 'Dağıtılmış hareketi değiştirmek için önce sil, sonra doğru paylarla yeniden kaydet.';
  }

  if (!oncekiIslem?.debtReceivableId || !oncekiIslem?.debtPaymentId) return '';
  const kayit = borcAlacakKayitlari.find(item => item.id === String(oncekiIslem.debtReceivableId));
  const oncekiOdeme = kayit?.payments.find(
    item => item.id === oncekiIslem.debtPaymentId || item.transactionId === oncekiIslem.id
  );

  if (!kayit || !oncekiOdeme) {
    return 'Bağlı borç/alacak ödeme kaydı bulunamadı. Borçlarım bölümünü yenileyip tekrar dene.';
  }

  return borcAlacakGelirGiderOdemesiniDogrula(sonrakiIslem, kayit.id, {
    previousPayment: oncekiOdeme,
  });
}


// ----------------------------------------------------------------------------
//  borcAlacakGelirGiderDuzenlemesiniUygula(oncekiIslem, sonrakiIslem)
//  Borç alacak gelir gider düzenlemesini uygular.
// ----------------------------------------------------------------------------
function borcAlacakGelirGiderDuzenlemesiniUygula(oncekiIslem, sonrakiIslem) {

  if (!oncekiIslem?.debtReceivableId || !oncekiIslem?.debtPaymentId) return false;
  const kayit = borcAlacakKayitlari.find(item => item.id === String(oncekiIslem.debtReceivableId));
  if (!kayit) return false;

  const oncekiOdeme = kayit.payments.find(
    item => item.id === oncekiIslem.debtPaymentId || item.transactionId === oncekiIslem.id
  );
  if (!oncekiOdeme) return false;

  const sonrakiOdeme = borcAlacakOdemeKaydiniNormalizeEt({
    ...oncekiOdeme,
    id: oncekiIslem.debtPaymentId,
    amount: sonrakiIslem.amount,
    date: sonrakiIslem.date,
    note: sonrakiIslem.note,
    transactionId: sonrakiIslem.id,
    createdAt: oncekiOdeme.createdAt || sonrakiIslem.createdAt,
  });
  if (!sonrakiOdeme) return false;
  const simdi = getTurkeyNowDateTime();
  const odemeler = kayit.payments.map(item => (item.id === oncekiOdeme.id ? sonrakiOdeme : item));
  const guncellenenKayit = borcAlacakKaydiniNormalizeEt({
    ...kayit,
    payments: odemeler,
    manualClosed: false,
    closedAt: '',
    updatedAt: simdi,
  });
  if (!guncellenenKayit) return false;

  borcAlacakKayitlari = borcAlacakKayitlari.map(item =>
    item.id === kayit.id ? guncellenenKayit : item
  );

  borcAlacakKayitlariniKaliciKaydet();
  borcAlacaklariEkranaBas();

  return true;
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemePenceresiniAc(kayitId, taksitId = '')
//  Borç alacak ödeme penceresini açar.
// ----------------------------------------------------------------------------
function borcAlacakOdemePenceresiniAc(kayitId, taksitId = '') {

  aktifBorcAlacakOdemeKayitId = String(kayitId || '');
  aktifBorcAlacakOdemeTaksitId = String(taksitId || '');
  const kayit = borcAlacakKayitlari.find(item => item.id === aktifBorcAlacakOdemeKayitId);
  if (!kayit || kayit.amount <= 0) return;

  borcOdemeFormu?.reset();
  if (borcOdemeTarihiAlani) borcOdemeTarihiAlani.value = getTurkeyTodayISO();
  borcAlacakOdemeHesaplariniDoldur(kayit);

  if (borcOdemePencereBasligi) {
    borcOdemePencereBasligi.textContent =
      kayit.listType === 'installment'
        ? 'Taksit ödemesi ekle'
        : kayit.kind === 'receivable'
          ? 'Tahsilat ekle'
          : 'Borç ödemesi ekle';
  }

  if (borcOdemeKaydetButtonu) {
    // Short visible label: the long one was cut off in the phone header bar.
    borcOdemeKaydetButtonu.textContent = 'Kaydet';
    borcOdemeKaydetButtonu.setAttribute(
      'aria-label',
      kayit.kind === 'receivable' ? 'Tahsilatı kaydet' : 'Ödemeyi kaydet'
    );
  }

  if (borcOdemeFormDurumu) borcOdemeFormDurumu.textContent = '';
  borcAlacakDagitimAlaniniKur(kayit);
  borcAlacakOdemeKaydiSeciminiGuncelle();
  if (borcOdemePenceresi) borcOdemePenceresi.hidden = false;
  window.setTimeout(() => borcOdemeTutariAlani?.focus(), 0);
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemePenceresiniKapat()
//  Borç alacak ödeme penceresini kapatır.
// ----------------------------------------------------------------------------
function borcAlacakOdemePenceresiniKapat() {
  const dagitim = document.getElementById('debtPaymentSplit');

  if (dagitim) {
    dagitim.open = false;
    dagitim.hidden = true;
    dagitim.ontoggle = null;
  }

  aktifBorcAlacakOdemeKayitId = '';
  aktifBorcAlacakOdemeTaksitId = '';
  borcOdemeFormu?.reset();
  if (borcOdemeHesabiAlani) borcOdemeHesabiAlani.innerHTML = '';
  if (borcOdemeTaksitAlani) borcOdemeTaksitAlani.hidden = true;
  if (borcOdemeFormDurumu) borcOdemeFormDurumu.textContent = '';
  if (borcOdemePenceresi) borcOdemePenceresi.hidden = true;
}


// ----------------------------------------------------------------------------
//  borcAlacakTaksitOdenenTutari(kayit, taksitId)
//  Borç alacak taksit odenen tutarı işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakTaksitOdenenTutari(kayit, taksitId) {
  return roundMoney(
    (kayit.payments || []).reduce((sum, payment) => {
      const dagitim = payment.allocations.find(item => item.installmentId === taksitId);
      return sum + Number(dagitim?.amount || 0);
    }, 0)
  );
}


// ----------------------------------------------------------------------------
//  borcAlacakTaksitKalanTutari(kayit, taksit)
//  Borç alacak taksit kalan tutarı işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakTaksitKalanTutari(kayit, taksit) {
  return Math.max(
    0,
    roundMoney(Number(taksit.amount || 0) - borcAlacakTaksitOdenenTutari(kayit, taksit.id))
  );
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemeKaydiSeciminiGuncelle()
//  Borç alacak ödeme kaydı seçimini günceller.
// ----------------------------------------------------------------------------
function borcAlacakOdemeKaydiSeciminiGuncelle() {

  const kayit = borcAlacakKayitlari.find(item => item.id === aktifBorcAlacakOdemeKayitId);
  if (!kayit) return;

  if (borcOdemeOzeti) {
    borcOdemeOzeti.textContent = `${kayit.person} · ${borcAlacakListeTuruEtiketi(kayit.listType)} · Kalan ${currency.format(kayit.amount)}`;
  }

  if (borcOdemeTaksitSecimi) {
    borcOdemeTaksitSecimi.innerHTML =
      '<option value="">En eski bekleyen taksitten otomatik düş</option>';

    kayit.installments.forEach(taksit => {
      const kalan = borcAlacakTaksitKalanTutari(kayit, taksit);
      if (kalan <= 0) return;
      const option = document.createElement('option');
      option.value = taksit.id;
      option.textContent = `${taksit.number}. taksit · ${borcAlacakTarihiniYaz(taksit.dueDate)} · Kalan ${currency.format(kalan)}`;
      borcOdemeTaksitSecimi.append(option);
    });

    borcOdemeTaksitSecimi.value = kayit.installments.some(
      item => item.id === aktifBorcAlacakOdemeTaksitId
    )
      ? aktifBorcAlacakOdemeTaksitId
      : '';
  }

  if (borcOdemeTaksitAlani) borcOdemeTaksitAlani.hidden = kayit.installments.length === 0;
  borcAlacakOdemeTutarSiniriniGuncelle();
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemeIcinAzamiTutar()
//  Borç alacak ödeme icin azami tutar işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakOdemeIcinAzamiTutar() {
  const kayit = borcAlacakKayitlari.find(item => item.id === aktifBorcAlacakOdemeKayitId);
  if (!kayit) return 0;

  const taksit = kayit.installments.find(
    item => item.id === String(borcOdemeTaksitSecimi?.value || '')
  );
  const azami = taksit ? borcAlacakTaksitKalanTutari(kayit, taksit) : Number(kayit.amount || 0);

  return Math.max(
    0,
    roundMoney(azami + borcAlacakEkPaylari().reduce((sum, pay) => sum + pay.amount, 0))
  );
}


// ----------------------------------------------------------------------------
//  borcAlacakEkPaylari()
//  Borç alacak ek paylari işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakEkPaylari() {
  const panel = document.getElementById('debtPaymentSplit');
  if (!panel?.open || panel.hidden) return [];
  return [...panel.querySelectorAll('input[data-debt-split]')]
    .filter(input => input.value !== '')
    .map(input => ({
      id: input.dataset.debtSplit,
      amount: Number(input.value),
    }));
}


// ----------------------------------------------------------------------------
//  borcAlacakDagitimAlaniniKur(kayit)
//  Borç alacak dagitim alanini kurulum işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakDagitimAlaniniKur(kayit) {

  const panel   = document.getElementById('debtPaymentSplit');
  const rows    = document.getElementById('debtPaymentSplitRows');
  const summary = document.getElementById('debtPaymentSplitSummary');
  if (!panel || !rows || !summary) return;

  const eligible = borcAlacakKayitlari.filter(
    item =>
      item.id !== kayit.id && item.kind === kayit.kind && item.amount > 0 && !item.manualClosed
  );
  panel.open = false;
  panel.hidden = !eligible.length;
  rows.replaceChildren();

  for (const item of eligible) {
    const label = document.createElement('label');
    label.textContent = `${item.person} · ${borcAlacakTarihiniYaz(item.dueDate || item.startDate)} · Kalan ${currency.format(item.amount)}`;
    const input = document.createElement('input');
    input.type = 'number';
    input.inputMode = 'decimal';
    input.min = '0.01';
    input.step = '0.01';
    input.placeholder = 'Bu kayda düşecek tutar';
    input.dataset.debtSplit = item.id;
    label.append(input);
    rows.append(label);
  }

  // İlgili bilgisini günceller.
  const update = () => {
    const pays = borcAlacakEkPaylari();
    const remainder = roundMoney(
      Number(borcOdemeTutariAlani.value) - pays.reduce((sum, pay) => sum + pay.amount, 0)
    );
    summary.textContent = `${kayit.person} için kalan pay: ${currency.format(remainder)}`;

    if (panel.open) borcOdemeTutariAlani.removeAttribute('max');
    else borcAlacakOdemeTutarSiniriniGuncelle();
  };
  panel.ontoggle = update;
  rows.oninput = update;
  borcOdemeTutariAlani.oninput = update;
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemeTutarSiniriniGuncelle()
//  Borç alacak ödeme tutar sinirini günceller.
// ----------------------------------------------------------------------------
function borcAlacakOdemeTutarSiniriniGuncelle() {
  if (!borcOdemeTutariAlani) return;

  if (document.getElementById('debtPaymentSplit')?.open) {
    borcOdemeTutariAlani.removeAttribute('max');
    return;
  }

  const azami = borcAlacakOdemeIcinAzamiTutar();
  const kayit = borcAlacakKayitlari.find(item => item.id === aktifBorcAlacakOdemeKayitId);

  if (kayit?.kind === 'receivable') {
    // Alacak: the person may send more than owed; the extra is kept as "fazla tahsilat".
    borcOdemeTutariAlani.removeAttribute('max');

    if (borcOdemeFormDurumu)
      borcOdemeFormDurumu.textContent = `Kalan alacak ${currency.format(azami)}. Fazlası tahsil edildiyse tutarın tamamını yazabilirsin.`;
  } else {
    borcOdemeTutariAlani.max = String(azami || '');

    if (Number(borcOdemeTutariAlani.value || 0) > azami)
      borcOdemeTutariAlani.value = String(azami || '');
  }

  if (aktifBorcAlacakOdemeTaksitId) {
    borcOdemeTutariAlani.value = String(azami || '');
  }
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemeTutarininTamaginiYaz()
//  Borç alacak ödeme tutarinin tamagini yazar.
// ----------------------------------------------------------------------------
function borcAlacakOdemeTutarininTamaginiYaz() {
  if (borcOdemeTutariAlani)
    borcOdemeTutariAlani.value = String(borcAlacakOdemeIcinAzamiTutar() || '');

  borcOdemeTutariAlani?.dispatchEvent(new Event('input'));
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemesiniKaydet(event)
//  Borç alacak ödemesini kaydeder.
// ----------------------------------------------------------------------------
function borcAlacakOdemesiniKaydet(event) {

  event.preventDefault();
  const kayit      = borcAlacakKayitlari.find(item => item.id === aktifBorcAlacakOdemeKayitId);
  const hesap      = paymentAccounts.find(item => item.id === String(borcOdemeHesabiAlani?.value || ''));
  const tutar      = Math.abs(roundMoney(readSignedNumber(borcOdemeTutariAlani?.value, 0)));
  const tarih      = String(borcOdemeTarihiAlani?.value || '');
  const azamiTutar = borcAlacakOdemeIcinAzamiTutar();

  if (!kayit || !tutar || !borcAlacakGecerliTarihMi(tarih) || !hesap) {
    if (borcOdemeFormDurumu)
      borcOdemeFormDurumu.textContent = 'Kayıt, tutar, tarih ve hesap seçimi zorunlu.';

    if (!hesap) borcOdemeHesabiAlani?.focus();
    return;
  }

  if (kayit.kind === 'receivable' && hesap.type === 'credit_card') {
    if (borcOdemeFormDurumu)
      borcOdemeFormDurumu.textContent = 'Alacak tahsilatı için nakit veya banka hesabı seçmelisin.';

    borcOdemeHesabiAlani?.focus();
    return;
  }

  const ekPaylar = borcAlacakEkPaylari();
  const ekToplam = roundMoney(ekPaylar.reduce((sum, pay) => sum + pay.amount, 0));
  const ilkPay   = roundMoney(tutar - ekToplam);
  const ilkAzami = roundMoney(azamiTutar - ekToplam);

  if (
    ekPaylar.length &&
    (ilkPay <= 0 ||
      ilkPay > ilkAzami ||
      ekPaylar.some(pay => {
        const hedef = borcAlacakKayitlari.find(
          item =>
            item.id === pay.id &&
            item.id !== kayit.id &&
            item.kind === kayit.kind &&
            !item.manualClosed
        );
        return (
          !hedef ||
          !Number.isFinite(pay.amount) ||
          pay.amount <= 0 ||
          roundMoney(pay.amount) !== pay.amount ||
          pay.amount > hedef.amount
        );
      }))
  ) {
    borcOdemeFormDurumu.textContent =
      'Her pay sıfırdan büyük ve ilgili kaydın kalan tutarını aşmayacak şekilde girilmeli. İlk kayda da pay bırak.';
    return;
  }

  if (tutar > azamiTutar && kayit.kind !== 'receivable') {
    if (borcOdemeFormDurumu)
      borcOdemeFormDurumu.textContent = `En fazla ${currency.format(azamiTutar)} düşebilirsin.`;

    return;
  }

  const fazlaTutar = kayit.kind === 'receivable' ? Math.max(0, roundMoney(tutar - azamiTutar)) : 0;

  const simdi    = getTurkeyNowDateTime();
  const odemeId  = crypto.randomUUID();
  const taksitId = String(borcOdemeTaksitSecimi?.value || '');
  const hesapHareketi = {
    id: crypto.randomUUID(),
    type: kayit.kind === 'receivable' ? 'income' : 'expense',
    title: `${kayit.person} ${kayit.kind === 'receivable' ? 'Tahsilatı' : 'Borç Ödemesi'}`.slice(
      0,
      40
    ),
    amount: tutar,
    category:
      kayit.kind === 'receivable'
        ? 'Alacak Tahsilatı'
        : kayit.listType === 'installment'
          ? 'Taksit Ödemesi'
          : 'Borç Ödemesi',
    paymentMethod: borcAlacakOdemeYonteminiHesaptanBul(hesap),
    paymentAccountId: hesap.id,
    transferAccountId: '',
    transferFee: 0,
    date: tarih,
    note: [
      String(borcOdemeNotuAlani?.value || '').trim(),
      fazlaTutar ? `Fazla tahsilat ${currency.format(fazlaTutar)}` : '',
    ]
      .filter(Boolean)
      .join(' · ')
      .slice(0, 100),
    isInstallment: false,
    transactionAt: buildTransactionDateTime(tarih, getTurkeyNowTime()),
    debtReceivableId: kayit.id,
    debtPaymentId: odemeId,
    debtInstallmentId: taksitId,
    debtAction: ekPaylar.length
      ? kayit.kind === 'receivable'
        ? 'split-collection'
        : 'split-payment'
      : kayit.kind === 'receivable'
        ? 'collection'
        : 'payment',
    debtAppliedAmount: tutar,
    createdAt: simdi,
    updatedAt: simdi,
  };
  if (!validateTransactionPayment(hesapHareketi, borcOdemeFormDurumu)) return;

  if (!applyTransactionPaymentEffect(hesapHareketi, 1)) {
    if (borcOdemeFormDurumu) borcOdemeFormDurumu.textContent = 'Seçilen hesaba hareket işlenemedi.';
    return;
  }

  const odeme = borcAlacakOdemeKaydiniNormalizeEt({
    id: odemeId,
    amount: ilkPay,
    date: tarih,
    note: borcOdemeNotuAlani?.value || '',
    transactionId: hesapHareketi.id,
    allocations: taksitId ? [{ installmentId: taksitId, amount: Math.min(ilkPay, ilkAzami) }] : [],
    createdAt: simdi,
  });
  transactions = [hesapHareketi, ...transactions].sort(compareTransactionsNewestFirst);

  const guncellenenKayit = borcAlacakKaydiniNormalizeEt({
    ...kayit,
    payments: [...kayit.payments, odeme],
    manualClosed: false,
    closedAt: ilkPay >= kayit.amount ? simdi : '',
    updatedAt: simdi,
  });

  borcAlacakKayitlari = borcAlacakKayitlari.map(item => {
    if (item.id === kayit.id) return guncellenenKayit;
    const pay = ekPaylar.find(row => row.id === item.id);
    if (!pay) return item;
    const odemePayi = { ...odeme, id: crypto.randomUUID(), amount: pay.amount, allocations: [] };

    return borcAlacakKaydiniNormalizeEt({
      ...item,
      payments: [...item.payments, odemePayi],
      manualClosed: false,
      closedAt: pay.amount >= item.amount ? simdi : '',
      updatedAt: simdi,
    });
  });

  refreshAllPaymentAccountsFromRecords({ silent: true, syncCloud: false });
  persistPaymentAccounts();

  persistTransactions({ cloudUpserts: [hesapHareketi] }).catch(error => {
    if (typeof cloudStatus !== 'undefined' && cloudStatus) {
      cloudStatus.textContent = `Ödeme hareketi buluta kaydedilemedi: ${error.message}`;
    }
  });

  borcAlacakKayitlariniKaliciKaydet();
  borcAlacakOdemePenceresiniKapat();
  render();
}


// ----------------------------------------------------------------------------
//  borcAlacakListeTuruEtiketi(listeTuru)
//  Borç alacak liste türü etiketi işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakListeTuruEtiketi(listeTuru) {
  if (listeTuru === 'installment') return 'Taksit planım';
  return listeTuru === 'receivable' ? 'Alacağım' : 'Borcum';
}


// ----------------------------------------------------------------------------
//  borcAlacakTarihiniYaz(value)
//  Borç alacak tarihini yazar.
// ----------------------------------------------------------------------------
function borcAlacakTarihiniYaz(value) {
  const date = borcAlacakGecerliTarihMi(value) ? new Date(`${value}T12:00:00+03:00`) : null;
  return date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }).format(
        date
      )
    : 'Belirtilmedi';
}


// ----------------------------------------------------------------------------
//  borcAlacakTaksitAyiBilgisi(anahtar)
//  Borç alacak taksit ayi bilgisi işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakTaksitAyiBilgisi(anahtar) {
  if (!/^\d{4}-\d{2}$/.test(String(anahtar || ''))) return null;
  const [yil, ay] = String(anahtar).split('-').map(Number);
  const tarih = new Date(Date.UTC(yil, ay - 1, 1));
  if (Number.isNaN(tarih.getTime())) return null;

  const etiket = new Intl.DateTimeFormat('tr-TR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(tarih);

  return { key: anahtar, label: etiket.charAt(0).toLocaleUpperCase('tr-TR') + etiket.slice(1) };
}


// ----------------------------------------------------------------------------
//  borcAlacakGorunenTaksitAylari(durumFiltresi = 'open', islemler = [])
//  Borç alacak görünen taksit aylari işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakGorunenTaksitAylari(durumFiltresi = 'open', islemler = []) {
  const buAy = getTurkeyTodayISO().slice(0, 7);

  if (durumFiltresi === 'current') {
    return [borcAlacakTaksitAyiBilgisi(buAy)].filter(Boolean);
  }

  const ayAnahtarlari = [
    ...new Set(
      islemler
        .map(item => String(item.date || '').slice(0, 7))
        .filter(anahtar => /^\d{4}-\d{2}$/.test(anahtar))
    ),
  ];

  ayAnahtarlari.sort(
    durumFiltresi === 'open'
      ? (left, right) => left.localeCompare(right)
      : (left, right) => right.localeCompare(left)
  );

  return ayAnahtarlari.map(borcAlacakTaksitAyiBilgisi).filter(Boolean);
}


// ----------------------------------------------------------------------------
//  borcAlacakIsaretliTaksitIslemleri(durumFiltresi = 'open')
//  Borç alacak işaretli taksit islemleri işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakIsaretliTaksitIslemleri(durumFiltresi = 'open') {
  const buAy = getTurkeyTodayISO().slice(0, 7);
  return transactions
    .filter(item => {
      if (!item.isInstallment) return false;
      if (durumFiltresi === 'current') return String(item.date || '').slice(0, 7) === buAy;
      if (durumFiltresi === 'paid') return Boolean(item.installmentCompleted);
      return !item.installmentCompleted;
    })
    .sort(compareTransactionsNewestFirst);
}


// ----------------------------------------------------------------------------
//  borcAlacakIsaretliTaksitleriniEkranaBas(durumFiltresi = 'open')
//  Borç alacak işaretli taksitlerini ekrana bas işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakIsaretliTaksitleriniEkranaBas(durumFiltresi = 'open') {

  if (!isaretliTaksitListesi) return 0;
  if (isaretliTaksitBolumu) isaretliTaksitBolumu.hidden = false;
  const filtrelenmisIslemler = borcAlacakIsaretliTaksitIslemleri(durumFiltresi);
  const islemler =
    durumFiltresi === 'open'
      ? [...filtrelenmisIslemler].sort((left, right) => {
          const tarihFarki = String(left.date || '').localeCompare(String(right.date || ''));
          return tarihFarki || compareTransactionsNewestFirst(left, right);
        })
      : filtrelenmisIslemler;
  const toplamSayfa = Math.max(1, Math.ceil(islemler.length / OTOMATIK_TAKSIT_SAYFA_BOYUTU));
  isaretliTaksitSayfasi = Math.min(toplamSayfa, Math.max(1, isaretliTaksitSayfasi));
  const ilkKayitIndeksi = (isaretliTaksitSayfasi - 1) * OTOMATIK_TAKSIT_SAYFA_BOYUTU;
  const sayfadakiIslemler = islemler.slice(
    ilkKayitIndeksi,
    ilkKayitIndeksi + OTOMATIK_TAKSIT_SAYFA_BOYUTU
  );
  const sonKayitIndeksi = Math.min(islemler.length, ilkKayitIndeksi + sayfadakiIslemler.length);
  const aylar = borcAlacakGorunenTaksitAylari(durumFiltresi, sayfadakiIslemler);
  isaretliTaksitListesi.innerHTML = '';

  if (isaretliTaksitBasligi) {
    isaretliTaksitBasligi.textContent =
      durumFiltresi === 'paid'
        ? 'Ödenen taksitler'
        : durumFiltresi === 'current'
          ? 'Bu ayki taksitler'
          : 'Kalan taksitler';
  }

  aylar.forEach(ay => {
    const ayIslemleri = sayfadakiIslemler.filter(
      item => String(item.date || '').slice(0, 7) === ay.key
    );
    const ayBolumu = document.createElement('section');
    ayBolumu.className = 'scheduled-installment-month';
    const baslik = document.createElement('h4');
    baslik.textContent = ay.label;
    const liste = document.createElement('div');
    liste.className = 'scheduled-installment-transactions';

    if (ayIslemleri.length) {
      ayIslemleri.forEach(item => {
        const kart           = createTransactionListItem(item);
        const satir          = kart.querySelector('.transaction-item');
        const yanAlan        = kart.querySelector('.transaction-side');
        const duzenleButtonu = kart.querySelector('.edit-transaction-btn');
        const durumButtonu   = document.createElement('button');
        satir?.classList.toggle('is-installment-completed', Boolean(item.installmentCompleted));
        durumButtonu.type = 'button';
        durumButtonu.className = 'ghost-btn scheduled-installment-status-button';
        durumButtonu.dataset.installmentStatusId = item.id;
        durumButtonu.textContent = item.installmentCompleted ? 'Geri Aç' : 'Tamamlandı';
        durumButtonu.setAttribute(
          'aria-label',
          `${item.title} taksitini ${item.installmentCompleted ? 'yeniden aç' : 'tamamlandı olarak işaretle'}`
        );
        yanAlan?.insertBefore(durumButtonu, duzenleButtonu || null);
        standardizeDataCard(satir, item.title || 'Taksit', getTransactionDetailFields(item));
        liste.append(kart);
      });
    } else {
      liste.innerHTML = '<div class="empty-state">Bu ay için taksit bulunmuyor.</div>';
    }

    ayBolumu.append(baslik, liste);
    isaretliTaksitListesi.append(ayBolumu);
  });

  if (!aylar.length) {
    const bosMetin =
      durumFiltresi === 'paid'
        ? 'Ödenen gelir / gider taksiti bulunmuyor.'
        : 'Kalan gelir / gider taksiti bulunmuyor.';
    isaretliTaksitListesi.innerHTML = `<div class="empty-state">${bosMetin}</div>`;
  }

  if (isaretliTaksitDurumuAlani) {
    isaretliTaksitDurumuAlani.textContent = '';
  }

  if (isaretliTaksitSayfalamaAlani) isaretliTaksitSayfalamaAlani.hidden = toplamSayfa <= 1;

  if (isaretliTaksitOncekiSayfaButtonu)
    isaretliTaksitOncekiSayfaButtonu.disabled = isaretliTaksitSayfasi <= 1;

  if (isaretliTaksitSonrakiSayfaButtonu)
    isaretliTaksitSonrakiSayfaButtonu.disabled = isaretliTaksitSayfasi >= toplamSayfa;

  if (isaretliTaksitSayfaEtiketi) {
    isaretliTaksitSayfaEtiketi.textContent = islemler.length
      ? `${ilkKayitIndeksi + 1}-${sonKayitIndeksi} / ${islemler.length} · Sayfa ${isaretliTaksitSayfasi}/${toplamSayfa}`
      : '';
  }

  return islemler.length;
}


// ----------------------------------------------------------------------------
//  borcAlacakOtomatikTaksitSayfasiniDegistir(fark)
//  Borç alacak otomatik taksit sayfasini degistir işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakOtomatikTaksitSayfasiniDegistir(fark) {
  const durumFiltresi = borcTaksitDurumuFiltresi?.value || 'open';
  const toplamKayit   = borcAlacakIsaretliTaksitIslemleri(durumFiltresi).length;
  const toplamSayfa   = Math.max(1, Math.ceil(toplamKayit / OTOMATIK_TAKSIT_SAYFA_BOYUTU));
  const sonrakiSayfa = Math.min(
    toplamSayfa,
    Math.max(1, isaretliTaksitSayfasi + Number(fark || 0))
  );
  if (sonrakiSayfa === isaretliTaksitSayfasi) return;
  isaretliTaksitSayfasi = sonrakiSayfa;
  borcAlacakTaksitleriniEkranaBas();
}


// ----------------------------------------------------------------------------
//  borcAlacakOtomatikTaksitIsleminiYonet(event)
//  Borç alacak otomatik taksit işlemini yonet işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakOtomatikTaksitIsleminiYonet(event) {
  const button = event.target.closest('button[data-installment-status-id]');
  if (!button) return;

  const kayitId = String(button.dataset.installmentStatusId || '');
  const mevcutKayit = transactions.find(item => item.id === kayitId && item.isInstallment);
  if (!mevcutKayit) return;

  const tamamlandi = !Boolean(mevcutKayit.installmentCompleted);
  const simdi = getTurkeyNowDateTime();
  const guncellenenKayit = {
    ...mevcutKayit,
    installmentCompleted: tamamlandi,
    installmentCompletedAt: tamamlandi ? simdi : '',
    updatedAt: simdi,
  };

  transactions = transactions
    .map(item => (item.id === kayitId ? guncellenenKayit : item))
    .sort(compareTransactionsNewestFirst);

  persistTransactions({ cloudUpserts: [guncellenenKayit] }).catch(error => {
    if (isaretliTaksitDurumuAlani) {
      isaretliTaksitDurumuAlani.textContent = `Taksit durumu buluta kaydedilemedi: ${error.message}`;
    }
  });

  render();
}


// ----------------------------------------------------------------------------
//  borcAlacakDurumBilgisi(kayit)
//  Borç alacak durum bilgisi işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakDurumBilgisi(kayit) {
  if (kayit.status === 'closed') {
    return { text: kayit.kind === 'receivable' ? 'Tahsil edildi' : 'Ödendi', overdue: false };
  }

  const sonrakiTaksit = kayit.installments.find(
    item => borcAlacakTaksitKalanTutari(kayit, item) > 0
  );
  const kontrolTarihi = sonrakiTaksit?.dueDate || kayit.dueDate;
  const overdue = Boolean(kontrolTarihi && kontrolTarihi < getTurkeyTodayISO());

  return { text: overdue ? 'Vadesi geçti' : 'Açık', overdue };
}


// ----------------------------------------------------------------------------
//  borcAlacakKayitlariniSirala(left, right)
//  Borç alacak kayıtlarını sıralar.
// ----------------------------------------------------------------------------
function borcAlacakKayitlariniSirala(left, right) {
  if (left.status !== right.status) return left.status === 'open' ? -1 : 1;
  const leftDue = left.dueDate || '9999-12-31';
  const rightDue = right.dueDate || '9999-12-31';
  if (leftDue !== rightDue) return leftDue.localeCompare(rightDue);
  return (
    getRecordTimestamp(right.updatedAt || right.createdAt) -
    getRecordTimestamp(left.updatedAt || left.createdAt)
  );
}


// ----------------------------------------------------------------------------
//  borcAlacakOdemeGecmisiHtml(kayit)
//  Borç alacak ödeme gecmisi HTML işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakOdemeGecmisiHtml(kayit) {

  if (!kayit.payments.length) return '';

  const satirlar = [...kayit.payments]
    .sort((left, right) => right.date.localeCompare(left.date))
    .map(item => {
      const hesapHareketi = item.transactionId
        ? transactions.find(transaction => transaction.id === item.transactionId)
        : null;
      const hesap = hesapHareketi?.paymentAccountId
        ? paymentAccounts.find(account => account.id === hesapHareketi.paymentAccountId)
        : null;
      const hesapMetni = hesap ? ` · ${escapeHtml(formatPaymentAccountName(hesap))}` : '';

      return `
        <li>
          <span>${escapeHtml(borcAlacakTarihiniYaz(item.date))}${hesapMetni}${item.note ? ` · ${escapeHtml(item.note)}` : ''}</span>
          <strong>${escapeHtml(currency.format(item.amount))}</strong>
        </li>
      `;
    })
    .join('');
  return `
    <details class="debt-payment-history">
      <summary>${kayit.payments.length} ödeme / tahsilat kaydı</summary>
      <ul class="debt-payment-history-list">${satirlar}</ul>
    </details>
  `;
}


// ----------------------------------------------------------------------------
//  borcAlacaklariEkranaBas()
//  Borç alacaklari ekrana bas işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacaklariEkranaBas() {

  if (!borcKayitListesi) return;

  if (
    entryDebtPaymentCheckbox?.checked &&
    typeof tekliBorcAlacakOdemeKayitlariniDoldur === 'function'
  ) {
    tekliBorcAlacakOdemeKayitlariniDoldur(entryDebtPaymentTarget?.value || '');
    tekliBorcAlacakOdemeSecimNotunuGuncelle();
  }

  const acikKayitlar = borcAlacakKayitlari.filter(item => item.amount > 0);
  const isaretliTaksitler = borcAlacakIsaretliTaksitIslemleri();
  const toplamBorc = acikKayitlar
    .filter(item => item.listType === 'debt')
    .reduce((sum, item) => sum + item.amount, 0);
  const toplamTaksit = roundMoney(
    acikKayitlar
      .filter(item => item.listType === 'installment')
      .reduce((sum, item) => sum + item.amount, 0) +
      isaretliTaksitler.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  );
  const toplamAlacak = acikKayitlar
    .filter(item => item.listType === 'receivable')
    .reduce((sum, item) => sum + item.amount, 0);
  if (toplamBorcAlani) toplamBorcAlani.textContent = currency.format(toplamBorc);
  if (toplamTaksitAlani) toplamTaksitAlani.textContent = currency.format(toplamTaksit);
  if (toplamAlacakAlani) toplamAlacakAlani.textContent = currency.format(toplamAlacak);

  if (acikBorcAlacakSayisiAlani)
    acikBorcAlacakSayisiAlani.textContent = String(acikKayitlar.length);

  if (aktifBorcAlacakSekmesi === 'installments') {
    borcAlacakTaksitleriniEkranaBas();
    return;
  }

  const listeTuru       = aktifBorcAlacakSekmesi === 'receivables' ? 'receivable' : 'debt';
  const hedefListe      = listeTuru === 'receivable' ? alacakKayitListesi : borcKayitListesi;
  const hedefDurumAlani = listeTuru === 'receivable' ? alacakListeDurumu : borcListeDurumu;
  const durumFiltresi =
    listeTuru === 'receivable'
      ? alacakDurumuFiltresi?.value || 'open'
      : borcDurumuFiltresi?.value || 'open';
  const turKayitlari = borcAlacakKayitlari.filter(item => item.listType === listeTuru);
  const gorunenKayitlar = borcAlacakKayitlari
    .filter(item => item.listType === listeTuru)
    .filter(item => (durumFiltresi === 'closed' ? item.amount <= 0 : item.amount > 0))
    .sort(borcAlacakKayitlariniSirala);

  if (!hedefListe) return;
  hedefListe.innerHTML = '';

  if (!gorunenKayitlar.length) {
    const turEtiketi = listeTuru === 'receivable' ? 'alacak' : 'borç';
    const bosMesaj = !turKayitlari.length
      ? `Henüz ${turEtiketi} kaydı bulunmuyor. Bu listeye yalnızca kendin eklediğin kayıtlar alınır.`
      : durumFiltresi === 'closed'
        ? listeTuru === 'receivable'
          ? 'Tahsil edilen alacak kaydı bulunmuyor.'
          : 'Ödenen borç kaydı bulunmuyor.'
        : `Kalan ${turEtiketi} kaydı bulunmuyor.`;
    hedefListe.innerHTML = `<div class="empty-state">${bosMesaj}</div>`;
  } else {
    gorunenKayitlar.forEach(kayit => {
      const durum = borcAlacakDurumBilgisi(kayit);
      const odenen = Math.min(
        kayit.originalAmount,
        roundMoney(kayit.originalAmount - kayit.amount)
      );
      const ilerleme =
        kayit.originalAmount > 0
          ? Math.min(100, Math.max(0, (odenen / kayit.originalAmount) * 100))
          : 0;
      const satir = document.createElement('article');
      satir.className = `debt-record-item debt-kind-${kayit.kind}${kayit.status === 'closed' ? ' is-closed' : ''}`;

      const anaAksiyon =
        kayit.amount > 0
          ? ''
          : kayit.manualClosed && !kayit.payments.length
            ? `<button class="ghost-btn" type="button" data-debt-action="reopen" data-debt-id="${escapeHtml(kayit.id)}">Yeniden Aç</button>`
            : '<span class="debt-linked-badge">Tamamlandı</span>';
      satir.innerHTML = `
        <div class="debt-record-main">
          <div class="debt-record-topline">
            <h3>${escapeHtml(kayit.person)}</h3>
            <span>${escapeHtml(borcAlacakListeTuruEtiketi(kayit.listType))}</span>
            <strong class="debt-record-amount">Kalan ${escapeHtml(currency.format(kayit.amount))}</strong>
          </div>
          <p class="debt-record-meta">
            Başlangıç: ${escapeHtml(borcAlacakTarihiniYaz(kayit.startDate))} ·
            Vade: ${escapeHtml(borcAlacakTarihiniYaz(kayit.dueDate))} ·
            <span class="debt-status-text${durum.overdue ? ' debt-status-overdue' : ''}">${escapeHtml(durum.text)}</span>
          </p>
          <div class="debt-record-finance">
            <span>Toplam <strong>${escapeHtml(currency.format(kayit.originalAmount))}</strong></span>
            <span>Ödenen / tahsil edilen <strong>${escapeHtml(currency.format(odenen))}</strong></span>
            <span>Kalan <strong>${escapeHtml(currency.format(kayit.amount))}</strong></span>
            ${kayit.overpaidAmount > 0 ? `<span class="debt-overpaid">Fazla tahsilat <strong>${escapeHtml(currency.format(kayit.overpaidAmount))}</strong></span>` : ''}
          </div>
          <div class="debt-progress-track" aria-label="Tamamlanma oranı yüzde ${Math.round(ilerleme)}">
            <div class="debt-progress-value" style="width:${ilerleme.toFixed(2)}%"></div>
          </div>
          ${kayit.note ? `<p class="debt-record-note">${escapeHtml(kayit.note)}</p>` : ''}
          ${borcAlacakOdemeGecmisiHtml(kayit)}
        </div>
        <div class="debt-record-actions">
          <button class="ghost-btn" type="button" data-debt-action="edit" data-debt-id="${escapeHtml(kayit.id)}">Düzenle</button>
          ${anaAksiyon}
          <button class="ghost-btn delete-transaction-btn debt-record-delete-btn" type="button" data-debt-action="delete" data-debt-id="${escapeHtml(kayit.id)}">Sil</button>
        </div>
      `;
      standardizeDataCard(
        satir,
        kayit.person,
        [
          ['Tür', kayit.kind === 'receivable' ? 'Alacak' : 'Borç'],
          ['Liste', borcAlacakListeTuruEtiketi(kayit.listType)],
          ['Toplam', currency.format(kayit.originalAmount)],
          ['Ödenen / tahsil edilen', currency.format(odenen)],
          ['Kalan', currency.format(kayit.amount)],
          ...(kayit.overpaidAmount > 0
            ? [['Fazla tahsilat', currency.format(kayit.overpaidAmount)]]
            : []),
          ['Başlangıç', borcAlacakTarihiniYaz(kayit.startDate)],
          ['Vade', borcAlacakTarihiniYaz(kayit.dueDate)],
          ['Durum', durum.text],
          ['Not', kayit.note || 'Not eklenmemiş'],
        ],
        '.debt-record-actions button'
      );
      hedefListe.append(satir);
    });
  }

  if (hedefDurumAlani) hedefDurumAlani.textContent = '';
}


// ----------------------------------------------------------------------------
//  borcAlacakTaksitleriniEkranaBas()
//  Borç alacak taksitlerini ekrana bas işlemini yapar.
// ----------------------------------------------------------------------------
function borcAlacakTaksitleriniEkranaBas() {

  if (!borcTaksitListesi) return;
  const durumFiltresi        = borcTaksitDurumuFiltresi?.value || 'open';
  const otomatikTaksitSayisi = borcAlacakIsaretliTaksitleriniEkranaBas(durumFiltresi);
  let gorunenTaksitSayisi  = 0;
  borcTaksitListesi.innerHTML = '';

  const taksitliKayitlar = borcAlacakKayitlari
    .filter(item => item.listType === 'installment' && item.installments.length > 1)
    .sort(borcAlacakKayitlariniSirala);

  taksitliKayitlar.forEach(kayit => {
    const taksitler = kayit.installments.filter(taksit => {
      const odendi = borcAlacakTaksitKalanTutari(kayit, taksit) <= 0;

      if (durumFiltresi === 'current')
        return String(taksit.dueDate || '').slice(0, 7) === getTurkeyTodayISO().slice(0, 7);

      if (durumFiltresi === 'paid') return odendi;
      return !odendi;
    });
    if (!taksitler.length) return;
    gorunenTaksitSayisi += taksitler.length;
    const grup = document.createElement('article');
    grup.className = 'debt-installment-group';

    const satirlar = taksitler
      .map(taksit => {
        const odenen  = borcAlacakTaksitOdenenTutari(kayit, taksit.id);
        const kalan   = borcAlacakTaksitKalanTutari(kayit, taksit);
        const odendi  = kalan <= 0;
        const gecikti = !odendi && taksit.dueDate < getTurkeyTodayISO();

        return `
        <div class="debt-installment-row${odendi ? ' is-paid' : ''}${gecikti ? ' is-overdue' : ''}">
          <span class="debt-installment-number">${taksit.number}/${kayit.installmentCount}</span>
          <span>
            <strong>${escapeHtml(borcAlacakTarihiniYaz(taksit.dueDate))}</strong><br />
            <span class="debt-installment-state">${odendi ? 'Tamamlandı' : gecikti ? 'Vadesi geçti' : 'Bekliyor'}</span>
          </span>
          <span class="debt-installment-money">
            <span>Taksit <strong>${escapeHtml(currency.format(taksit.amount))}</strong></span>
            <span>Ödenen ${escapeHtml(currency.format(odenen))} · Kalan ${escapeHtml(currency.format(kalan))}</span>
          </span>
          ${odendi ? '<span class="debt-linked-badge">Tamamlandı</span>' : `<button class="ghost-btn debt-payment-action" type="button" data-debt-action="pay-installment" data-debt-id="${escapeHtml(kayit.id)}" data-installment-id="${escapeHtml(taksit.id)}">${kayit.kind === 'debt' ? 'Taksiti Öde' : 'Taksiti Tahsil Et'}</button>`}
        </div>
      `;
      })
      .join('');
    grup.innerHTML = `
      <div class="debt-installment-group-header">
        <div>
          <h3>${escapeHtml(kayit.person)} · ${escapeHtml(borcAlacakListeTuruEtiketi(kayit.listType))}</h3>
          <p>Toplam ${escapeHtml(currency.format(kayit.originalAmount))} · Kalan ${escapeHtml(currency.format(kayit.amount))}</p>
        </div>
        <div class="debt-installment-group-actions">
          <strong>${kayit.installmentCount} aylık taksit</strong>
          <button class="ghost-btn" type="button" data-debt-action="edit" data-debt-id="${escapeHtml(kayit.id)}">Düzenle</button>
          <button class="danger-btn" type="button" data-debt-action="delete" data-debt-id="${escapeHtml(kayit.id)}">Sil</button>
        </div>
      </div>
      ${satirlar}
    `;
    standardizeDataCard(
      grup,
      kayit.person,
      [
        ['Tür', kayit.kind === 'receivable' ? 'Alacak' : 'Borç'],
        ['Toplam', currency.format(kayit.originalAmount)],
        ['Kalan', currency.format(kayit.amount)],
        ['Taksit sayısı', kayit.installmentCount],
        ['Not', kayit.note || 'Not eklenmemiş'],
      ],
      '.debt-installment-group-actions button'
    );

    [...grup.querySelectorAll('.debt-installment-row')].forEach((row, index) => {
      const taksit = taksitler[index];
      standardizeDataCard(row, `${kayit.person} · ${taksit.number}. taksit`, [
        ['Taksit', `${taksit.number} / ${kayit.installmentCount}`],
        ['Vade', borcAlacakTarihiniYaz(taksit.dueDate)],
        ['Tutar', currency.format(taksit.amount)],
        ['Ödenen', currency.format(borcAlacakTaksitOdenenTutari(kayit, taksit.id))],
        ['Kalan', currency.format(borcAlacakTaksitKalanTutari(kayit, taksit))],
      ]);
    });

    borcTaksitListesi.append(grup);
  });

  if (!gorunenTaksitSayisi && !otomatikTaksitSayisi) {
    const bosMesaj =
      durumFiltresi === 'paid'
        ? 'Ödenen taksit bulunamadı.'
        : durumFiltresi === 'current'
          ? 'Bu aya ait taksit bulunamadı.'
          : 'Kalan taksit bulunamadı.';
    borcTaksitListesi.innerHTML = `<div class="empty-state">${bosMesaj}</div>`;
  }

  if (borcTaksitListeDurumu) {
    borcTaksitListeDurumu.textContent = '';
    borcTaksitListeDurumu.hidden = true;
  }
}
