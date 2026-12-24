# Sicherer Übergang bei bereits vorhandenen sieben Cloud-Gruppen – Review vom 24.12.2026

**Status: isoliert geprüfter Entwurf; keine Freigabe zur Installation oder realen Kontoübernahme.** P0 Cloud für Alpha 1.4.1 bleibt offen.

## Ausgangslage und Abgrenzung

Drei Konten besitzen sowohl einen verschlüsselten Legacy-Spielstand als auch sieben getrennte Gruppen. Bei Testkonto 1 sind Doppel-Export, Vergleich und Wahl des Gruppenstands bestätigt; die konkrete aktuelle Baseline, getrennte Betreiber-/Mediennachweise und der tatsächliche Übergang sind nicht freigegeben. Zwei weitere Konten benötigen getrennte Sicherung, Vergleich und Zielentscheidung mit den Berechtigten. Die für eine Erstmigration vorgesehene Aktivierung ist für bereits vorhandene Gruppen nicht der richtige Weg.

## Kandidat

- `review/cloud-release/adopt-existing-groups-review.sql` bleibt ein Rollback-Entwurf. Er verwendet den zuvor geprüften exklusiven Cloud-Schreibschutz und prüft dessen Trigger-Verkabelung (vollständige Prüfung des exakten Funktionscodes bleibt Voraussetzung).
- Nur bestätigtes nichtanonymes Konto, tatsächliche passende aktive Sitzung, Staging- und Übergangsberechtigung, exakt erwartetes Split-Modus-Markerpaar; fehlende oder unpassende Voraussetzungen führen zum Abbruch.
- Privater, serverseitiger SHA-256-Fingerprint bindet Account, Zielmodus, Legacy-Payload/Zeitstempel, alle sieben Gruppen mit Ciphertext, Revisionen und Zeitstempeln, Wrap-Metadaten und genaue Markerpräsenz. Kein beliebiger clientseitiger Zugriff auf den Fingerprint anderer Konten.
- Nur separate einmalige serverseitige Genehmigung in App-Metadaten mit passender ID, Ziel, Fingerprint und maximal 15 Minuten verbleibender Gültigkeit. Kein Tool oder Client zur automatischen Erzeugung realer Freigaben enthalten.
- NOWAIT-Sperren und bedingter Abbruch bei Konflikten; ausschließlich das Flag zum Sperren des alten Schreibwegs setzen und die Genehmigung verbrauchen. Keine Einfügung, Ersetzung oder Löschung von Legacy-/Gruppendaten. Vor Übergang beide Schreibwege fail-closed, danach ausschließlich Gruppen.
- Fingerprint attestiert nur den gespeicherten verschlüsselten Zustand, nicht Entschlüsselbarkeit, tatsächliche externe Medienbytes, Vollständigkeit des Klartexts oder Wiederherstellbarkeit. Diese Nachweise müssen getrennt aktuell vorliegen. Kontolöschung, Passwort-/Recovery-Änderungen und parallele/wiederaufgenommene Altclients im konkreten Pilotsetup noch abnehmen.

## Isolierter Test

`node review/cloud-release/adopt-existing-groups-fixture.cjs` erzeugt die transaktionale SQL-Prüfung aus den unveränderten Guard- und Adoption-Kandidaten mit auf private Fixture-Tabellen umgebogenen Referenzen. Ausschließlich im getrennten MVA-Migrationstestprojekt mit zwei künstlichen Konten, echten Rollen `authenticated`/`anon`, synthetischen JWT-Claims und ohne Änderungen an tatsächlichen Auth- oder Datentabellen ausgeführt.

Bestanden:

- Fehlende Guards, fremde Sitzung, falsche Genehmigungs-ID, abgelaufene Genehmigung, geänderter Ciphertext bei gleicher Revision abgewiesen.
- Beide Pfade vor Wechsel blockiert; anonymer Zugriff und direkte Abfrage des privaten Baseline-Helfers abgewiesen.
- Genehmigung erfolgreich genau einmal genutzt; ursprüngliche Legacy- und sieben Gruppenzeilen unverändert; zweites Konto unberührt.
- Nach Wechsel Legacy-Schreiben blockiert, Update aller sieben Gruppen zugelassen.
- Nach ROLLBACK beide Fixture-/Review-Schemata nicht mehr vorhanden. Bestandszahlen des isolierten Projekts vor/nach unverändert. Kein Test tatsächlicher Auth-Tokens oder konkurrierender Adoption in getrennten SQL-Sitzungen; kein produktiver Pilot und kein UI-Wechsel.

## Nächste Freigabeschritte

1. Beide weiteren Kontoinhaber getrennt zu autorisierter Sicherungsprüfung/Entscheidung einladen und aktuelle Sicherungspakete prüfen. Pilot-Testkonto 1: aktuellen Fingerprint und getrennte Medien-/Recovery-Nachweise vorbereiten.
2. Exakten Guard-Code und Funktionsrechte prüfen; Installationsstrategie so planen, dass ungelöste Split-Konten nicht unerwartet eingefroren werden. Kandidat nicht als pauschale Migration installieren.
3. Erzeugung einer genehmigten, einmaligen Baseline-Freigabe sicher als kontrollierten Betreiberprozess entwerfen; frische Sitzung, parallele Speicher-/Wiederherstellungswege und Read-back in isoliertem Setup prüfen.
4. Gemeinsames Backend/echte Marker erst nach ausdrücklicher Betreiberfreigabe; einen Pilot mit vollständiger Rücksicherung und Legacy-/Gruppen-Read-back separat abnehmen. Produktionszweig und Registrierungssperre nicht ändern.
