// ============================================================================
//  Akış Bütçe — İnit kayıt formlar
// ----------------------------------------------------------------------------
//  Bu dosya init kayıt formlar ile ilgili kodları içerir.
//  Başlıca fonksiyonlar: arrangeEntryOptionalFields, resetEntryNoteOption,
//  init, mountModalForms, createEntryTransaction, gelirGiderTarihiniAyaEkle,
//  gelirGiderTaksitSerisiniOlustur, tekliTaksitAlanlariniGuncelle ve 32 tane
//  daha.
//  Konum: 00-Guncel-Calisma/Kaynak/gelirgidertakip1-main/assets/js/
// ============================================================================

// ----------------------------------------------------------------------------
//  arrangeEntryOptionalFields(root, bulk = false)
//  Arrange kayıt isteğe bağlı alanlar işlemini yapar.
// ----------------------------------------------------------------------------
function arrangeEntryOptionalFields(root, bulk = false) {

  const oldChoices  = root.querySelector(bulk ? '.bulk-entry-choice-row' : '.entry-form-choice-row');
  const note        = root.querySelector(bulk ? '.bulk-entry-note-field' : '.entry-note-field');
  const installment = oldChoices.children[0];
  const payment     = oldChoices.children[1];
  const follow      = root.querySelector('.new-transaction-follow');
  const deck        = document.createElement('div');
  deck.className = 'entry-option-deck';
  const toggles = document.createElement('div');
  toggles.className = 'entry-option-toggles';
  const details = document.createElement('div');
  details.className = 'entry-option-details';
  const noteToggle = document.createElement('label');
  noteToggle.innerHTML = '<input type="checkbox" data-note-toggle /><span>Not ekle</span>';
  const noteInput = note.querySelector('input, textarea');

  noteToggle.addEventListener('change', () => {
    note.hidden = !noteToggle.querySelector('input').checked;
    noteInput.disabled = note.hidden;
  });

  toggles.append(
    noteToggle,
    installment.querySelector('label'),
    payment.querySelector('label'),
    follow.querySelector('label')
  );
  details.append(note, installment, payment, follow);
  deck.append(toggles, details);
  oldChoices.replaceWith(deck);
  resetEntryNoteOption(root);
}


// ----------------------------------------------------------------------------
//  resetEntryNoteOption(root)
//  Kayıt not seçenek durumunu sıfırlar.
// ----------------------------------------------------------------------------
function resetEntryNoteOption(root) {
  const toggle = root.querySelector('[data-note-toggle]');
  if (!toggle) return;
  toggle.checked = false;
  const note = root.querySelector('.entry-note-field, .bulk-entry-note-field');
  note.hidden = true;
  note.querySelector('input, textarea').disabled = true;
}


