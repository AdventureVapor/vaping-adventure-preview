# Migrationsplan: bestehendes Legacy-Konto mit 0/7 Datengruppen

Status: **Planung für Preview – keine Migration implementiert oder ausgeführt.**
Stand: 29.11.2026

## Bestätigter Ausgangspunkt

Die read-only Vorprüfung wurde am 29.11.2026 mit dem bestehenden Legacy-Testkonto ausgeführt:

- Supabase Auth und serverseitige Benutzer-ID-Bestätigung erfolgreich.
- Legacy-Spielstand erfolgreich entschlüsselt.
- 9 Tagebucheinträge, 22 Geräte, 2 Sorten, 1 Foto.
- Alle sieben Gruppen lassen sich lokal mit `MVACloudMigrationCodec.split()` aufteilen.
- Keine unbekannten Felder, keine ungültigen Medien.
- Ein eingebettetes Foto mit 29.107 Bytes.
- In `mva_data` existieren 0/7 Gruppen.
- 0 Schreibzugriffe, 0 RPC-Aufrufe, 0 Uploads, 0 Änderungen.

Das Konto ist **nicht leer**. Der Legacy-Spielstand ist die maßgebliche Datenquelle und muss erhalten bleiben.

## Wichtige Architekturentscheidung

Die vorhandene `MVACloudSyncPreflight.prepare()` ist für diesen Fall **nicht geeignet**: Sie verlangt, dass alle sieben Cloud-Gruppen bereits vorhanden sind und exakt dem Legacy-Bestand entsprechen. Bei 0/7 Gruppen muss eine eigene, eng begrenzte Legacy-Erstmigration verwendet werden.

Die Erstmigration darf ausschließlich starten, wenn unmittelbar vor dem Schreiben erneut bestätigt wird:

1. Auth-Benutzer-ID stimmt mit dem geprüften Konto überein.
2. Legacy-Spielstand lässt sich erneut entschlüsseln.
3. Alle sieben `mva_data`-Gruppen fehlen weiterhin (0/7).
4. Die Codec-Aufteilung ist weiterhin 7/7 gültig.
5. Die Medienprüfung hat keine ungültigen Data-URLs.
6. Alle erwarteten Revisionen sind 0.

Sobald eine Gruppe vorhanden ist (1/7 bis 7/7), eine Revision ungleich 0 erscheint oder sich die Legacy-Baseline geändert hat, gilt **Sicherheitsstopp**. Keine automatische Ergänzung, Reparatur, Überschreibung oder Rückschreibung.

## Vorgeschlagener Ablauf

### Phase A – nur lesen und vorbereiten

1. Authentifizierung erneut prüfen und Benutzer-ID serverseitig bestätigen.
2. Legacy-`mva_saves` lesen und mit dem bestehenden Passwort entschlüsseln.
3. Alle sieben `mva_data`-Gruppen lesen; für jede Gruppe Existenz und Revision prüfen.
4. Legacy-Snapshot mit `MVACloudMigrationCodec.split()` aufteilen.
5. Medien mit `MVACloudMigration.audit()` inventarisieren.
6. Zielplan und erwartete Revision 0 für alle sieben Gruppen im Arbeitsspeicher erstellen.
7. Keine Netzwerk-Schreibzugriffe ausführen.

### Phase B – Notfallkopie vor externen Schreibzugriffen

1. Vollständigen Legacy-Snapshot und den zunächst aufgeteilten Zielstand in den bestehenden IndexedDB-Recovery-Store schreiben.
2. Recovery-Transaktion muss abgeschlossen sein.
3. Kopie erneut lesen und Benutzerbindung, SHA-256 sowie vollständigen Inhalt prüfen.
4. Bei jedem Fehler sofort stoppen. Keine Storage-Uploads und keine Datenbank-Schreibzugriffe.

Hinweis: IndexedDB ist eine lokale Sicherung im aktuellen Browserprofil, keine geräteübergreifende Cloud-Sicherung.

### Phase C – Medien separat verschlüsseln und verifizieren

1. Eingebettete Data-URLs mit `MVACloudMediaMigration.migrate()` bearbeiten.
2. Upload ausschließlich über `MVAEncryptedMedia.uploadVerified()` in den privaten Bucket `mva-private-media`.
3. Vor dem Upload clientseitig mit dem vorhandenen AES-GCM-Datenschlüssel verschlüsseln.
4. Upload durch Download, Entschlüsselung, Größe, SHA-256 und Bytevergleich verifizieren.
5. Ziel-Snapshot lokal auf die bestätigten Medienreferenzen umstellen.
6. Vollständigen finalen Zielstand mit den Medienreferenzen als **zweite** Recovery-Kopie speichern und per Read-back/SHA-256 bestätigen.

