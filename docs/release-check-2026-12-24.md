# My Vaping Adventure · Alpha 1.4.1 · Prüfung am 24.12.2026

**Freigabe zurückgestellt.** Basis AdventureVapor/vaping-adventure-preview, main, 92caaea111f910c872fdb3406391fa170dddfc1a. Nur Tests und Dokumentation geändert. Kein Produktionspaket. Keine Änderung an Registrierung, Cloud-Konfiguration oder Datenbanken außerhalb der lokalen Testinstanz.

## Lokal bestanden

- Syntax aller 42 JavaScript-Dateien im Stammverzeichnis mit Node 24.
- Chromium mit lokalen HTML-Dateien, alle 18 Tafeln in beiden Richtungen, beide Rückwege zur Übersicht und Ende der Ausstellung.
- Acht Avatar-Prüfungen mit gültigem JPEG für den simulierten Canvas und passender Fehlermeldung. Schritt 12 prüft die tatsächliche Skriptreihenfolge unabhängig vom Cache-Parameter.
- Cloud-Sitzungsprüfung mit 16 Clientfällen und 10 Medienfällen. Verschlüsselter Rundlauf v1/v2 mit sieben Gruppen, vier Medienverweisen auf drei Objekte und Rücklesen des Legacy-Formats. Simulierte Übergangsfehler und Wiederholungslogik bestanden.
- Lokales PostgreSQL 19 mit temporären Tabellen. Die beiden Skripte in review/cloud-release mit Endung -temp-test.sql prüften 36 Moduskombinationen, 72 Inserts, acht Änderungs- und Eigentümerfälle und neun Transaktionsfälle. Darunter Abbruch nach drei Gruppen, Revisionskonflikte und Rückkehr mit sieben erhaltenen Gruppen. Kein Nachweis für produktive RPCs, RLS oder parallele Sitzungen.

## Gebündelte Nachprüfung am 24.12.2026

- Schritt 9: Test an vereinheitlichte PDF-/Druckfunktion angepasst; vollständiger Browserlauf erfolgreich, inklusive Neuladen, Texteingaben, unveränderte andere Schritte, sichere Druckansicht, DE/EN/FR und drei Bildschirmbreiten. Der Druckdialog wurde simuliert.
- Schritt 12: Modell- und Browsertest bestanden. 18 Ausstellungstafeln einschließlich Navigation in beide Richtungen bestanden.
- Community: 35/35 Browser-Demoprüfungen einschließlich Registrierungshinweis; kein echter Cloudaufruf. Normal-Preview-Test mit realem Aktivierungsmodell bestanden, auch ablehnende Zugriffsfälle. 11/11 Präferenztests und acht Avatar-Tests bestanden. Keine allgemeine Postfachfreigabe.
- Cloud: 16 simulierte Sitzungsfälle, 10/10 Mediensperren sowie verschlüsselter v1/v2-Rundlauf bestanden. Adaptertest mit dem unveränderten Produktions-App-Blob `5f107c0fa2d3bfee315c608daa920460d04a9a81` (Produktionscommit `2cd9fe435f99ec64b857d81ec72ddfea173abde9`) erfolgreich; Produktion konnte synthetische v1-/v2-Sicherungen lesen. Keine echte Speicheroperation. Die Test-Fixture nutzt regulären App-Modus, nicht QA-Modus.
- Vollständige Git-Dateibaum-Inventur: [Vergleich](release-tree-diff-2026-12-24.md): 22 veränderte, 240 nur in Preview, 6 nur in Produktion, 28 identische Dateien. Noch kein verbindliches Deployment-Manifest.

## Gebündelte Cloud- und Postfach-Sicherheitsprüfung (24.12.2026)