// ----------------------------------------------------------------------------
//  init()
//  İlgili hazırlığını yapar.
// ----------------------------------------------------------------------------
function init() {

  syncPwaStandaloneClass();
  hideAllStartupModals();
  hideStartupSplash();
  mountModalForms();
  form.insertBefore(createNewTransactionFollowControl(), form.querySelector('.auth-actions'));
  arrangeEntryOptionalFields(form);

  form.addEventListener('reset', () => {
    resetNewTransactionFollowControl(form);
    resetEntryNoteOption(form);
  });

  standardizeModalLayouts();
  standardizeModalHeaderActions();
  syncTransactionEditHeaderLayout();
  window.addEventListener('resize', syncTransactionEditHeaderLayout);
  authEmail.value = loadLastUsername();
  authPassword.value = '';
  initThemePreference();
  initSidebarResponsiveState();
  // Açılışta şifre alanına otomatik odaklanma yapılmıyor.
  // Böylece tarayıcının "parolayı otomatik doldur" penceresi splash/login geçişinde açılmaz.
  dateInput.value = getTurkeyTodayISO();
  mountSummaryFilterPanel();
  bindHomeSummaryFilterControls();
  syncHomeSummaryFilterControls();
  updateCategoryOptions(typeInput.value);
  updatePaymentAccountFormVisibility();
  updatePaymentAccountSelect(paymentAccountSelect, paymentMethodInput?.value || 'cash');
  syncEntryTransferVisibility();
  tekliBorcAlacakOdemeAlanlariniGuncelle();
  tekliTaksitAlanlariniGuncelle();
  syncBankImportAccountSelects();
  setupBulkEntryForm();
  setupBorcAlacakTakibi();
  setupModernShell();
  setupSettingsLayout();
  render();
  initHistoryCustomFilterSelects();
  bindHistoryResponsiveLayout();
  bindHistorySearchFallback();
  setupMobileBoundaryScrollLock();
  registerServiceWorker();
  initCardReminderNotifications();
  updateCloudBackupStatus();

  if (!window.__akisWealthFitBound) {
    window.addEventListener('resize', fitHomeWealthTotalText);
    window.__akisWealthFitBound = true;
  }

  typeInput.addEventListener('change', () => {
    updateCategoryOptions(typeInput.value);
    syncEntryTransferVisibility();
    tekliBorcAlacakOdemeAlanlariniGuncelle();
    tekliTaksitAlanlariniGuncelle();
  });

  entryInstallmentCheckbox?.addEventListener('change', tekliTaksitAlanlariniGuncelle);

  entryDebtPaymentCheckbox?.addEventListener('change', () => {
    tekliBorcAlacakOdemeAlanlariniGuncelle();
    tekliTaksitAlanlariniGuncelle();
  });

  entryDebtPaymentTarget?.addEventListener('change', tekliBorcAlacakOdemeSecimNotunuGuncelle);
  document
    .getElementById('entryDebtPaymentAdd')
    ?.addEventListener('click', tekliBorcAlacakSirayaEkle);

  paymentMethodInput?.addEventListener('change', () => {
    updatePaymentAccountSelect(paymentAccountSelect, paymentMethodInput.value);
  });

  paymentAccountSelect?.addEventListener('change', () => {
    updateEntryTransferAccountSelect();
  });

  transferAccountSelect?.addEventListener('change', () => {
    if (typeInput?.value === 'transfer') {
      updateAnyPaymentAccountSelect(paymentAccountSelect, paymentAccountSelect?.value || '', {
        excludeId: transferAccountSelect.value,
        placeholder: 'Kaynak kart / hesap seç',
      });
    }
  });

  filterType.addEventListener('change', () => {
    currentHistoryPage = 1;
    renderTransactions();
  });

  filterPaymentMethod?.addEventListener('change', () => {
    currentHistoryPage = 1;
    renderTransactions();
  });

  filterPaymentAccount?.addEventListener('change', () => {
    currentHistoryPage = 1;
    renderTransactions();
  });

  paymentAccountTypeFilter?.addEventListener('change', () => {
    renderPaymentAccounts();
  });

  // v498: klavyedeki Ara/Enter aramayı uygular ve arama penceresini kapatır; sonuçlar görünür.
  document.getElementById('historySearchForm')?.addEventListener(
    'keydown',
    event => {
      if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
      if (!(event.target instanceof HTMLInputElement)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      applyHistorySearch();

      try {
        event.target.blur();
      } catch {}

      closeHistorySearchModal();
    },
    true
  );

  historySearchButton?.addEventListener('click', () => {
    applyHistorySearch();
  });

  summaryCategoryTypeFilter?.addEventListener('change', () => {
    renderCategoryBreakdown();
  });

  document
    .getElementById('closeSummaryCategoryDetailButton')
    ?.addEventListener('click', closeSummaryCategoryDetailModal);

  document.getElementById('summaryCategoryDetailModal')?.addEventListener('click', event => {
    if (event.target === event.currentTarget) closeSummaryCategoryDetailModal();
  });

  document.addEventListener('keydown', event => {
    const modal = document.getElementById('summaryCategoryDetailModal');
    if (event.key === 'Escape' && modal && !modal.hidden) closeSummaryCategoryDetailModal();
  });

  historyStartDate.addEventListener('change', () => {
    currentHistoryPage = 1;
    renderTransactions();
  });

  historyEndDate.addEventListener('change', () => {
    currentHistoryPage = 1;
    renderTransactions();
  });

  clearHistoryRangeButton.addEventListener('click', () => {
    resetHistoryFilters();
    renderTransactions();
  });

  openHistorySearchModalButton?.addEventListener('click', openHistorySearchModal);
  closeHistorySearchModalButton?.addEventListener('click', closeHistorySearchModal);
  historySearchButton?.addEventListener('click', closeHistorySearchModal);

  historySearchModal?.addEventListener('click', event => {
    if (event.target === historySearchModal) {
      closeHistorySearchModal();
    }
  });

  exportButton?.addEventListener('click', exportTransactions);
  exportPdfButton?.addEventListener('click', exportFilteredTransactionsPdf);
  exportExcelButton?.addEventListener('click', exportFilteredTransactionsExcel);
  openRecentTransactionsButton?.addEventListener('click', openRecentTransactionsModal);
  closeRecentTransactionsButton?.addEventListener('click', closeRecentTransactionsModal);
  cloudBackupButton?.addEventListener('click', backupCurrentDataToCloud);
  localBackupDownloadButton?.addEventListener('click', downloadLocalDataBackup);

  localBackupImportButton?.addEventListener('click', () => {
    localBackupImportInput?.click();
  });

  localBackupImportInput?.addEventListener('change', importLocalDataBackupFile);

  recentTransactionsModal?.addEventListener('click', event => {
    if (event.target === recentTransactionsModal) {
      closeRecentTransactionsModal();
    }
  });

  importFile?.addEventListener('change', importTransactions);
  generateSyncButton?.addEventListener('click', generateSyncCode);
  copySyncButton?.addEventListener('click', copySyncCode);
  importSyncButton?.addEventListener('click', importSyncCode);
  bankImportFile.addEventListener('change', handleBankImportFile);
  bankImportAddButton.addEventListener('click', previewBankImportWithAi);
  bankImportLocalButton?.addEventListener('click', previewBankImportWithAccurateLocalOcr);
  openBankImportModalButton?.addEventListener('click', openBankImportModal);
  closeBankImportModalButton?.addEventListener('click', closeBankImportModal);

  bankImportModal?.addEventListener('click', event => {
    if (event.target === bankImportModal) closeBankImportModal();
  });

  document.addEventListener('keydown', event => {
    if (
      event.key === 'Escape' &&
      bankImportModal &&
      !bankImportModal.hidden &&
      bankImportPreviewModal?.hidden
    ) {
      closeBankImportModal();
    }
  });

  bankImportAccountSelect?.addEventListener('change', () => {
    syncBankImportAccountSelects(bankImportAccountSelect.value);
    applyBankImportAccountToPending(bankImportAccountSelect.value);
  });

  bankImportTransferAccountSelect?.addEventListener('change', () => {
    syncBankImportTransferAccountSelects(bankImportTransferAccountSelect.value);
    applyBankImportTransferAccountToPending(bankImportTransferAccountSelect.value);
  });

  bankImportPreviewAccount?.addEventListener('change', () => {
    syncBankImportAccountSelects(bankImportPreviewAccount.value);
    applyBankImportAccountToPending(bankImportPreviewAccount.value);
  });

  bankImportPreviewTransferAccount?.addEventListener('change', () => {
    syncBankImportTransferAccountSelects(bankImportPreviewTransferAccount.value);
    applyBankImportTransferAccountToPending(bankImportPreviewTransferAccount.value);
  });

  bankImportSelectAllButton?.addEventListener('click', () => {
    const root         = bankImportPreviewList || bankImportPreview;
    const inputs       = Array.from(root?.querySelectorAll('.bank-import-check:not(:disabled)') || []);
    const shouldSelect = inputs.some(input => !input.checked);
    setBankImportPreviewSelection(shouldSelect);
  });

  bankImportClearSelectionButton?.addEventListener('click', () =>
    setBankImportPreviewSelection(false)
  );

  bankImportPreviewConfirmButton?.addEventListener('click', () => confirmBankImport());
  bankImportPreviewCloseButton?.addEventListener('click', closeBankImportPreviewModal);

  bankImportPreviewModal?.addEventListener('click', event => {
    if (event.target === bankImportPreviewModal) {
      closeBankImportPreviewModal();
    }
  });

  bankImportCancelButton?.addEventListener('click', clearBankImport);
  previewBankImportButton?.addEventListener('click', previewBankImport);
  confirmBankImportButton?.addEventListener('click', confirmBankImport);
  clearBankImportButton?.addEventListener('click', clearBankImport);
  document.getElementById('openAssetAddModalButton')?.addEventListener('click', openAssetAddModal);
  assetEditForm?.addEventListener('submit', saveAssetModal);
  closeAssetEditModalButton?.addEventListener('click', closeAssetEditModal);

  assetEditModal?.addEventListener('click', event => {
    if (event.target === assetEditModal) {
      closeAssetEditModal();
    }
  });

  openPaymentAccountModalButton?.addEventListener('click', () => openPaymentAccountModal());
  closePaymentAccountModalButton?.addEventListener('click', closePaymentAccountModal);

  paymentAccountModal?.addEventListener('click', event => {
    if (event.target === paymentAccountModal) {
      closePaymentAccountModal();
    }
  });

  paymentAccountForm?.addEventListener('submit', addPaymentAccount);
  paymentAccountType?.addEventListener('change', updatePaymentAccountFormVisibility);
  confirmDeletePaymentAccountButton?.addEventListener(
    'click',
    deletePaymentAccountAfterConfirmation
  );
  cancelDeletePaymentAccountButton?.addEventListener('click', closePaymentAccountDeleteModal);

  confirmPaymentAccountDeleteModal?.addEventListener('click', event => {
    if (event.target === confirmPaymentAccountDeleteModal) {
      closePaymentAccountDeleteModal();
    }
  });

  genericConfirmButton?.addEventListener('click', runGenericConfirmAction);
  genericConfirmCancelButton?.addEventListener('click', closeGenericConfirmModal);

  genericConfirmModal?.addEventListener('click', event => {
    if (event.target === genericConfirmModal) {
      closeGenericConfirmModal();
    }
  });

  paymentAccountPayForm?.addEventListener('submit', payCreditCardDebt);
  closePaymentAccountPayButton?.addEventListener('click', closePaymentAccountPayModal);

  paymentAccountPayModal?.addEventListener('click', event => {
    if (event.target === paymentAccountPayModal) {
      closePaymentAccountPayModal();
    }
  });

  closePaymentAccountRecordsButton?.addEventListener('click', closePaymentAccountRecordsModal);
  const desktopAccountRefresh = document.getElementById('desktopRefreshAccountRecordsButton');

  desktopAccountRefresh?.addEventListener('click', () =>
    refreshPaymentAccountFromRecords(viewingPaymentAccountRecordsId)
  );

  if (desktopAccountRefresh) syncLegacyCardAction(desktopAccountRefresh);

  paymentAccountRecordsModal?.addEventListener('click', event => {
    if (event.target === paymentAccountRecordsModal) {
      closePaymentAccountRecordsModal();
    }
  });

  refreshPricesButton?.addEventListener('click', () => refreshMarketPrices());
  besForm.addEventListener('submit', addBesAccount);
  openEntryModalButton?.addEventListener('click', openEntryModal);
  closeEntryModalButton?.addEventListener('click', closeEntryModal);

  entryModal?.addEventListener('click', event => {
    if (event.target === entryModal) {
      closeEntryModal();
    }
  });

  openBulkEntryModalButton?.addEventListener('click', openBulkEntryModal);
  closeBulkEntryModalButton?.addEventListener('click', closeBulkEntryModal);

  bulkEntryModal?.addEventListener('click', event => {
    if (event.target === bulkEntryModal) {
      closeBulkEntryModal();
    }
  });

  openCategoryAddModalButton?.addEventListener('click', openCategoryAddModal);
  closeCategoryAddModalButton?.addEventListener('click', closeCategoryAddModal);

  categoryAddModal?.addEventListener('click', event => {
    if (event.target === categoryAddModal) {
      closeCategoryAddModal();
    }
  });

  categoryAddForm?.addEventListener('submit', handleCategoryAdd);
  openCategoryManageModalButton?.addEventListener('click', openCategoryManageModal);
  closeCategoryManageModalButton?.addEventListener('click', closeCategoryManageModal);
  saveCategoryManageButton?.addEventListener('click', saveManagedCategories);

  categoryManageModal?.addEventListener('click', event => {
    if (event.target === categoryManageModal) {
      closeCategoryManageModal();
    }
  });

  categoryManageType?.addEventListener('change', renderCategoryManageList);
  openBesModalButton?.addEventListener('click', () => openBesModal());
  closeBesModalButton?.addEventListener('click', closeBesModal);

  besModal?.addEventListener('click', event => {
    if (event.target === besModal) {
      closeBesModal();
    }
  });

  mobileMenuButton.addEventListener('click', toggleSidebar);
  topbarMenuButton.addEventListener('click', toggleSidebar);

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      switchView(item.dataset.viewTarget);
      setMobileSidebarOpen(false);
    });
  });

  authForm.addEventListener('submit', event => {
    event.preventDefault();
    signInWithEmail();
  });

  createAccountButton.addEventListener('click', openSignupPanel);
  forgotPasswordButton.addEventListener('click', openResetPanel);
  signupForm?.addEventListener('submit', createAccountWithEmail);
  cancelSignupButton?.addEventListener('click', () => showAuthPanel('login'));
  resetPasswordForm?.addEventListener('submit', sendPasswordReset);
  cancelResetButton?.addEventListener('click', () => showAuthPanel('login'));
  logoutButton?.addEventListener('click', signOutUser);
  footerLogoutButton?.addEventListener('click', signOutUser);
  closeProfileButton?.addEventListener('click', closeProfileModal);

  profileModal?.addEventListener('click', event => {
    if (event.target === profileModal) {
      closeProfileModal();
    }
  });

  profileForm?.addEventListener('submit', updateProfile);
  profilePasswordSettingsButton?.addEventListener('click', () => toggleProfilePasswordFields());
  deleteUserButton?.addEventListener('click', startDeleteAccountVerification);
  deleteAccountForm?.addEventListener('submit', requestDeleteAccountConfirmation);
  closeDeleteAccountButton?.addEventListener('click', closeDeleteAccountModal);

  deleteAccountModal?.addEventListener('click', event => {
    if (event.target === deleteAccountModal) {
      closeDeleteAccountModal();
    }
  });

  confirmDeleteAccountButton?.addEventListener('click', deleteCurrentUserAccount);
  cancelConfirmDeleteButton?.addEventListener('click', closeConfirmDeleteAccountModal);

  confirmDeleteAccountModal?.addEventListener('click', event => {
    if (event.target === confirmDeleteAccountModal) {
      closeConfirmDeleteAccountModal();
    }
  });

  deleteAccountCodeForm?.addEventListener('submit', verifyDeleteAccountEmailCode);
  closeDeleteAccountCodeButton?.addEventListener('click', closeDeleteAccountCodeModal);

  resendDeleteAccountCodeButton?.addEventListener('click', () =>
    requestDeleteAccountEmailCode({ resend: true })
  );

  deleteAccountCodeModal?.addEventListener('click', event => {
    if (event.target === deleteAccountCodeModal) {
      closeDeleteAccountCodeModal();
    }
  });

  closeTransactionEditButton.addEventListener('click', closeTransactionEditModal);

  transactionEditModal.addEventListener('click', event => {
    if (event.target === transactionEditModal) {
      closeTransactionEditModal();
    }
  });

  transactionEditForm.addEventListener('submit', saveTransactionEdit);
  transactionTrackCheckbox?.addEventListener('change', syncTransactionTrackingFields);
  transactionTrackTypeInput?.addEventListener('change', syncTransactionTrackingFields);

  transactionTypeInput?.addEventListener('change', () => {
    updateCategorySelect(transactionCategoryInput, transactionTypeInput.value);
    syncTransactionTransferVisibility();
  });

  transactionPaymentMethodInput?.addEventListener('change', () => {
    updatePaymentAccountSelect(transactionPaymentAccountInput, transactionPaymentMethodInput.value);
    syncTransactionTransferVisibility();
  });

  transactionPaymentAccountInput?.addEventListener('change', () => {
    updateTransactionTransferAccountSelect();
  });

  transactionTransferAccountInput?.addEventListener('change', () => {
    if (transactionTypeInput?.value === 'transfer') {
      updateAnyPaymentAccountSelect(
        transactionPaymentAccountInput,
        transactionPaymentAccountInput?.value || '',
        {
          excludeId: transactionTransferAccountInput.value,
          placeholder: 'Kaynak kart / hesap seç',
        }
      );
    }
  });

  paymentAccountRecordsPeriodFilter?.addEventListener('pointerdown', event => {
    event.stopPropagation();
    markPaymentAccountRecordsFilterInteraction(true);
  });

  paymentAccountRecordsPeriodFilter?.addEventListener('mousedown', event => {
    event.stopPropagation();
    markPaymentAccountRecordsFilterInteraction(true);
  });

  paymentAccountRecordsPeriodFilter?.addEventListener(
    'touchstart',
    event => {
      event.stopPropagation();
      markPaymentAccountRecordsFilterInteraction(true);
    },
    { passive: true }
  );

  paymentAccountRecordsPeriodFilter?.addEventListener('click', event => {
    event.stopPropagation();
    markPaymentAccountRecordsFilterInteraction(true);
  });

  paymentAccountRecordsPeriodFilter?.addEventListener('focus', () => {
    markPaymentAccountRecordsFilterInteraction(true);
  });

  paymentAccountRecordsPeriodFilter?.addEventListener('blur', () => {
    markPaymentAccountRecordsFilterInteraction(false, 180);
  });

  paymentAccountRecordsPeriodFilter?.addEventListener('change', () => {
    viewingPaymentAccountRecordsPeriod = paymentAccountRecordsPeriodFilter.value || '';

    const account = paymentAccounts.find(item => item.id === viewingPaymentAccountRecordsId);

    if (account) {
      renderPaymentAccountRecordsModalContent(account, { rebuildFilter: false });
    }

    markPaymentAccountRecordsFilterInteraction(false, 180);
  });

  initCloud();
  refreshMarketPrices({ silent: true });

  form.addEventListener('submit', event => {
    event.preventDefault();

    const formData = new FormData(form);

    const now = getTurkeyNowDateTime();

    const values = {
      type: formData.get('type'),
      title: formData.get('title'),
      amount: formData.get('amount'),
      category: formData.get('category'),
      paymentMethod: formData.get('paymentMethod'),
      paymentAccountId: formData.get('paymentAccount'),
      transferAccountId: formData.get('transferAccount'),
      transferFee: formData.get('transferFee'),
      date: formData.get('date'),
      note: formData.get('note'),
      isInstallment: formData.get('isInstallment') === 'on',
      installmentCount: formData.get('installmentCount'),
      isDebtPayment: formData.get('isDebtPayment') === 'on',
      debtReceivableId: formData.get('debtReceivableId'),
    };
    const taksitSayisi = Number(values.installmentCount);

    if (
      values.isInstallment &&
      (!Number.isInteger(taksitSayisi) || taksitSayisi < 2 || taksitSayisi > 60)
    ) {
      if (entryFormStatus) entryFormStatus.textContent = 'Taksit sayısı 2 ile 60 arasında olmalı.';
      entryInstallmentCountInput?.focus();
      return;
    }

    const entries = gelirGiderTaksitSerisiniOlustur(values, now, getTurkeyNowTime());
    let borcPaylari = [];

    if (values.isDebtPayment && typeof borcAlacakGelirGiderOdemesiniDogrula === 'function') {
      const ids = [
        values.debtReceivableId,
        ...Array.from(
          document.querySelectorAll('#entryDebtPaymentAdditional select'),
          el => el.value
        ),
      ];
      const plan = borcAlacakSiraliOdemePlani(entries[0], ids);
      const baglantiHatasi = plan.error;

      if (baglantiHatasi) {
        if (entryFormStatus) entryFormStatus.textContent = baglantiHatasi;
        if (!values.debtReceivableId) entryDebtPaymentTarget?.focus();
        return;
      }

      borcPaylari = plan.pays;
      entries[0] = borcAlacakGelirGiderOdemesiniHazirla(entries[0], values.debtReceivableId);

      if (ids.length > 1 || plan.extra > 0) {
        entries[0].debtAction = entries[0].type === 'income' ? 'split-collection' : 'split-payment';
      }

      entries[0].debtAppliedAmount = roundMoney(entries[0].amount - plan.extra);
    }

    const entry = entries[0];
    const followOptions = readNewTransactionFollowControl(form);
    const followError = entries
      .map(item => validateNewTransactionFollow(item, followOptions, values.isDebtPayment))
      .find(Boolean);

    if (followError) {
      entryFormStatus.textContent = followError;
      return;
    }

    if (!entry.title || !entry.amount || !entry.date) {
      return;
    }

    if (!entries.every(item => validateTransactionPayment(item, entryFormStatus))) {
      return;
    }

    let changedPaymentAccount = false;

    entries.forEach(item => {
      changedPaymentAccount = applyTransactionPaymentEffect(item, 1) || changedPaymentAccount;
    });

    transactions = [...entries, ...transactions].sort(compareTransactionsNewestFirst);
    entries.forEach(item => applyNewTransactionFollow(item, followOptions));

    if (borcPaylari.length) {
      borcPaylari.forEach((pay, index) =>
        borcAlacakGelirGiderOdemesiniUygula(
          {
            ...entry,
            amount: pay.amount,
            debtReceivableId: pay.id,
            debtPaymentId: index === 0 ? entry.debtPaymentId : crypto.randomUUID(),
          },
          { persist: false, renderLists: false }
        )
      );

      borcAlacakKayitlariniKaliciKaydet();
    }

    if (changedPaymentAccount) {
      refreshAllPaymentAccountsFromRecords({ silent: true, syncCloud: false });
      persistPaymentAccounts();
    }

    persistTransactions({ cloudUpserts: entries }).catch(error => {
      if (entryFormStatus) {
        entryFormStatus.textContent = `Firebase'e kaydedilemedi: ${error.message}`;
      }
    });

    form.reset();
    typeInput.value = 'income';
    updateCategoryOptions('income');
    paymentMethodInput.value = 'cash';
    paymentMethodInput.disabled = false;
    updatePaymentAccountSelect(paymentAccountSelect, 'cash');
    if (transferFeeInput) transferFeeInput.value = '';
    updateEntryTransferAccountSelect('');
    syncEntryTransferVisibility();
    tekliBorcAlacakOdemeAlanlariniGuncelle();
    tekliTaksitAlanlariniGuncelle();

    if (entryFormStatus) {
      entryFormStatus.textContent = '';
    }

    dateInput.value = getTurkeyTodayISO();
    render();
    closeEntryModal();
  });
}


