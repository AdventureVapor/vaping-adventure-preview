# Erstmigration des bestehenden Legacy-Testkontos – Runbook (30.11.2026)

## Ausgangslage – echte Read-only-Vorprüfung

Die separate Preview-Prüfseite wurde mit dem bestehenden älteren Testkonto ausgeführt. Ergebnis:

- Authentifizierung: erfolgreich; Legacy-Spielstand erfolgreich entschlüsselt.
- Legacy-Bestand: 9 Tagebucheinträge, 22 Geräte, 2 Sorten, 1 Foto.
- Medien: 1 eingebettete Datei mit 29.107 Bytes; 0 ungültige Medien.
- Gruppenaufteilung: 7/7 gültig, ausschließlich im Arbeitsspeicher vorbereitet.
- Vorhandene getrennte Gruppen: 0/7.
- Unbekannte Felder: keine; Codec-Prüfung bestanden.
- Ausführung: 0 Schreibzugriffe, 0 RPC-Aufrufe, 0 Uploads, 0 Änderungen.

Das Konto ist damit ein gültig erkanntes Legacy-only-Konto. Die Prüfung ist ausdrücklich keine Migration und keine Schreibfreigabe.

## Zweite unabhängig geprüfte Legacy-Baseline (13.12.2026)

Eine erneute read-only Prüfung vom 13.12.2026 bestätigte das Schnuffel-Freenet-Konto als separates Legacy-only-Konto:

- 7 Tagebucheinträge, 21 Geräte, 1 Sorte, 0 Fotos und 0 eingebettete Medienbytes.
- Anmelde-E-Mail bestätigt (maskiert angezeigt); keine unbekannten Felder.
- Der separate Medien-/Gruppencheck fand keine getrennten Datengruppen.
- 0 Schreibzugriffe, 0 RPC-Aufrufe, 0 Uploads, 0 Änderungen.

Die frühere Baseline mit 92 Einträgen, 21 Geräten, 2 Sorten und 2 Fotos (104.089 Bytes) gehört zum Gmail-Testkonto, nicht zu Freenet. Gmail wurde nur separat geprüft und ist von der Migration ausgeschlossen. Es wurden keine Daten zwischen den Konten kopiert und keine Schreibzugriffe ausgeführt. Die ursprüngliche 9-Einträge-Baseline bleibt getrennt erhalten.

## Geplanter Ablauf – noch nicht ausgeführt

1. **Frische Authentifizierung und Identitätsbindung**
   - Benutzer-ID über die bestätigte Supabase-Auth-Sitzung ermitteln.
   - Abbruch bei fehlender/abweichender Identität oder Auth-Fehler.

2. **Legacy-Baseline erneut lesen**
   - Legacy-Spielstand erneut lesen und lokal entschlüsseln.
   - Bestand und vollständigen Snapshot mit dem geprüften Ausgangsstand vergleichen.
   - Bei jeder Abweichung, unbekannten Feldern oder ungültigen Daten abbrechen.

3. **0/7-Gruppen-Sperre erneut prüfen**
   - Alle sieben Datengruppen ausschließlich lesend abfragen.
   - Nur fortfahren, wenn weiterhin exakt 0/7 vorhanden sind.
   - Bei auch nur einer vorhandenen Gruppe abbrechen; keine automatische Reparatur oder Mischung.

4. **Erste lokale Recovery-Kopie**
   - Vollständigen Legacy-Snapshot und den geplanten Zielzustand lokal dauerhaft sichern.
   - Recovery-Kopie zurücklesen und Prüfsumme/Benutzerbindung verifizieren.
   - Bei Fehlern keinerlei Medien- oder Datenbank-Schreibzugriff.

5. **Foto verschlüsselt übertragen und verifizieren**
   - Ein eingebettetes Originalfoto mit dem bestehenden AES-GCM-Medienweg verschlüsselt hochladen.
   - Cloud-Referenz anschließend herunterladen, entschlüsseln und die Originalbytes (Länge und SHA-256) vergleichen.
   - Bei Upload-, Download-, Entschlüsselungs- oder Bytevergleichsfehler abbrechen; keine Datengruppen schreiben.
   - Ein eventuell bereits hochgeladenes, aber nicht mehr verwendetes Objekt wird nicht automatisch gelöscht.

6. **Zweite/finale lokale Recovery-Kopie**
   - Zielzustand einschließlich der endgültigen verschlüsselten Medienreferenz sichern.
   - Diese zweite Kopie ebenfalls zurücklesen und verifizieren.
   - Bei Fehlern keine Datengruppen schreiben.