- Vollständige Cloud-Runtime-Browserintegration bestanden. Die neue Dokumentbestätigung blockierte die alte Test-Fixture; synthetisches Konto hat nun bestätigte aktuelle Dokumentversionen. Kein App-Code verändert. Geprüft: Teildaten und Legacy-Sperre, Passwortwechsel inklusive verloren gegangener Antwort, Wiederherstellungscode/Rotation, verschlüsselte Medien und lokaler Rückweg, Konflikt und Sitzungsschutz.
- 23/23 Modellfälle zum Sitzungswechsel, zur Abmeldung und zu unbestätigten Speichervorgängen bestanden. 10/10 Browserfälle mit echter dynamischer Preview-Gate-Logik, zwei synthetischen Konten, verweigertem ungebetenem Zugriff und vollständiger Netzwerkinterzeption bestanden. Keine echte Supabase-Anfrage. Zusätzlich Normal-Preview-Modell und 16+10 Sitzungs-/Medienfälle erneut bestanden.
- Eigene lokale PostgreSQL-19-Testinstanz mit minimaler synthetischer Auth-Schema-Fixture: `owner-session-rls-fixture.sql` (13 Fälle) und `review/community-preview/test-rollback.sql` gegen den unveränderten `candidate.sql` (bestanden) ausgeführt, jeweils Rollback. Damit sind SQL-Logik und Zugriffsprüfungen in der lokalen Fixture bestätigt; kein Nachweis echter Supabase Auth-/Storage-Sitzungen oder des produktiv installierten Funktionsstands.
- Die isolierten Auth-E2E-Skripte waren zu diesem Zwischenstand noch offen; die späteren realen Storage-/Auth-/REST-Prüfungen sind unten dokumentiert. Ein vollständiger produktionsnaher Migrations-/Rückwegtest bleibt offen. Keine Registrierungsfreigabe. Keine Änderung an Live-Datenbanken.

## Echte Supabase-Sicherheitsprüfung – 24.12.2026

Ausschließlich isoliertes Projekt **MVA Migration Test** (`gnnikcsnqhbuvfjowlmo`), PostgreSQL 17. Keine produktive Datenbank, keine Migration, keine Änderungen an bestehenden Konten, keine Änderung der Registrierung. Zwei kurzlebige synthetische Auth-Identitäten wurden im isolierten Projekt für HTTP-Tests angelegt; nur deren Daten wurden anschließend entfernt.

- Read-only Inventur: RLS in allen 30 geprüften MVA-/Storage-Tabellen aktiv; private Community-Schemas ohne direkte Rechte für Browserrollen; privater Storage-Bucket 4 MiB, drei eigentümer- und sitzungsgebundene SELECT/INSERT/DELETE-Regeln. Staging-Einladungsregeln für beide Speicher sind restriktiv.
- `review/community-preview/diary-separation-rollback.sql`: am installierten Supabase-Backend bestanden (zwei synthetische Konten, Tagebuch-Fremdzugriff verweigert, Kontakt und Nachricht erlauben keinen Zugriff auf die privaten Daten, Rollback bestätigt).
- `installed-batch-cas-rollback.sql` und `installed-multi-identity-rollback.sql`: am installierten RPC-Stand bestanden: sieben Gruppen, veraltete Revision, atomarer Abbruch nach Konflikt, gültiger Revisionswechsel, Fremdlesen/-ändern/-löschen gesperrt, ungebetene und abgelaufene Sitzungen gesperrt, unabhängiger Read-back. Strukturpayloads in SQL, keine echten Nutzerdaten. Der erste kombinierte SQL-Aufruf meldete INVALID_ARGUMENT; beide kleineren Teiltests erfolgreich.
- `storage-live-test.cjs`: reale Auth-Anmeldungen, Foto/Gerätebild/PDF als synthetische Testbytes verschlüsselt hochgeladen, Ciphertext und bytegenauer entschlüsselter Download bestätigt; Konto B und anonyme Anfrage können A-Medien nicht lesen, fremder Löschversuch ändert die Bytes nicht, fremder Upload in A-Ordner verweigert; positiver eigener Zugriff B bestanden. Die skriptinterne Bestätigung des Löschens meldete vier unklare Antworten; die unabhängige Supabase-Metadatenabfrage bestätigte **0 Objekte im Bucket** (auch vor Test 0). Kein direkter Schreibzugriff auf Storage-Metadaten. Skript nicht als vollständig grün gewertet.
- `auth-db-parallel-live-test.cjs`: echte HTTP-Auth-/REST-Sitzungen, verschlüsselter synthetischer Testzustand. Zwei parallele Sitzungen desselben Accounts mit gleicher erwarteter Revision: genau ein Gewinner und MVA_REVISION_CONFLICT für den anderen; bytegetreuer entschlüsselter Read-back des Gewinners. Zweites Konto hatte eigenen positiven Read-back und keine Fremdleserechte. Tatsächlicher Scope-local-Logout verweigert alten Zugriff, zweite Sitzung behält Zugriff. Bestanden nach Korrektur des Test-Fixture-RPC-Aufrufparameters; App unverändert.
- Aufräumen unabhängig bestätigt: 0 temporäre Auth-Nutzer, 0 Sitzungen, 0 Identitäten, 0 Datengruppen, 0 Legacy-Spielstände und 0 Medienobjekte. Ausgangsbestand des isolierten Projekts wieder 7 Nutzer, davon 2 eingeladen. Temporäre lokale Zugangsdaten entfernt.