// ----------------------------------------------------------------------------
//  mountModalForms()
//  Pencere formlar bileşenini sayfaya yerleştirir.
// ----------------------------------------------------------------------------
function mountModalForms() {
  const bankImportPanel = document.getElementById('bankImportPanel');
  const bankImportMount = document.getElementById('bankImportFormMount');

  if (bankImportPanel && bankImportMount) {
    bankImportMount.append(bankImportPanel);
    bankImportPanel.hidden = false;
  }

  if (entryFormMount && form) {
    entryFormMount.append(form);
    form.hidden = false;
  }

  if (besFormMount && besForm) {
    besFormMount.append(besForm);
    besForm.hidden = false;
  }
}


// ----------------------------------------------------------------------------
//  createEntryTransaction(values = {}, now = getTurkeyNowDateTime(), time = getTurk…)
//  Kayıt işlem nesnesini oluşturur.
// ----------------------------------------------------------------------------
function createEntryTransaction(
  values = {},
  now = getTurkeyNowDateTime(),
  time = getTurkeyNowTime()
) {

  const entryType =
    values.type === 'transfer' ? 'transfer' : values.type === 'income' ? 'income' : 'expense';
  const amount = Math.abs(roundMoney(readSignedNumber(values.amount, 0)));
  const isInstallment = entryType !== 'transfer' && Boolean(values.isInstallment);
  const installmentCount = isInstallment
    ? Math.max(1, Math.min(60, Math.trunc(Number(values.installmentCount || 1))))
    : 0;
  const installmentNumber = isInstallment
    ? Math.max(
        1,
        Math.min(installmentCount || 1, Math.trunc(Number(values.installmentNumber || 1)))
      )
    : 0;

  return {
    id: crypto.randomUUID(),
    type: entryType,
    title: String(values.title || '').trim(),
    amount,
    category:
      entryType === 'transfer'
        ? values.category || 'Transfer'
        : values.category || transactionCategories[entryType]?.[0] || 'Diğer',
    paymentMethod:
      entryType === 'transfer' ? 'transfer' : normalizePaymentMethod(values.paymentMethod),
    paymentAccountId: String(values.paymentAccountId || ''),
    transferAccountId: entryType === 'transfer' ? String(values.transferAccountId || '') : '',
    transferFee:
      entryType === 'transfer'
        ? Math.max(0, roundMoney(readSignedNumber(values.transferFee, 0)))
        : 0,
    date: String(values.date || ''),
    note: String(values.note || '').trim(),
    isInstallment,
    installmentGroupId: isInstallment ? String(values.installmentGroupId || '') : '',
    installmentNumber,
    installmentCount,
    installmentCompleted: isInstallment && Boolean(values.installmentCompleted),
    installmentCompletedAt:
      isInstallment && values.installmentCompleted
        ? String(values.installmentCompletedAt || now)
        : '',
    transactionAt: buildTransactionDateTime(values.date, time),
    createdAt: now,
    updatedAt: now,
  };
}