Wenn ein Upload oder die zweite Recovery-Kopie fehlschlägt, bleiben Legacy-Spielstand und alle bereits bestätigten Datenbankgruppen unverändert. Bereits hochgeladene Objekte können als verwaiste Storage-Objekte zurückbleiben; sie werden in diesem Ablauf **nicht automatisch gelöscht**.

### Phase D – sieben Gruppen atomar schreiben

Nur nach erfolgreicher Phase A–C:

1. Ziel-Snapshot erneut mit dem Codec in exakt sieben Gruppen aufteilen.
2. Für jede Gruppe erwartete Revision 0 festlegen.
3. Alle sieben Gruppen gemeinsam über `MVAEncryptedData.writeBatch()` und `mva_write_data_batch` schreiben.
4. Keine Einzel- oder Teilgruppen-Schreibvorgänge verwenden.
5. Legacy-`mva_saves` nicht ändern oder löschen.

### Phase E – Read-back und Abschluss

1. Alle sieben Gruppen erneut lesen und entschlüsseln.
2. Jede Gruppe inhaltlich mit dem finalen Ziel-Snapshot vergleichen.
3. Revisionen müssen jeweils 1 sein.
4. Alle Medienreferenzen erneut laden und entschlüsseln; Größe, SHA-256 und Bytes mit den ursprünglichen Data-URLs vergleichen.
5. Nur bei 7/7 exakt übereinstimmenden Gruppen und vollständig bestätigten Medien als erfolgreich melden.

Bei Timeout nach einem möglichen Commit wird ausschließlich lesend geprüft. Nur wenn alle sieben Gruppen exakt auf Revision 1 mit dem Zielinhalt zurückgelesen werden, gilt der Commit als bestätigt. Andernfalls Sicherheitsstopp und manuelle Diagnose; kein automatischer zweiter Schreibversuch.

## Fehler- und Abbruchregeln

| Fehler | Verhalten |
|---|---|
| Auth fehlt / Konto gewechselt | Vor Recovery/Upload/DB-Schreiben stoppen |
| Legacy-Stand verändert | Baseline-Stopp |
| Eine oder mehrere Gruppen vorhanden | Stopp; separate Bestandsanalyse |
| Ungültige/unerwartete Datenfelder | Stopp; nichts verwerfen |
| Recovery-Kopie nicht bestätigt | Keine Storage- oder DB-Schreibzugriffe |
| Medienupload/Byteprüfung fehlerhaft | Keine DB-Gruppenschreibzugriffe; Legacy bleibt Quelle |
| Finale Recovery-Kopie nicht bestätigt | Keine DB-Gruppenschreibzugriffe |
| Revisionskonflikt | Atomarer Batch muss vollständig zurückrollen; nichts überschreiben |
| Timeout nach Commit | Nur Read-back; keine blinde Wiederholung |
| Read-back-Abweichung | Sicherheitsstopp; keine Legacy-Rückschreibung |
| Bereits hochgeladene Medien bei Abbruch | Nicht automatisch löschen; später separat inventarisieren |

## Erforderliche Simulationen vor einem echten Test

Die nächste Implementierungsstufe soll eine eigenständige Simulation mit synthetischen Daten enthalten:

- erfolgreicher Ablauf mit 7 Gruppen und einem synthetischen Foto;
- Recovery-Fehler vor jeglichem Upload;
- Auth-/Kontowechsel;
- eine bereits vorhandene Datengruppe;
- Legacy-Baseline-Abweichung und unbekanntes Feld;
- ungültige Data-URL;
- Storage-Uploadfehler und fehlgeschlagener Bytevergleich;
- Fehler beim finalen Recovery-Read-back;
- atomarer Revisionskonflikt;
- Timeout nach Commit mit erfolgreichem Read-back;
- Timeout ohne vollständigen Read-back;
- Abweichung einer der sieben Gruppen;
- Nachweis, dass Legacy-`mva_saves` unverändert bleibt und keine automatische Löschung stattfindet.

Simulationen verwenden ausschließlich synthetische Auth-, Storage- und Datenbankantworten. Sie sind kein echter Supabase-Live-Test.

## Was ausdrücklich noch NICHT freigegeben ist

- Kein echter Storage-Upload für dieses Konto.
- Kein echter `mva_data`-Schreibzugriff und kein RPC-Aufruf.
- Keine Migration des bestehenden Legacy-Testkontos.
- Keine Verbindung mit `app.js` oder dem normalen Speicherweg.
- Keine Änderung am Hauptkonto mit 89 Einträgen.
- Keine Änderung an Production.

Ein echter isolierter Live-Migrationstest benötigt nach Abschluss der Simulationen eine separate ausdrückliche Freigabe. Die reguläre App-Integration ist eine weitere, getrennte Entscheidung.