**Noch kein Produktionsrelease:** Zum damaligen Prüfstand waren Zielarchitektur, konkretes Transfermanifest, produktionsnaher Migrations-/Rückwegtest und Freigabe getrennt offen; der nachfolgende Abschnitt dokumentiert die weitere Prüfung. Storage-Löschantworten im Test-Runner noch klären; unabhängige Bestandskontrolle erfolgreich.

## Migrations-/Rückweg- und Produktionsvorbereitung am 24.12.2026

- Echte kombinierte Aktivierungs-/Restore- und Guard/Cascade-Review-SQL-Tests im isolierten MVA Migration Test bestanden, inklusive Konflikt, injiziertem Abbruch, vollständigem Rückweg mit sieben bewahrten Gruppen, anderem Konto unverändert, altem Schreibweg blockiert. Unabhängige Prüfung nach ROLLBACK: Ausgangsbestand (7 Nutzer, 2 Legacy-Zeilen, 0 Gruppen, 0 Medien) unverändert; Testkonten und Review-Schema/-Funktionen 0, ursprünglicher Trigger wieder vorhanden. Keine dauerhafte Installation.
- Fünf Verschlüsselungs-/Transitions-Testskripte erneut bestanden (v1/v2 Medien-Rundlauf, sechs Legacy-Rückweg-Szenarien, Produktionsadapter, Client-Abbruch/Retry und 36 Marker-/sechs Übergangs-Modellfälle).
- **Read-only Produktions-Preflight: Freigabeblocker.** 7 Konten, 6 Legacy-Snapshots, 35 Gruppen (5 vollständige Sätze). 3 Konten Preview=true/Legacy-Sperre=false, jeweils mit beiden vollständigen Speicherständen; die beiden installierten Trigger lassen strukturell beide Schreibwege offen. 2 Konten beide Marker true, 2 Legacy-only (eines ohne Snapshot). Keine Inhaltsdaten verglichen oder Konten/Marker geändert. Individuelle Sicherung und Abgleich vor exklusiver Guard-Aktivierung nötig.
- Vollständige [Übernahme-Arbeitsliste](production-transfer-review-2026-12-24.md) mit 296 eindeutigen Pfaden, Preview-/Produktions-Blob-SHAs, Merge-/Copy-/Keep-/Hold-/Exclude-Regeln. Lokaler virtueller Produktions-Shell-Test mit 34 direkten Dependencies, erhaltenem Google-Meta/noindex, deaktiviertem Preview-Counter/Postfach, beobachtetem Gruppenruntime-Blocker, 12 PDF-/Druckschaltflächen, Education-Logo und Registrierungshinweis erfolgreich. Keine echte Cloudanforderung, kein Deployment.
- [Cloud-Übernahme und Rückweg](cloud-production-rollout-1.4.1.md) enthält erforderlichen individuellen Abgleichplan. Die temporären SQL-Kandidaten wurden nicht produktiv installiert; eine echte Bestandskonto-Migration mit freigegebenem Produktionsruntime bleibt offen.

## Gebündelter Bestandskonto- und Community-Vorcheck am 24.12.2026