// ----------------------------------------------------------------------------
//  gelirGiderTarihiniAyaEkle(value, monthOffset)
//  Gelir gider tarihini aya ekler.
// ----------------------------------------------------------------------------
function gelirGiderTarihiniAyaEkle(value, monthOffset) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) {
    return '';
  }

  const [year, month, day] = String(value).split('-').map(Number);
  const monthStart  = new Date(Date.UTC(year, month - 1 + monthOffset, 1));
  const targetYear  = monthStart.getUTCFullYear();
  const targetMonth = monthStart.getUTCMonth();
  const lastDay     = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const targetDay   = Math.min(day, lastDay);

  return `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
}


// ----------------------------------------------------------------------------
//  gelirGiderTaksitSerisiniOlustur(values = {}, now = getTurkeyNowDateTime(), time = getTurk…)
//  Gelir gider taksit serisini oluşturur.
// ----------------------------------------------------------------------------
function gelirGiderTaksitSerisiniOlustur(
  values = {},
  now = getTurkeyNowDateTime(),
  time = getTurkeyNowTime()
) {
  const isInstallment = values.type !== 'transfer' && Boolean(values.isInstallment);
  const installmentCount = isInstallment
    ? Math.max(2, Math.min(60, Math.trunc(Number(values.installmentCount || 2))))
    : 1;
  const installmentGroupId = isInstallment ? crypto.randomUUID() : '';

  return Array.from({ length: installmentCount }, (_, index) =>
    createEntryTransaction(
      {
        ...values,
        date: gelirGiderTarihiniAyaEkle(values.date, index),
        isInstallment,
        installmentGroupId,
        installmentNumber: isInstallment ? index + 1 : 0,
        installmentCount: isInstallment ? installmentCount : 0,
      },
      now,
      time
    )
  );
}


// ----------------------------------------------------------------------------
//  tekliTaksitAlanlariniGuncelle()
//  Tekli taksit alanlarını günceller.
// ----------------------------------------------------------------------------
function tekliTaksitAlanlariniGuncelle() {
  const transferMi = typeInput?.value === 'transfer';
  const borcAlacakOdemesiMi = !transferMi && Boolean(entryDebtPaymentCheckbox?.checked);

  if (entryInstallmentCheckbox) {
    entryInstallmentCheckbox.disabled = transferMi || borcAlacakOdemesiMi;
    if (transferMi || borcAlacakOdemesiMi) entryInstallmentCheckbox.checked = false;
  }

  const taksitSecili =
    !transferMi && !borcAlacakOdemesiMi && Boolean(entryInstallmentCheckbox?.checked);
  entryInstallmentCheckbox
    ?.closest('.entry-choice-group')
    ?.classList.toggle('is-active', taksitSecili);
  if (entryInstallmentCountField) entryInstallmentCountField.hidden = !taksitSecili;

  if (entryInstallmentCountInput) {
    entryInstallmentCountInput.disabled = !taksitSecili;
    entryInstallmentCountInput.required = taksitSecili;

    if (taksitSecili && Number(entryInstallmentCountInput.value || 0) < 2) {
      entryInstallmentCountInput.value = '2';
    }
  }
}


// ----------------------------------------------------------------------------
//  tekliBorcAlacakSirayaEkle()
//  Tekli borç alacak siraya ekler.
// ----------------------------------------------------------------------------
function tekliBorcAlacakSirayaEkle() {

  const rows = document.getElementById('entryDebtPaymentAdditional');
  const used = new Set([
    entryDebtPaymentTarget.value,
    ...Array.from(rows.querySelectorAll('select'), el => el.value),
  ]);
  const options = [...entryDebtPaymentTarget.options].filter(
    option => option.value && !used.has(option.value)
  );
  if (!entryDebtPaymentTarget.value || !options.length) return;
  const row = document.createElement('div');
  const label = document.createElement('label');
  label.textContent = 'Sonraki borç / alacak';
  const select = document.createElement('select');
  select.required = true;
  const placeholder = new Option('Kayıt seç', '');
  select.append(placeholder, ...options.map(option => option.cloneNode(true)));
  label.append(select);
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'ghost-btn';
  remove.textContent = 'Sıradan çıkar';
  remove.addEventListener('click', () => row.remove());
  row.append(label, remove);
  rows.append(row);
  select.focus();
}


// ----------------------------------------------------------------------------
//  tekliBorcAlacakOdemeKayitlariniDoldur(seciliKayitId = '')
//  Tekli borç alacak ödeme kayıtlarını doldur işlemini yapar.
// ----------------------------------------------------------------------------
function tekliBorcAlacakOdemeKayitlariniDoldur(seciliKayitId = '') {

  if (!entryDebtPaymentTarget) return;
  const islemTuru = typeInput?.value || 'income';
  const alacakMi = islemTuru === 'income';
  const uygunKayitlar = (typeof borcAlacakKayitlari !== 'undefined' ? borcAlacakKayitlari : [])
    .filter(item => item.status === 'open' && Number(item.amount || 0) > 0)
    .filter(item => (alacakMi ? item.kind === 'receivable' : item.kind === 'debt'))
    .sort((left, right) => {
      const leftDate = left.dueDate || left.startDate || '9999-12-31';
      const rightDate = right.dueDate || right.startDate || '9999-12-31';
      return (
        leftDate.localeCompare(rightDate) ||
        String(left.person || '').localeCompare(String(right.person || ''), 'tr')
      );
    });

  entryDebtPaymentTarget.innerHTML = '';
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = uygunKayitlar.length
    ? alacakMi
      ? 'Tahsil edilecek alacağı seç'
      : 'Ödenecek borç veya taksiti seç'
    : alacakMi
      ? 'Kalan alacak kaydı bulunmuyor'
      : 'Kalan borç veya taksit kaydı bulunmuyor';
  entryDebtPaymentTarget.append(placeholder);

  uygunKayitlar.forEach(item => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = `${item.person} · ${borcAlacakTarihiniYaz(item.dueDate || item.startDate)} · Kalan ${currency.format(item.amount)}`;
    entryDebtPaymentTarget.append(option);
  });

  entryDebtPaymentTarget.value = uygunKayitlar.some(item => item.id === String(seciliKayitId || ''))
    ? String(seciliKayitId)
    : '';

  document.getElementById('entryDebtPaymentAdd').hidden = uygunKayitlar.length < 2;
}


// ----------------------------------------------------------------------------
//  tekliBorcAlacakOdemeSecimNotunuGuncelle()
//  Tekli borç alacak ödeme seçim notunu günceller.
// ----------------------------------------------------------------------------
function tekliBorcAlacakOdemeSecimNotunuGuncelle() {
  if (!entryDebtPaymentHint) return;

  const kayit =
    typeof borcAlacakKayitlari !== 'undefined'
      ? borcAlacakKayitlari.find(item => item.id === String(entryDebtPaymentTarget?.value || ''))
      : null;

  if (kayit) {
    entryDebtPaymentHint.textContent = `Önce ${kayit.person} (${currency.format(kayit.amount)}), sonra eklediğin kayıtlar. Fazla tutar yalnızca hesap hareketinde kalır.`;
    return;
  }

  entryDebtPaymentHint.textContent =
    typeInput?.value === 'income'
      ? 'Yalnızca kalan alacak kayıtları gösterilir.'
      : 'Yalnızca kalan borç ve taksit kayıtları gösterilir.';
}


// ----------------------------------------------------------------------------
//  tekliBorcAlacakOdemeAlanlariniGuncelle()
//  Tekli borç alacak ödeme alanlarını günceller.
// ----------------------------------------------------------------------------
function tekliBorcAlacakOdemeAlanlariniGuncelle() {
  const transferMi = typeInput?.value === 'transfer';

  if (entryDebtPaymentCheckbox) {
    entryDebtPaymentCheckbox.disabled = transferMi;
    if (transferMi) entryDebtPaymentCheckbox.checked = false;
  }

  const secili = !transferMi && Boolean(entryDebtPaymentCheckbox?.checked);
  const siraliKayitlar = document.getElementById('entryDebtPaymentAdditional');

  if (siraliKayitlar && (!secili || siraliKayitlar.dataset.type !== typeInput?.value)) {
    siraliKayitlar.replaceChildren();
    siraliKayitlar.dataset.type = typeInput?.value || '';
  }

  entryDebtPaymentCheckbox?.closest('.entry-choice-group')?.classList.toggle('is-active', secili);
  const oncekiKayitId = entryDebtPaymentTarget?.value || '';
  if (entryDebtPaymentOptions) entryDebtPaymentOptions.hidden = !secili;

  if (entryDebtPaymentTarget) {
    entryDebtPaymentTarget.disabled = !secili;
    entryDebtPaymentTarget.required = secili;
  }

  if (entryDebtPaymentTargetLabel) {
    entryDebtPaymentTargetLabel.textContent =
      typeInput?.value === 'income' ? 'Tahsil edilecek alacak' : 'Ödenecek borç / taksit';
  }

  tekliBorcAlacakOdemeKayitlariniDoldur(oncekiKayitId);
  tekliBorcAlacakOdemeSecimNotunuGuncelle();
}


// ----------------------------------------------------------------------------
//  setupBulkEntryForm()
//  Toplu kayıt form kurulumunu yapar.
// ----------------------------------------------------------------------------
function setupBulkEntryForm() {
  if (!bulkEntryForm || !bulkEntryRows || bulkEntryForm.dataset.bulkEntryReady === 'true') {
    return;
  }

  bulkEntryForm.dataset.bulkEntryReady = 'true';

  for (let index = 0; index < BULK_ENTRY_INITIAL_ROWS; index += 1) {
    addBulkEntryRow({ silent: true });
  }

  bulkEntryAddRowButton?.addEventListener('click', () => addBulkEntryRow());
  bulkEntryClearButton?.addEventListener('click', () => resetBulkEntryRows());
  bulkEntryForm.addEventListener('submit', addBulkTransactions);
}


// ----------------------------------------------------------------------------
//  openBulkEntryModal()
//  Toplu kayıt pencere bölümünü açar.
// ----------------------------------------------------------------------------
function openBulkEntryModal() {
  if (!bulkEntryModal) {
    return;
  }

  resetBulkEntryRows();

  if (bulkEntryStatus) {
    bulkEntryStatus.textContent = '';
  }

  bulkEntryModal.hidden = false;
  setTimeout(() => getBulkEntryFields(getBulkEntryRows()[0]).title?.focus(), 0);
}


// ----------------------------------------------------------------------------
//  closeBulkEntryModal()
//  Toplu kayıt pencere bölümünü kapatır.
// ----------------------------------------------------------------------------
function closeBulkEntryModal() {
  if (bulkEntryModal) {
    bulkEntryModal.hidden = true;
  }

  resetBulkEntryRows();
}


// ----------------------------------------------------------------------------
//  getBulkEntryRows()
//  Toplu kayıt satırlar değerini döndürür.
// ----------------------------------------------------------------------------
function getBulkEntryRows() {
  return Array.from(bulkEntryRows?.querySelectorAll('[data-bulk-entry-row]') || []);
}


// ----------------------------------------------------------------------------
//  getBulkEntryFields(row)
//  Toplu kayıt alanlar değerini döndürür.
// ----------------------------------------------------------------------------
function getBulkEntryFields(row) {

  return {
    type: row?.querySelector('[data-bulk-field="type"]'),
    title: row?.querySelector('[data-bulk-field="title"]'),
    amount: row?.querySelector('[data-bulk-field="amount"]'),
    category: row?.querySelector('[data-bulk-field="category"]'),
    paymentMethod: row?.querySelector('[data-bulk-field="paymentMethod"]'),
    paymentAccount: row?.querySelector('[data-bulk-field="paymentAccount"]'),
    paymentAccountLabel: row?.querySelector('[data-bulk-payment-account-label]'),
    transferAccount: row?.querySelector('[data-bulk-field="transferAccount"]'),
    transferFee: row?.querySelector('[data-bulk-field="transferFee"]'),
    transferFields: Array.from(row?.querySelectorAll('[data-bulk-transfer-field]') || []),
    date: row?.querySelector('[data-bulk-field="date"]'),
    note: row?.querySelector('[data-bulk-field="note"]'),
    installment: row?.querySelector('[data-bulk-field="isInstallment"]'),
    installmentCount: row?.querySelector('[data-bulk-field="installmentCount"]'),
    installmentCountField: row?.querySelector('[data-bulk-installment-count-field]'),
    installmentGroup: row?.querySelector('[data-bulk-installment-group]'),
    debtPayment: row?.querySelector('[data-bulk-field="isDebtPayment"]'),
    debtPaymentTarget: row?.querySelector('[data-bulk-field="debtReceivableId"]'),
    debtPaymentOptions: row?.querySelector('[data-bulk-debt-payment-options]'),
    debtPaymentGroup: row?.querySelector('[data-bulk-debt-payment-group]'),
    debtPaymentTargetLabel: row?.querySelector('[data-bulk-debt-payment-label]'),
    debtPaymentHint: row?.querySelector('[data-bulk-debt-payment-hint]'),
    error: row?.querySelector('[data-bulk-row-error]'),
  };
}


// ----------------------------------------------------------------------------
//  createBulkEntryRow()
//  Toplu kayıt satır nesnesini oluşturur.
// ----------------------------------------------------------------------------
function createBulkEntryRow() {

  const row = document.createElement('div');
  row.className = 'bulk-entry-row';
  row.dataset.bulkEntryRow = 'true';
  row.innerHTML = `
    <div class="bulk-entry-row-topbar">
      <span class="bulk-entry-row-number" data-bulk-row-number>1</span>
      <button class="bulk-entry-remove-icon" data-bulk-action="remove" type="button" aria-label="Satırı kaldır">−</button>
    </div>
    <div class="bulk-entry-main-row">
      <label class="bulk-entry-title-field">
        Başlık
        <input data-bulk-field="title" type="text" maxlength="40" placeholder="Maaş, market..." />
      </label>
      <label>
        Tutar
        <input data-bulk-field="amount" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0" />
      </label>
      <label>
        Tip
        <select data-bulk-field="type">
          <option value="income">Gelir</option>
          <option value="expense">Gider</option>
          <option value="transfer">Hesaplar arası transfer</option>
        </select>
      </label>
    </div>
    <div class="bulk-entry-account-row">
      <label>
        Kategori
        <select data-bulk-field="category"></select>
      </label>
      <label>
        Ödeme
        <select data-bulk-field="paymentMethod">
          <option value="cash">Nakit</option>
          <option value="credit_card">Kredi Kartı</option>
          <option value="bank_account">Banka Hesabı / Kartı</option>
          <option value="transfer">Havale / EFT</option>
          <option value="other">Diğer</option>
        </select>
      </label>
      <label>
        <span data-bulk-payment-account-label>Kart / hesap</span>
        <select data-bulk-field="paymentAccount"></select>
      </label>
      <label>
        Tarih
        <input data-bulk-field="date" type="date" />
      </label>
      <label class="bulk-entry-transfer-field" data-bulk-transfer-field hidden>
        Hedef kart / hesap
        <select data-bulk-field="transferAccount"></select>
      </label>
      <label class="bulk-entry-transfer-field" data-bulk-transfer-field hidden>
        Transfer ücreti
        <input data-bulk-field="transferFee" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0" />
      </label>
    </div>
    <div class="bulk-entry-choice-row">
      <div class="bulk-entry-choice-group bulk-entry-installment-group" data-bulk-installment-group>
        <label class="bulk-entry-installment-toggle">
          <input data-bulk-field="isInstallment" type="checkbox" />
          <span>Taksit mi?</span>
        </label>
        <label data-bulk-installment-count-field hidden>
          Toplam taksit sayısı
          <input data-bulk-field="installmentCount" type="number" min="2" max="60" step="1" inputmode="numeric" value="2" />
        </label>
      </div>
      <div class="bulk-entry-choice-group bulk-entry-debt-payment-group" data-bulk-debt-payment-group>
        <label class="bulk-entry-debt-payment-toggle">
          <input data-bulk-field="isDebtPayment" type="checkbox" />
          <span>Borç ödemesi / alacak tahsilatı mı?</span>
        </label>
        <div class="bulk-entry-debt-payment-options" data-bulk-debt-payment-options hidden>
          <label>
            <span data-bulk-debt-payment-label>Bağlı kayıt</span>
            <select data-bulk-field="debtReceivableId"></select>
          </label>
          <p data-bulk-debt-payment-hint></p>
        </div>
      </div>
    </div>
    <label class="bulk-entry-note-field">
      Not
      <input data-bulk-field="note" type="text" maxlength="100" placeholder="Kısa not" />
    </label>
    <p class="bulk-entry-row-error" data-bulk-row-error></p>
  `;

  row.insertBefore(
    createNewTransactionFollowControl(),
    row.querySelector('.bulk-entry-note-field')
  );
  arrangeEntryOptionalFields(row, true);
  bindBulkEntryRow(row);
  resetBulkEntryRow(row);

  return row;
}


// ----------------------------------------------------------------------------
//  bindBulkEntryRow(row)
//  Toplu kayıt satır için olay dinleyicilerini bağlar.
// ----------------------------------------------------------------------------
function bindBulkEntryRow(row) {

  const fields = getBulkEntryFields(row);

  fields.type?.addEventListener('change', () => {
    updateBulkEntryCategoryOptions(row, { reset: true });
    syncBulkEntryTransferFields(row);
    cokluBorcAlacakOdemeAlanlariniGuncelle(row);
    cokluTaksitAlanlariniGuncelle(row);
  });

  fields.installment?.addEventListener('change', () => cokluTaksitAlanlariniGuncelle(row));

  fields.debtPayment?.addEventListener('change', () => {
    cokluBorcAlacakOdemeAlanlariniGuncelle(row);
    cokluTaksitAlanlariniGuncelle(row);
  });

  fields.debtPaymentTarget?.addEventListener('change', () =>
    cokluBorcAlacakOdemeSecimNotunuGuncelle(row)
  );

  fields.paymentMethod?.addEventListener('change', () => updateBulkEntryPaymentAccountOptions(row));

  fields.paymentAccount?.addEventListener('change', () =>
    updateBulkEntryPaymentAccountOptions(row)
  );

  fields.transferAccount?.addEventListener('change', () =>
    updateBulkEntryPaymentAccountOptions(row)
  );

  row
    .querySelector('[data-bulk-action="remove"]')
    ?.addEventListener('click', () => removeBulkEntryRow(row));
}


// ----------------------------------------------------------------------------
//  addBulkEntryRow(options = {})
//  Toplu kayıt satır ekler.
// ----------------------------------------------------------------------------
function addBulkEntryRow(options = {}) {
  if (!bulkEntryRows) {
    return null;
  }

  const row = createBulkEntryRow();
  bulkEntryRows.append(row);
  updateBulkEntryRowNumbers();

  if (!options.silent) {
    getBulkEntryFields(row).title?.focus();
  }

  return row;
}


// ----------------------------------------------------------------------------
//  removeBulkEntryRow(row)
//  Toplu kayıt satır öğesini kaldırır.
// ----------------------------------------------------------------------------
function removeBulkEntryRow(row) {
  const rows = getBulkEntryRows();

  if (rows.length <= 1) {
    resetBulkEntryRow(row);
  } else {
    row.remove();
  }

  updateBulkEntryRowNumbers();

  if (bulkEntryStatus) {
    bulkEntryStatus.textContent = '';
  }
}


// ----------------------------------------------------------------------------
//  resetBulkEntryRows(options = {})
//  Toplu kayıt satırlar durumunu sıfırlar.
// ----------------------------------------------------------------------------
function resetBulkEntryRows(options = {}) {
  if (!bulkEntryRows) {
    return;
  }

  bulkEntryRows.innerHTML = '';

  for (let index = 0; index < BULK_ENTRY_INITIAL_ROWS; index += 1) {
    addBulkEntryRow({ silent: true });
  }

  if (!options.keepStatus && bulkEntryStatus) {
    bulkEntryStatus.textContent = '';
  }
}


// ----------------------------------------------------------------------------
//  resetBulkEntryRow(row)
//  Toplu kayıt satır durumunu sıfırlar.
// ----------------------------------------------------------------------------
function resetBulkEntryRow(row) {
  resetNewTransactionFollowControl(row);
  resetEntryNoteOption(row);
  const fields = getBulkEntryFields(row);
  if (fields.title) fields.title.value = '';
  if (fields.amount) fields.amount.value = '';
  if (fields.note) fields.note.value = '';
  if (fields.transferFee) fields.transferFee.value = '';
  if (fields.transferAccount) fields.transferAccount.value = '';
  if (fields.type) fields.type.value = 'income';
  if (fields.paymentMethod) fields.paymentMethod.value = 'cash';
  if (fields.date) fields.date.value = getTurkeyTodayISO();
  if (fields.installment) fields.installment.checked = false;
  if (fields.installmentCount) fields.installmentCount.value = '2';
  if (fields.debtPayment) fields.debtPayment.checked = false;
  if (fields.debtPaymentTarget) fields.debtPaymentTarget.value = '';
  setBulkEntryRowError(row, '');
  updateBulkEntryCategoryOptions(row);
  syncBulkEntryTransferFields(row);
  cokluBorcAlacakOdemeAlanlariniGuncelle(row);
  cokluTaksitAlanlariniGuncelle(row);
}


// ----------------------------------------------------------------------------
//  updateBulkEntryRowNumbers()
//  Toplu kayıt satır sayılar bilgisini günceller.
// ----------------------------------------------------------------------------
function updateBulkEntryRowNumbers() {
  getBulkEntryRows().forEach((row, index) => {
    const number = row.querySelector('[data-bulk-row-number]');

    if (number) {
      number.textContent = String(index + 1);
    }
  });
}


// ----------------------------------------------------------------------------
//  refreshBulkEntryRows()
//  Toplu kayıt satırlar görünümünü yeniler.
// ----------------------------------------------------------------------------
function refreshBulkEntryRows() {
  getBulkEntryRows().forEach(row => {
    updateBulkEntryCategoryOptions(row);
    syncBulkEntryTransferFields(row);
    cokluBorcAlacakOdemeAlanlariniGuncelle(row);
    cokluTaksitAlanlariniGuncelle(row);
  });

  updateBulkEntryRowNumbers();
}


// ----------------------------------------------------------------------------
//  updateBulkEntryCategoryOptions(row, options = {})
//  Toplu kayıt kategori seçenekler bilgisini günceller.
// ----------------------------------------------------------------------------
function updateBulkEntryCategoryOptions(row, options = {}) {
  const fields = getBulkEntryFields(row);

  if (!fields.category) {
    return;
  }

  updateCategorySelect(
    fields.category,
    fields.type?.value || 'expense',
    options.reset ? '' : fields.category.value
  );
}


// ----------------------------------------------------------------------------
//  updateBulkEntryPaymentAccountOptions(row)
//  Toplu kayıt ödeme hesap seçenekler bilgisini günceller.
// ----------------------------------------------------------------------------
function updateBulkEntryPaymentAccountOptions(row) {
  const fields = getBulkEntryFields(row);

  if (!fields.paymentAccount) {
    return;
  }

  if (fields.type?.value === 'transfer') {
    updateAnyPaymentAccountSelect(fields.paymentAccount, fields.paymentAccount.value, {
      excludeId: fields.transferAccount?.value || '',
      placeholder: 'Kaynak kart / hesap seç',
    });
    updateAnyPaymentAccountSelect(fields.transferAccount, fields.transferAccount?.value || '', {
      excludeId: fields.paymentAccount.value,
      placeholder: 'Hedef kart / hesap seç',
    });
    return;
  }

  updatePaymentAccountSelect(
    fields.paymentAccount,
    fields.paymentMethod?.value || 'cash',
    fields.paymentAccount.value
  );
}


// ----------------------------------------------------------------------------
//  syncBulkEntryTransferFields(row)
//  Toplu kayıt transfer alanlar verisini eşitler.
// ----------------------------------------------------------------------------
function syncBulkEntryTransferFields(row) {

  const fields = getBulkEntryFields(row);
  const isTransfer = fields.type?.value === 'transfer';

  fields.transferFields.forEach(field => {
    field.hidden = !isTransfer;
  });

  if (fields.paymentAccountLabel) {
    fields.paymentAccountLabel.textContent = isTransfer ? 'Kaynak kart / hesap' : 'Kart / hesap';
  }

  if (fields.paymentMethod) {
    fields.paymentMethod.disabled = isTransfer;
    fields.paymentMethod.value = isTransfer
      ? 'transfer'
      : fields.paymentMethod.value === 'transfer'
        ? 'cash'
        : normalizePaymentMethod(fields.paymentMethod.value || 'cash');
  }

  if (!isTransfer) {
    if (fields.transferAccount) fields.transferAccount.value = '';
    if (fields.transferFee) fields.transferFee.value = '';
  }

  updateBulkEntryPaymentAccountOptions(row);
}


// ----------------------------------------------------------------------------
//  cokluTaksitAlanlariniGuncelle(row)
//  Çoklu taksit alanlarını günceller.
// ----------------------------------------------------------------------------
function cokluTaksitAlanlariniGuncelle(row) {
  const fields              = getBulkEntryFields(row);
  const transferMi          = fields.type?.value === 'transfer';
  const borcAlacakOdemesiMi = !transferMi && Boolean(fields.debtPayment?.checked);

  if (fields.installment) {
    fields.installment.disabled = transferMi || borcAlacakOdemesiMi;
    if (transferMi || borcAlacakOdemesiMi) fields.installment.checked = false;
  }

  const taksitSecili = !transferMi && !borcAlacakOdemesiMi && Boolean(fields.installment?.checked);
  fields.installmentGroup?.classList.toggle('is-active', taksitSecili);
  if (fields.installmentCountField) fields.installmentCountField.hidden = !taksitSecili;

  if (fields.installmentCount) {
    fields.installmentCount.disabled = !taksitSecili;
    fields.installmentCount.required = taksitSecili;

    if (taksitSecili && Number(fields.installmentCount.value || 0) < 2) {
      fields.installmentCount.value = '2';
    }
  }
}


// ----------------------------------------------------------------------------
//  cokluBorcAlacakOdemeKayitlariniDoldur(row, seciliKayitId = '')
//  Çoklu borç alacak ödeme kayıtlarını doldur işlemini yapar.
// ----------------------------------------------------------------------------
function cokluBorcAlacakOdemeKayitlariniDoldur(row, seciliKayitId = '') {

  const fields = getBulkEntryFields(row);
  if (!fields.debtPaymentTarget) return;
  const alacakMi = fields.type?.value === 'income';
  const uygunKayitlar = (typeof borcAlacakKayitlari !== 'undefined' ? borcAlacakKayitlari : [])
    .filter(item => item.status === 'open' && Number(item.amount || 0) > 0)
    .filter(item => (alacakMi ? item.kind === 'receivable' : item.kind === 'debt'))
    .sort((left, right) => {
      const leftDate = left.dueDate || left.startDate || '9999-12-31';
      const rightDate = right.dueDate || right.startDate || '9999-12-31';
      return (
        leftDate.localeCompare(rightDate) ||
        String(left.person || '').localeCompare(String(right.person || ''), 'tr')
      );
    });

  fields.debtPaymentTarget.innerHTML = '';
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = uygunKayitlar.length
    ? alacakMi
      ? 'Tahsil edilecek alacağı seç'
      : 'Ödenecek borç veya taksiti seç'
    : alacakMi
      ? 'Kalan alacak kaydı bulunmuyor'
      : 'Kalan borç veya taksit kaydı bulunmuyor';
  fields.debtPaymentTarget.append(placeholder);

  uygunKayitlar.forEach(item => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = `${item.person} · ${borcAlacakListeTuruEtiketi(item.listType)} · Kalan ${currency.format(item.amount)}`;
    fields.debtPaymentTarget.append(option);
  });

  fields.debtPaymentTarget.value = uygunKayitlar.some(
    item => item.id === String(seciliKayitId || '')
  )
    ? String(seciliKayitId)
    : '';
}


// ----------------------------------------------------------------------------
//  cokluBorcAlacakOdemeSecimNotunuGuncelle(row)
//  Çoklu borç alacak ödeme seçim notunu günceller.
// ----------------------------------------------------------------------------
function cokluBorcAlacakOdemeSecimNotunuGuncelle(row) {
  const fields = getBulkEntryFields(row);
  if (!fields.debtPaymentHint) return;

  const kayit =
    typeof borcAlacakKayitlari !== 'undefined'
      ? borcAlacakKayitlari.find(item => item.id === String(fields.debtPaymentTarget?.value || ''))
      : null;

  if (kayit) {
    fields.debtPaymentHint.textContent = `${kayit.person} kaydında kalan ${currency.format(kayit.amount)} tutardan düşülecek.`;
    return;
  }

  fields.debtPaymentHint.textContent =
    fields.type?.value === 'income'
      ? 'Yalnızca kalan alacak kayıtları gösterilir.'
      : 'Yalnızca kalan borç ve taksit kayıtları gösterilir.';
}


// ----------------------------------------------------------------------------
//  cokluBorcAlacakOdemeAlanlariniGuncelle(row)
//  Çoklu borç alacak ödeme alanlarını günceller.
// ----------------------------------------------------------------------------
function cokluBorcAlacakOdemeAlanlariniGuncelle(row) {
  const fields = getBulkEntryFields(row);
  const transferMi = fields.type?.value === 'transfer';

  if (fields.debtPayment) {
    fields.debtPayment.disabled = transferMi;
    if (transferMi) fields.debtPayment.checked = false;
  }

  const secili = !transferMi && Boolean(fields.debtPayment?.checked);
  fields.debtPaymentGroup?.classList.toggle('is-active', secili);
  const oncekiKayitId = fields.debtPaymentTarget?.value || '';
  if (fields.debtPaymentOptions) fields.debtPaymentOptions.hidden = !secili;

  if (fields.debtPaymentTarget) {
    fields.debtPaymentTarget.disabled = !secili;
    fields.debtPaymentTarget.required = secili;
  }

  if (fields.debtPaymentTargetLabel) {
    fields.debtPaymentTargetLabel.textContent =
      fields.type?.value === 'income' ? 'Tahsil edilecek alacak' : 'Ödenecek borç / taksit';
  }

  cokluBorcAlacakOdemeKayitlariniDoldur(row, oncekiKayitId);
  cokluBorcAlacakOdemeSecimNotunuGuncelle(row);
}


// ----------------------------------------------------------------------------
//  setBulkEntryRowError(row, message = '')
//  Toplu kayıt satır hata değerini ayarlar.
// ----------------------------------------------------------------------------
function setBulkEntryRowError(row, message = '') {
  const error = getBulkEntryFields(row).error;

  if (error) {
    error.textContent = message;
  }
}


// ----------------------------------------------------------------------------
//  isBulkEntryRowEmpty(row)
//  Toplu kayıt satır boş olup olmadığını denetler (doğru/yanlış döndürür).
// ----------------------------------------------------------------------------
function isBulkEntryRowEmpty(row) {
  const fields = getBulkEntryFields(row);

  if (fields.installment?.checked || fields.debtPayment?.checked) {
    return false;
  }

  return ![
    fields.title?.value,
    fields.amount?.value,
    fields.note?.value,
    fields.paymentAccount?.value,
    fields.transferAccount?.value,
    fields.transferFee?.value,
  ].some(value => String(value || '').trim());
}


// ----------------------------------------------------------------------------
//  readBulkEntryTransaction(row, index, now, ayrilanTutarlar = new Map())
//  Toplu kayıt işlem verisini okur.
// ----------------------------------------------------------------------------
function readBulkEntryTransaction(row, index, now, ayrilanTutarlar = new Map()) {

  const fields = getBulkEntryFields(row);
  setBulkEntryRowError(row, '');

  if (isBulkEntryRowEmpty(row)) {
    return { status: 'empty' };
  }

  const values = {
    type: fields.type?.value || 'expense',
    title: fields.title?.value || '',
    amount: fields.amount?.value || '',
    category: fields.category?.value || '',
    paymentMethod: fields.paymentMethod?.value || 'cash',
    paymentAccountId: fields.paymentAccount?.value || '',
    transferAccountId: fields.transferAccount?.value || '',
    transferFee: fields.transferFee?.value || '',
    date: fields.date?.value || '',
    note: fields.note?.disabled ? '' : fields.note?.value || '',
    isInstallment: Boolean(fields.installment?.checked),
    installmentCount: fields.installmentCount?.value || '',
    isDebtPayment: Boolean(fields.debtPayment?.checked),
    debtReceivableId: fields.debtPaymentTarget?.value || '',
  };
  const taksitSayisi = Number(values.installmentCount);

  if (
    values.isInstallment &&
    (!Number.isInteger(taksitSayisi) || taksitSayisi < 2 || taksitSayisi > 60)
  ) {
    setBulkEntryRowError(row, `${index + 1}. satırda taksit sayısı 2 ile 60 arasında olmalı.`);
    return { status: 'invalid' };
  }

  const entries = gelirGiderTaksitSerisiniOlustur(values, now, getTurkeyNowTime());
  const entry = entries[0];

  if (!entry.title || !entry.amount || !entry.date) {
    setBulkEntryRowError(row, `${index + 1}. satırda başlık, tutar ve tarih zorunlu.`);
    return { status: 'invalid' };
  }

  if (!entries.every(item => validateTransactionPayment(item, fields.error))) {
    return { status: 'invalid' };
  }

  if (values.isDebtPayment) {
    if (
      typeof borcAlacakGelirGiderOdemesiniDogrula !== 'function' ||
      typeof borcAlacakGelirGiderOdemesiniHazirla !== 'function'
    ) {
      setBulkEntryRowError(row, `${index + 1}. satırda borç/alacak bağlantısı hazırlanamadı.`);
      return { status: 'invalid' };
    }

    const ayrilanTutar = Number(ayrilanTutarlar.get(values.debtReceivableId) || 0);
    const baglantiHatasi = borcAlacakGelirGiderOdemesiniDogrula(entry, values.debtReceivableId, {
      reservedAmount: ayrilanTutar,
    });

    if (baglantiHatasi) {
      setBulkEntryRowError(row, `${index + 1}. satır: ${baglantiHatasi}`);
      return { status: 'invalid' };
    }

    entries[0] = borcAlacakGelirGiderOdemesiniHazirla(entry, values.debtReceivableId);
    ayrilanTutarlar.set(
      values.debtReceivableId,
      roundMoney(ayrilanTutar + Number(entries[0].amount || 0))
    );
  }

  const followOptions = readNewTransactionFollowControl(row);
  const followError = entries
    .map(item => validateNewTransactionFollow(item, followOptions, values.isDebtPayment))
    .find(Boolean);

  if (followError) {
    setBulkEntryRowError(row, `${index + 1}. satır: ${followError}`);
    return { status: 'invalid' };
  }

  return { status: 'ready', entries, followOptions };
}


// ----------------------------------------------------------------------------
//  addBulkTransactions(event)
//  Toplu işlemler ekler.
// ----------------------------------------------------------------------------
function addBulkTransactions(event) {

  event.preventDefault();

  const rows = getBulkEntryRows();
  const now = getTurkeyNowDateTime();
  const readyEntries = [];
  const followSelections = new Map();
  const ayrilanBorcAlacakTutarlari = new Map();

  for (let index = 0; index < rows.length; index += 1) {
    const result = readBulkEntryTransaction(rows[index], index, now, ayrilanBorcAlacakTutarlari);

    if (result.status === 'invalid') {
      if (bulkEntryStatus) {
        bulkEntryStatus.textContent = `${index + 1}. satırı kontrol et.`;
      }

      rows[index].querySelector('input, select')?.focus();
      return;
    }

    if (result.status === 'ready') {
      readyEntries.push(...result.entries);
      result.entries.forEach(item => followSelections.set(item.id, result.followOptions));
    }
  }

  if (!readyEntries.length) {
    if (bulkEntryStatus) {
      bulkEntryStatus.textContent = 'Kaydedilecek dolu satır yok.';
    }

    return;
  }

  if (bulkEntrySubmitButton) {
    bulkEntrySubmitButton.disabled = true;
  }

  let changedPaymentAccount = false;

  readyEntries.forEach(entry => {
    changedPaymentAccount = applyTransactionPaymentEffect(entry, 1) || changedPaymentAccount;
  });

  transactions = [...readyEntries, ...transactions].sort(compareTransactionsNewestFirst);
  readyEntries.forEach(entry => applyNewTransactionFollow(entry, followSelections.get(entry.id)));
  currentHistoryPage = 1;

  let borcAlacakOdemesiUygulandi = false;

  readyEntries.forEach(entry => {
    if (entry.debtPaymentId && typeof borcAlacakGelirGiderOdemesiniUygula === 'function') {
      borcAlacakOdemesiUygulandi =
        borcAlacakGelirGiderOdemesiniUygula(entry, {
          persist: false,
          renderLists: false,
        }) || borcAlacakOdemesiUygulandi;
    }
  });

  if (borcAlacakOdemesiUygulandi) {
    borcAlacakKayitlariniKaliciKaydet();
    borcAlacaklariEkranaBas();
  }

  if (changedPaymentAccount) {
    refreshAllPaymentAccountsFromRecords({ silent: true, syncCloud: false });
    persistPaymentAccounts();
  }

  persistTransactions({ cloudUpserts: readyEntries }).catch(error => {
    if (bulkEntryStatus) {
      bulkEntryStatus.textContent = `Kayıtlar eklendi, Firebase'e yazılamadı: ${error.message}`;
    }
  });

  render();
  resetBulkEntryRows({ keepStatus: true });

  if (bulkEntryStatus) {
    bulkEntryStatus.textContent = `${readyEntries.length} kayıt eklendi.`;
  }

  if (bulkEntrySubmitButton) {
    bulkEntrySubmitButton.disabled = false;
  }
}


