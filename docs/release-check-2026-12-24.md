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
- Die isolierten Auth-E2E-Skripte, echte Storage-Zwei-Konten-Prüfung mit Cleanup/Read-back und abschließender Parallel-/Rückwegtest bleiben offen. Keine Registrierungsfreigabe. Keine Änderung an Live-Datenbanken.

## Vor Freigabe

1. Cloud-Runtime-Integration im lokalen Browser nachgewiesen; Live-Nachweis weiter offen. Auf isoliertem Supabase-Testprojekt konkurrierende Schreibzugriffe, Rechte, Medien und Rückweg mit zwei getrennten Sitzungen prüfen. Der statische Verschlüsselungsvergleich mit der Produktions-App ist inzwischen bestanden. Keine realen Nutzerdaten verwenden.
2. Schritt 9: Browserregression bestanden (alte Druck-Selektoren korrigiert). Echter PDF-Export auf Endgeräten bleibt Teil der manuellen Abnahme.
3. Community getrennt halten. Die lokalen Modell- und Browser-Sitzungstests nutzen jetzt die dynamische Gate-Logik. Die älteren isolierten Auth-E2E-Tests sind noch anzupassen. Normalen Zugriff ohne Einladung und ohne Registrierung gegen das gewünschte Verhalten testen. Der Community-Demo-UI-Test ist aktualisiert und bestanden. Der Staging-Test beobachtet mva_staging_avatar statt mva_community. Isolierte CI-Tests mit eigenen Fixtures ausführen.
4. Erst danach Produktionsdateien gegen den aktuellen Live-Stand abgleichen. Preview-noindex, Testseiten, Staging und Preview-Konfiguration nicht pauschal übernehmen. Betreiberfreigabe und Registrierung getrennt behandeln.

## Geänderte Tests wiederholen

Im Repository mit Node und Playwright samt Chromium ausführen. Für einen abweichenden Browserpfad MVA_CHROMIUM setzen.

    node tests/account-avatar-confirmation.test.js
    node tests/controlled-vaping-step12-model.test.js
    node tests/release-tafeln.test.cjs
