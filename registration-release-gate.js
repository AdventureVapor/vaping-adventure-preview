/* Temporary public signup notice. Supabase Auth is the authoritative signup gate. Remove this script tag after explicit release approval. */
(() => {
  'use strict';
  const copies = {
    de: { title: 'Registrierung noch geschlossen', body: 'My Vaping Adventure befindet sich in der abschließenden Testphase. Neue Benutzerkonten können erst nach der offiziellen Freigabe und den erforderlichen Prüfungen registriert werden.', existing: 'Bestehende Konten können sich weiterhin anmelden.', close: 'Schließen' },
    en: { title: 'Registration still closed', body: 'My Vaping Adventure is in its final testing phase. New accounts can be registered only after the required checks and official release approval.', existing: 'Existing accounts can still sign in.', close: 'Close' },
    fr: { title: 'Inscription encore fermée', body: 'My Vaping Adventure est dans sa dernière phase de test. La création de nouveaux comptes sera possible uniquement après les vérifications requises et la validation officielle de la version.', existing: 'Les comptes existants peuvent toujours se connecter.', close: 'Fermer' }
  };
  document.addEventListener('click', event => {
    const trigger = event.target?.closest?.('[data-action="cloud-signup"]');
    if (!trigger) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const lang = (window.MVA_LOCALES?.getLanguage?.() || document.documentElement.lang || 'de').split('-')[0];
    const copy = copies[lang] || copies.de;
    if (typeof openModal === 'function') {
      openModal(copy.title, '<p class="subheading">' + copy.body + '</p><p>' + copy.existing + '</p>', copy.close, () => { document.getElementById('modal-root').innerHTML = ''; });
      document.querySelector('#modal-root .modal-foot [data-close]')?.remove();
    } else {
      window.alert(copy.title + '\n\n' + copy.body + '\n\n' + copy.existing);
    }
  }, true);
})();