// ----------------------------------------------------------------------------
//  standardizeModalLayouts()
//  Standartlaştırma pencere yerleşimler işlemini yapar.
// ----------------------------------------------------------------------------
function standardizeModalLayouts() {

  document.querySelectorAll('.modal-backdrop > .modal-card').forEach(card => {
    if (!card || card.dataset.modalLayoutStandardized === 'true') {
      return;
    }

    const footer =
      card.querySelector(':scope > .auth-actions, :scope > .modal-actions') ||
      card.querySelector(':scope > form > .auth-actions, :scope > form > .modal-actions') ||
      card.querySelector(
        ':scope > .profile-form > .auth-actions, :scope > .profile-form > .modal-actions'
      );

    if (!footer) {
      return;
    }

    const sourceForm = footer.closest('form');

    if (sourceForm?.id) {
      footer.querySelectorAll('button').forEach(button => {
        const buttonType = (button.getAttribute('type') || 'submit').toLowerCase();

        if (buttonType === 'submit' && !button.hasAttribute('form')) {
          button.setAttribute('form', sourceForm.id);
        }
      });
    }

    footer.classList.add('modal-footer-actions');

    if (footer.parentElement !== card) {
      card.appendChild(footer);
    }

    if (!card.querySelector(':scope > .modal-body-scroll')) {
      const body = document.createElement('div');
      body.className = 'modal-body-scroll';

      Array.from(card.children).forEach(child => {
        if (child === footer || child === body) {
          return;
        }

        if (child.classList.contains('panel-heading')) {
          child.classList.add('modal-fixed-heading');
          return;
        }

        body.appendChild(child);
      });

      card.insertBefore(body, footer);
    }

    card.classList.add('modal-layout-standard');
    card.dataset.modalLayoutStandardized = 'true';
  });
}


