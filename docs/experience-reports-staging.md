# Persönliche Erfahrungsberichte – Staging 0.1 (21.12.2026)

## Abgrenzung
Eigenständige geschützte Testseite unter `reports-staging/`, ausschließlich MVA Migration Test. Die veröffentlichte Haupt-App, das Tagebuch, ihre Cloud-Daten und Produktivdatenbank werden nicht verändert. Zutritt mit den bereits separat eingeladenen Community-Testkonten bzw. dem autorisierten Betreiber-Testkonto. Keine echten personenbezogenen oder Gesundheitsangaben in Testberichten. Keine Registrierung, keine Session-Persistenz im Browser.

## Ablauf
- Community-Nickname der bestehenden bestätigten Community-Profile wird serverseitig übernommen. Kein frei wählbarer fremder Name im Bericht.
- Kategorien: Vaporizer, E-Zigarette, Tabakheater, Zigarette, Joint, Bong, mehrere Kategorien.
- Titel (5–100 Zeichen), Geschichte (40–6000 Zeichen), Entwurf; ausdrückliche Bestätigung zur Veröffentlichung mit Nickname; Status in Prüfung. Der Betreiber sieht keine privaten Entwürfe. Nur Freigabe publiziert; Ablehnung oder Ausblenden sind möglich.
- Autor kann eigene Berichte zurückziehen, bearbeiten und löschen. Geänderte Texte werden erneut geprüft. Bei Rückzug/erneuter Bearbeitung werden alte Bewertungen und Meldungen entfernt; Löschen kaskadiert. Keine Versionshistorie oder dauerhafte Moderationshistorie in 0.1, deshalb vor Freigabe noch Aufbewahrung/Moderationsnachweise abstimmen.
- Nur freigegebene Berichte können andere eingeladene Testkonten lesen, nach Kategorie/Titel/Nickname filtern, mit 1–5 Sternen nach Hilfreichkeit bewerten und melden. Eine Bewertung pro Konto, änderbar, keine Selbstbewertung. Meldung pro Konto und Bericht; Betreiber sieht aggregierte Gründe, kann Meldungen schließen oder Bericht ausblenden.
- Kein Ranking nach Konsummenge, keine Belohnung für Konsum. Subjektive Berichte sind keine medizinische Beratung. Regeln für Datenschutz, Werbung, schädliche Anleitungen, respektvollen Umgang vor Veröffentlichung prüfen.
- Zunächst Leseberechtigung ausschließlich für eingeladene Testkonten; vor öffentlichem Start entscheiden, ob Gäste lesen dürfen. DE/EN/FR; mobile Darstellung; Inhalte bleiben in Originalsprache.

## Sicherheitsarchitektur
Migration `20261221105202_mva_experience_reports_staging` ausschließlich in MVA Migration Test; vier private Tabellen mit aktiver RLS und bewusst ohne veröffentlichte Tabellenrechte/Policies (kein unmittelbarer Clientzugriff); öffentliche RPC ist SECURITY INVOKER, private Dispatch-Funktion prüft aktuelle Einladung bzw. Betreiberrolle und gültige zugehörige Auth-Sitzung bei jedem Aufruf. Es werden keine Konto-UUIDs anderer Nutzer an die Oberfläche geliefert. Zustandswechsel und Bearbeitungsrechte serverseitig geprüft; Revision verhindert veraltete Freigabe, atomare Einmalbewertung und 200 Änderungen/Konto/Tag, maximal 50 eigene Berichte. Keine Zugriffserweiterung bestehender Community-/Tagebuchtabellen. Keine realen Berichte angelegt.
- 38 SQL-Assertions mit vorhandenen isolierten Testkonten und simulierten Sitzungsclaims (Transaktion zurückgerollt); 4 Tabellen nachweislich leer. Test: `tests/experience-reports-staging.sql` setzt voraus, dass die Berichtstabellen leer und die vorgesehenen Testkontensitzungen aktiv sind. Nicht in Produktion ausführen.
- Node-Syntaxprüfung der beiden Staging-JS-Dateien lokal erfolgreich. Lokaler Chromium nicht verfügbar; Browser-Workflow mit gemockter API vorbereitet. Echtes gehostetes UI-Login/Moderationsszenario mit den vorgesehenen Testkonten separat abnehmen.
- Vor Integration in die App: Konten-/Sitzungswechsel, Lösch-/Zurückziehfälle, Missbrauchsschutz, offene Datenschutz-/Moderationsregeln und endgültige Berechtigungen bestätigen; keine produktive Migration ohne ausdrückliche Freigabe.