7. **Unmittelbare Schreib-Vorprüfung**
   - Auth-Benutzer-ID und Legacy-Baseline erneut bestätigen.
   - Erneut ausschließlich lesend bestätigen, dass weiterhin 0/7 Gruppen existieren.
   - Bei Kontowechsel, Baseline-Abweichung oder vorhandener Gruppe sofort abbrechen.

8. **Ein atomarer Datenbank-Batch**
   - Exakt sieben Gruppen schreiben: `entries`, `devices`, `strains`, `photos`, `game`, `controlledVaping`, `settings`.
   - Für jede Gruppe erwartete Ausgangsrevision 0 verwenden.
   - Alle sieben Gruppen ausschließlich gemeinsam über den atomaren Batch-RPC anlegen; erwartete Zielrevision ist 1.
   - Kein Einzelgruppen-Fallback und kein automatischer Retry bei Konflikt oder unklarem Ergebnis.

9. **Vollständiger Read-back**
   - Alle sieben Gruppen erneut lesen und entschlüsseln.
   - Exakte Inhalte, Gruppenzuordnung und Revision 1 prüfen.
   - Medienreferenz zusätzlich bytegenau gegen das eingebettete Original verifizieren.
   - Erfolg nur melden, wenn alle sieben Gruppen vollständig übereinstimmen.

## Abbruch- und Wiederherstellungsregeln

- Vor dem atomaren Batch: bei jedem Fehler keine Datengruppen schreiben.
- Batch-Konflikt: atomare Transaktion muss vollständig zurückrollen; keine automatische Wiederholung.
- Antwortverlust/Timeout: niemals blind erneut schreiben. Erfolg ausschließlich durch vollständigen Read-back aller sieben Gruppen mit Revision 1 und exaktem Inhalt feststellen.
- Unvollständiger oder abweichender Read-back: Sicherheitsstopp; keine automatische Reparatur, Legacy-Rückschreibung oder Medienlöschung.
- Legacy-Spielstand bleibt während und nach diesem Ablauf unverändert und erhalten.
- Haupttestkonto (89 Einträge) und Production bleiben unangetastet.
- Der normale Speicherweg in `app.js` wird nicht geändert oder aktiviert.

## Test- und Freigabestatus

- [x] Read-only-Live-Vorprüfung der ursprünglichen Legacy-Baseline (9 Einträge) bestanden.
- [x] Read-only-Live-Vorprüfung des Schnuffel-Freenet-Kontos (7 Einträge, 21 Geräte, 1 Sorte, keine Fotos) bestanden.
- [x] 92-Einträge-Baseline dem Gmail-Testkonto zugeordnet; Gmail bleibt von der Migration ausgeschlossen.
- [x] Isolierter Simulator mit synthetischen Adaptern: 13/13 Szenarien bestanden.
- [x] Simulator bestätigt Recovery-Reihenfolge, Kontowechsel-/Baseline-Sperren, 0/7-Voraussetzung, Medien-Byteprüfung, atomaren Batch und Read-back-Sicherheitsstopps.
- [x] Runbook über Preview-PR #154 geprüft und in `main` gemergt.
- [x] Ausdrückliche Nutzerfreigabe für echte Schreibzugriffe auf genau dieses ältere Preview-Testkonto am 30.11.2026 eingeholt.
- [x] Dedizierte zweistufige Ausführungsseite ergänzt: `tests/cloud-legacy-account-migration.html` (Preview-PR #155); prüft vor Freigabe die exakte 9-Einträge-Baseline oder den 7-Einträge-Freenet-Bestand inklusive E-Mail-Domain und 0/7-Gruppenstatus; das Gmail-Konto wird ausgeschlossen.
- [x] Lokale Recovery-Pakete werden in der Ausführungsseite zusätzlich AES-GCM-verschlüsselt; die AES-Schlüsselverwendung unterstützt Verschlüsselung und Entschlüsselung.
- [x] CI für PR #155 erfolgreich: SQL/RLS-/CAS-Tests, Browser-Simulationen (13/13), Live-Seiten-Smoke-Test ohne Zugangsdaten/Cloud-Schreibzugriffe und Einstellungsregression bestanden.
- [ ] Echte Migration vom Nutzer im Preview-Browser starten und jede Phase dokumentieren.
- [ ] Nach erfolgreicher Ausführung vollständigen Read-back aller sieben Gruppen und Byteprüfung des Fotos dokumentieren.

**Aktueller Sicherheitsstatus:** Die Ausführungsseite ist in Preview `main` integriert. Für Freenet wurden bis zur ausdrücklichen Ausführung keine Medien hochgeladen, keine RPC-Aufrufe ausgeführt und keine Datengruppen geschrieben. Gmail und Production bleiben unangetastet. Haupttestkonto, Legacy-Spielstand und Production bleiben unangetastet.