// ----------------------------------------------------------------------------
//  standardizeModalHeaderActions()
//  Standartlaştırma pencere üst bilgi eylemler işlemini yapar.
// ----------------------------------------------------------------------------
function standardizeModalHeaderActions() {

  const modalConfigs = [
    {
      modal: 'genericConfirmModal',
      title: 'genericConfirmTitle',
      cancel: '#genericConfirmCancelButton',
      action: '#genericConfirmButton',
    },
    {
      modal: 'deleteAccountModal',
      title: 'deleteAccountTitle',
      cancel: '#closeDeleteAccountButton',
      action: "button[type='submit'][form='deleteAccountForm']",
    },
    {
      modal: 'confirmDeleteAccountModal',
      title: 'confirmDeleteAccountTitle',
      cancel: '#cancelConfirmDeleteButton',
      action: '#confirmDeleteAccountButton',
    },
    {
      modal: 'recentTransactionsModal',
      title: 'recentTransactionsModalTitle',
      cancel: '#closeRecentTransactionsButton',
    },
    {
      modal: 'categoryAddModal',
      title: 'categoryAddModalTitle',
      cancel: '#closeCategoryAddModalButton',
      action: '#categoryAddSubmitButton',
      actionText: 'Kaydet',
    },
    {
      modal: 'categoryManageModal',
      title: 'categoryManageModalTitle',
      cancel: '#closeCategoryManageModalButton',
      action: '#saveCategoryManageButton',
      actionText: 'Kaydet',
    },
    {
      modal: 'besModal',
      title: 'besModalTitle',
      cancel: '#closeBesModalButton',
      action: '#besSubmitButton',
      actionText: 'Kaydet',
    },
    {
      modal: 'debtModal',
      title: 'debtModalTitle',
      cancel: '#closeDebtModalButton',
      action: '#debtSubmitButton',
      secondaryAction: '#debtEditPaymentButton',
      actionText: 'Kaydet',
    },
    {
      modal: 'debtPaymentModal',
      title: 'debtPaymentModalTitle',
      cancel: '#closeDebtPaymentModalButton',
      action: '#debtPaymentSubmitButton',
      actionText: 'Kaydet',
    },
    {
      modal: 'transactionEditModal',
      title: 'transactionEditTitle',
      cancel: '#closeTransactionEditButton',
      action:
        window.innerWidth <= 980
          ? "button[type='submit']"
          : "#transactionEditForm button[type='submit']",
      actionText: 'Kaydet',
    },
    {
      modal: 'paymentAccountModal',
      title: 'paymentAccountModalTitle',
      cancel: '#closePaymentAccountModalButton',
      action: '#paymentAccountSubmitButton',
      actionText: 'Kaydet',
    },
    {
      modal: 'confirmPaymentAccountDeleteModal',
      title: 'confirmPaymentAccountDeleteTitle',
      cancel: '#cancelDeletePaymentAccountButton',
      action: '#confirmDeletePaymentAccountButton',
    },
    {
      modal: 'paymentAccountRecordsModal',
      title: 'paymentAccountRecordsTitle',
      cancel: '#closePaymentAccountRecordsButton',
      action: '#desktopRefreshAccountRecordsButton',
    },
    {
      modal: 'paymentAccountPayModal',
      title: 'paymentAccountPayTitle',
      cancel: '#closePaymentAccountPayButton',
      action: "#paymentAccountPayForm button[type='submit']",
      actionText: 'Öde',
    },
  ];

  modalConfigs.forEach(config => {
    const modal = document.getElementById(config.modal);
    if (!modal || modal.dataset.headerActionsStandardized === 'true') return;

    const card         = modal.querySelector(':scope > .modal-card');
    const title        = document.getElementById(config.title);
    const cancelButton = modal.querySelector(config.cancel);
    const actionButton = config.action ? modal.querySelector(config.action) : null;
    const secondaryActionButton = config.secondaryAction
      ? modal.querySelector(config.secondaryAction)
      : null;
    if (!card || !title || !cancelButton) return;

    // Zaten ozel ust cubuga sahip pencerelere dokunma.
    if (
      card.querySelector(
        ':scope > .entry-modal-nav, :scope > .bulk-entry-modal-nav, :scope > .bank-import-modal-nav, :scope > .bank-import-preview-modal-nav, :scope > form > .entry-modal-nav, :scope > form > .bulk-entry-modal-nav, :scope > form > .asset-entry-modal-nav'
      )
    ) {
      modal.dataset.headerActionsStandardized = 'true';
      return;
    }

    const oldFooter = cancelButton.closest('.auth-actions, .modal-actions, .modal-footer-actions');
    const actionWasDanger = Boolean(actionButton?.classList.contains('danger-btn'));

    const nav = document.createElement('div');
    nav.className = 'unified-modal-nav';

    cancelButton.classList.remove('ghost-btn', 'primary-btn', 'success-btn', 'danger-btn');
    cancelButton.classList.add('unified-modal-nav-button', 'unified-modal-cancel');
    nav.appendChild(cancelButton);

    title.classList.add('unified-modal-title');
    nav.appendChild(title);

    if (actionButton || secondaryActionButton) {
      const actionGroup = document.createElement('div');
      actionGroup.className = 'unified-modal-nav-actions';

      if (secondaryActionButton) {
        secondaryActionButton.classList.remove(
          'ghost-btn',
          'primary-btn',
          'success-btn',
          'danger-btn'
        );
        secondaryActionButton.classList.add(
          'unified-modal-nav-button',
          'unified-modal-secondary-action'
        );
        actionGroup.appendChild(secondaryActionButton);
        nav.classList.add('has-secondary-action');
      }

      if (actionButton) {
        if (config.actionText) actionButton.textContent = config.actionText;
        actionButton.classList.remove('ghost-btn', 'primary-btn', 'success-btn', 'danger-btn');
        actionButton.classList.add('unified-modal-nav-button', 'unified-modal-action');
        if (actionWasDanger) actionButton.classList.add('unified-modal-danger');
        actionGroup.appendChild(actionButton);
      }

      nav.appendChild(actionGroup);
    } else {
      const spacer = document.createElement('span');
      spacer.className = 'unified-modal-nav-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      nav.appendChild(spacer);
    }

    card.insertBefore(nav, card.firstChild);

    if (oldFooter && !oldFooter.querySelector('button')) {
      oldFooter.remove();
    }

    modal.dataset.headerActionsStandardized = 'true';
  });
}