- Read-only SQL gegen das gemeinsame Projekt: 3/3 betroffene Konten mit strukturell gültigem v2-Legacy-Umschlag und 7/7 gültigen Gruppendatensätzen (21 insgesamt); jeweils jüngster Gruppen-Zeitstempel später, elf Storage-Objekte unter den betroffenen Präfixen. Keine Nutzerdaten ausgegeben/entschlüsselt, keine Sicherungen realer Originale, keine Schreibzugriffe. Zeitstempel/Storage-Anzahl beweisen keine inhaltliche Vollständigkeit.
- [Sicherungsvorbereitung](cloud-production-rollout-1.4.1.md#individueller-vorcheck-und-sicherungsvorbereitung-24122026): getrennte, verschlüsselte, accountgebundene Originale und portable Kopien mit allen Medien, Rückleseprüfung, Baseline-Read-back; vollständiger Doppel-Export noch offen. Bestehende Diagnose ist kein Sicherungsnachweis.
- Erneut bestanden: `cloud-legacy-rollback-crypto.test.js` (6), `cloud-encrypted-media-roundtrip.test.cjs` (v1/v2), `cloud-transition-client.test.cjs`, `cloud-write-mode-proposal.test.cjs` (36+6). Nur synthetische Fixtures.
- Community-Praxistest: Blockierung tatsächlich aufgehoben, Testkonto 2 findet Testkonto 1. Neue Anfrage erwartungsgemäß abgelehnt, deutsche Anzeige „Eine erneute Anfrage ist in 49 min möglich.“ Serverfrist bis 10:54 Uhr MEZ. Wiederaufnahme nach Ablauf und Entfernen ohne Blockierung offen.

## Doppel-Export – Review-Kandidat (24.12.2026)

- Separate [Prüfseite](../review/cloud-release/double-export.html) im Review-Ordner entwickelt; keine Integration in App/Produktion. Ein Auth-POST, alle Datenerhebungen GET, keine Datenbank-/Storage-Schreibzugriffe.
- Zwei verschlüsselte lokale Pakete (Legacy und Gruppen) mit Konto-/Paarbindung, Originalciphertexten, aktuellen Wraps, sieben Revisionen im Gruppenpaket, vollständigen portablen Momentaufnahmen und referenzierten verschlüsselten Medienbytes. Wiederholte Original-/Medien-Baselineprüfung. Keine automatische Auswahl, kein Import und keine Schreibfreigabe.
- Modul-Test mit echtem WebCrypto, synthetischer v1/v2-Baseline und Datei-Rücklesen, einschließlich 15 Vorbereitungs-Abbruchfällen und Datei-/Passphrase-/Sitzungs-/Konflikt-Negativfällen bestanden. Chromium-Browsertest mit komplett abgefangener HTTP-Kommunikation: zwei echte lokale Downloads, erneute Dateiauswahl und authentifizierte Rückleseprüfung, keine Web-Storage-Persistenz, Sitzung beendet; bestanden.
- Sechs Legacy-Rückwegfälle und beide v1/v2 Medienrundläufe erneut bestanden. Separaten CI-Workflow hinzugefügt. Details/Grenzen siehe [Cloud-Rollout](cloud-production-rollout-1.4.1.md#doppel-export-kandidat--implementiert-und-lokal-getestet-24122026).
- Live-Nutzung, Kontoinhaltsabgleich, Betreiberentscheidung sowie Wiederherstellung aus dem neuen Paketformat nicht abgenommen. Keine echten Konto-/Medieninhalte gelesen, keine realen Backups erzeugt. Produktionsprojekt unverändert; Testseite bleibt im Entwurf.

## Begrenzte Preview-Pilotfreigabe – 24.12.2026

- GitHub-CI Export und Cloud-data erfolgreich; zusätzliche Einschränkung auf gleichzeitig eingeladene Preview-Community-Konten mit beiden Speicherwegen, Read-only-Zählung genau ein passendes Pilotkonto. Zusätzlicher Negativfall und Chromium erneut grün (16 Vorbereitungs-Abbrüche insgesamt). Keine Datenbankänderung.
- Nur drei Prüffunktionsdateien im [Preview-main-Commit a851de5](https://github.com/AdventureVapor/vaping-adventure-preview/commit/a851de5dda3059695c47ad767da41aa53f4b791e), [Pages-Build/Deploy](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51554483098) erfolgreich, jede per HTTPS (200) bytegleich mit veröffentlichtem Git-Blob verifiziert. [Pilotlink](https://adventurevapor.github.io/vaping-adventure-preview/review/cloud-release/double-export.html?v=a851de5). Keine Anmeldung/Spielstandsprüfung durch QA. Manueller Nutzer-Pilot, Rückleseprüfung der echten Sicherungsdateien und anschließende Entscheidung noch offen.

## Live-Doppel-Export-Pilot – 24.12.2026

- Nutzer bestätigt zwei reale verschlüsselte lokale Sicherungen (Legacy und Gruppen) und authentifizierte Datei-Rückleseprüfung einschließlich Konto-, Paar-, Original-, Portable-Kopie- und Cloud-Baseline-Bestätigung. 3/7 Gruppen stimmen überein; entries, game, controlledVaping und settings abweichend; je zwei Medienwerte. Kein Schreibauftrag. Dateien und Passphrase verbleiben beim Nutzer, keine unabhängige QA-Einsicht. Weitere zwei Konten, fachlicher Abgleich/Betreiberentscheidung und Paket-Import/Rückweg offen.
- Einstellungen DE/EN/FR: Anzahl der Designs aus `THEME_OPTIONS.length` statt der veralteten Zahl fünf; aktuell zehn, lokale Chromium-Regression des Textes und der zehn Auswahlmöglichkeiten erfolgreich.

## Lokaler Vergleich der vier abweichenden Gruppen – 24.12.2026

- Separate [Offline-Vergleichsseite](../review/cloud-release/compare-backups.html) für bestätigte Legacy-/Gruppen-Dateien entwickelt. Authentifizierte Datei-/Paar-/Kontobindung, eindeutige ID-Struktur der Einträge, Feldzählung, XP/Coins/Quests/Kurse, lokale private Details. Keine Netzwerkverbindung nach Laden, keine Persistenz, kein aktueller Cloud-Read-back, keine Schreib-/Import-/Merge-Funktion.
- Modul-Test mit echtem verschlüsseltem Exportformat (v1/v2), vier gezielt unterschiedliche und drei gleiche Gruppen, falscher Passphrase, vertauschten/manipulierten Dateien, falschem Paar und doppelter ID bestanden; Chromium bei deaktiviertem Netzwerk mit tatsächlicher Dateiauswahl, rein textueller Darstellung/Reset und null weiteren Requests erfolgreich. CI erweitert.
- Tatsächlicher fachlicher Vergleich der vier abweichenden Gruppen von Testkonto 1 steht bis zur lokalen Nutzerausführung offen; QA besitzt weder Dateien noch Passphrase. Keine Konto-/Produktionsänderung.

## Ergebnis Offline-Vergleich Testkonto 1 – 24.12.2026

Nutzerbestätigter Vergleich des verifizierten Doppelsicherungs-Dateipaars: 3/7 Gruppen gleich. Tagebuch 89/90, 89 gemeinsame Einträge identisch, ein Eintrag nur in Gruppen, null Legacy-exklusive/geänderte gemeinsame Einträge, gleiche Reihenfolge. XP 37/40, Coins 13/13, Quests 2/2, Kurse 0/0, ein Spielfeld abweichend/drei gleich. Kontrolliertes Vapen Legacy fehlt, Gruppen leer; Settings Legacy fehlt, ein Gruppenfeld. Medienwerte 2/2. Der Gruppenstand ist somit der bevorzugte **Kandidat**, bis der Betreiber den zusätzlichen Eintrag/XP und das Einstellungsfeld lokal bestätigt. Keine Inhalte, Passphrasen oder Sicherungsdateien durch QA geöffnet; keine Prüfung des aktuell gespeicherten Zustands durch die Offline-Seite. Keine Schreibfreigabe; zwei weitere Konten, frische Baseline vor Übergang und Wiederherstellung des neuen Paketformats offen.

## Betreiberentscheidung zum ersten Konto – 24.12.2026

Nutzer bestätigt Plausibilität der gemeldeten Unterschiede und wählt ausdrücklich den verifizierten Gruppenstand (90 Einträge, 40 XP) als späteren Zielstand für Testkonto 1. Beide Originale erhalten. Nur Vormerkung, kein Cloud-Schreiben, keine Marker-/Runtime-Änderung. Vor Umsetzung erneuter aktueller Baseline-Nachweis und separate Freigabe; zwei weitere betroffene Konten und Wiederherstellung aus dem Paketformat offen.

## Vor Freigabe

1. Cloud-Runtime-Integration im lokalen Browser sowie reale konkurrierende Schreibzugriffe, Rechte und Medien im isolierten Supabase-Testprojekt nachgewiesen. Vollständigen produktionsnahen Migrations-/Rückweg separat nachweisen. Der statische Verschlüsselungsvergleich mit der Produktions-App ist inzwischen bestanden. Keine realen Nutzerdaten verwenden.
2. Schritt 9: Browserregression bestanden (alte Druck-Selektoren korrigiert). Echter PDF-Export auf Endgeräten bleibt Teil der manuellen Abnahme.
3. Community getrennt halten. Die lokalen Modell- und Browser-Sitzungstests nutzen jetzt die dynamische Gate-Logik. Die älteren isolierten Auth-E2E-Tests sind noch anzupassen. Normalen Zugriff ohne Einladung und ohne Registrierung gegen das gewünschte Verhalten testen. Der Community-Demo-UI-Test ist aktualisiert und bestanden. Der Staging-Test beobachtet mva_staging_avatar statt mva_community. Isolierte CI-Tests mit eigenen Fixtures ausführen.
4. Erst danach Produktionsdateien gegen den aktuellen Live-Stand abgleichen. Preview-noindex, Testseiten, Staging und Preview-Konfiguration nicht pauschal übernehmen. Betreiberfreigabe und Registrierung getrennt behandeln.

## Geänderte Tests wiederholen

Im Repository mit Node und Playwright samt Chromium ausführen. Für einen abweichenden Browserpfad MVA_CHROMIUM setzen.

    node tests/account-avatar-confirmation.test.js
    node tests/controlled-vaping-step12-model.test.js
    node tests/release-tafeln.test.cjs