// ----------------------------------------------------------------------------
//  syncTransactionEditHeaderLayout()
//  İşlem düzenleme üst bilgi yerleşim verisini eşitler.
// ----------------------------------------------------------------------------
function syncTransactionEditHeaderLayout() {

  const modal = document.getElementById('transactionEditModal');
  const card  = modal?.querySelector(':scope > .modal-card');
  const nav   = card?.querySelector(':scope > .unified-modal-nav');
  const form  = document.getElementById('transactionEditForm');
  const save  = modal?.querySelector("button[type='submit']");
  if (!nav || !form || !save) return;

  let footer = card.querySelector(':scope > .modal-footer-actions');
  const mobile = window.innerWidth <= 980;

  if (mobile) {
    let actions = nav.querySelector('.unified-modal-nav-actions');

    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'unified-modal-nav-actions';
      nav.append(actions);
    }

    save.classList.remove('primary-btn');
    save.classList.add('unified-modal-nav-button', 'unified-modal-action');
    save.setAttribute('form', form.id);
    if (save.parentElement !== actions) actions.append(save);
    if (footer) footer.style.setProperty('display', 'none', 'important');
  } else {
    if (!footer) {
      footer = document.createElement('div');
      footer.className = 'auth-actions modal-footer-actions';
      card.append(footer);
    }

    save.classList.remove('unified-modal-nav-button', 'unified-modal-action');
    save.classList.add('primary-btn');
    footer.style.removeProperty('display');
    if (save.parentElement !== footer) footer.append(save);
    nav.querySelector('.unified-modal-nav-actions')?.remove();
  }
}


// ----------------------------------------------------------------------------
//  Sayfa yüklenince bir kez çalışan bölüm (IIFE).
//  İçindeki değişkenler dışarıya sızmaz.
// ----------------------------------------------------------------------------
// v394 - Kart hareketleri içe aktarma üç nokta menüsü.
(function setupBankImportOverflowMenu() {
  const menuButton = document.getElementById('bankImportMenuButton');
  const menu = document.getElementById('bankImportMenu');
  if (!menuButton || !menu) return;


  // --------------------------------------------------------------------------
  //  setOpen(open)
  //  Açma değerini ayarlar.
  // --------------------------------------------------------------------------
  const setOpen = open => {
    menu.hidden = !open;
    menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  menuButton.addEventListener('click', event => {
    event.stopPropagation();
    setOpen(menu.hidden);
  });

  menu.addEventListener('click', event => {
    event.stopPropagation();
    const target = event.target.closest('button, label');
    if (target) window.setTimeout(() => setOpen(false), 0);
  });

  document.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setOpen(false);
  });
})();
