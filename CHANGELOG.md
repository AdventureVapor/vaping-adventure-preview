# Changelog

Alle relevanten Änderungen für My Vaping Adventure werden hier nachvollziehbar festgehalten.

## Preview – Kontrolliert Vapen (21.12.2026)
- Schritt 9 „Belastungen erkennen“ als interaktives Arbeitsblatt programmiert (DE/EN/FR): 9.1 Freitext, 9.2 sieben freiwillige Bewertungen mit Notizen, größte Belastung, fünf Ursachen und vier Empfehlungen; private Spielstandspeicherung und Druck-/PDF-Ansicht. Syntax-/Modelltests, Browser-Integration und gesamte Cloud-/App- sowie Auth-/Community-Regression bestanden. PR #215 gemergt, Pages-Deployment erfolgreich; manuelle Abnahme, echter PDF-Ausdruck und dedizierter Cloud-Praxistest für Schritt 9 offen. Produktionsversion unverändert.

## Preview – Community-Staging (21.12.2026)
- Betreiberpostfach 0.1 programmiert und in der geschützten Staging-Preview veröffentlicht (PR #214): separate Betreiberberechtigung, offizielle Einzel-/Gruppen-/Alle-Mitteilungen mit verbindlicher Vorschau, Antwort- und Meldungsstatus, ausschließlich isolierte Testempfänger. Keine private Postfacheinsicht. 23/23 echte lokale Auth-/REST-Prüfungen, Browser-Mock und Regressionen erfolgreich; Staging-only-SQL installiert, Tabellenrechte/RLS und gehostete Anmeldeseite geprüft. Separates bestätigtes Betreiber-Testkonto gezielt autorisiert und Rollenabgrenzung nachgeprüft; nach wiederholter Ablehnung der Zugangsdaten Betreiberrolle gezielt auf neues bestätigtes Testkonto übertragen, bisheriges Konto erhalten und Rolle entzogen; gehostete Betreiberanmeldung erfolgreich bestätigt und aktive Auth-Sitzung verifiziert; Einzelversand an Test-A mit Antwortrecht bestätigt und serverseitig nachgeprüft; Empfang, offizielle Antwort und Anzeige im Betreiberpostfach bestätigt; Antwort-Statusverwaltung bis abgeschlossen praktisch bestätigt und Audit-Übergänge serverseitig nachgeprüft; Rundversand ausschließlich an Test-A/B bestätigt (zwei offizielle Nachrichten ohne Antwortrecht); Empfang beider Nachrichten und fehlende Antwortfunktion praktisch bestätigt und Lesedaten verifiziert; Versand an ausgewählte Testempfänger A/B ebenfalls bestätigt, Meldungsmoderation und weitere praktische Abnahme noch offen. Kein Produktionszugriff.
- Separates Postfach-Testfrontend programmiert und in Preview veröffentlicht (PR #213). Fest an MVA Migration Test gebunden; Einladung serverseitig geprüft, keine dauerhafte Browserspeicherung und kein Tagebuch-/Medienzugriff. DE/EN/FR. Browser-Mock und Regressionen erfolgreich, Live-Anmeldeseite geprüft; zwei synthetische Testkonten im isolierten Projekt gezielt eingeladen und Datenbankstatus verifiziert; echter Login, Kontaktbestätigung und erster Nachrichtenversand im Praxistest bestätigt; Antwort, beidseitiger Lesestatus und Datenbestand nach Ab-/Wiederanmeldung praktisch bestätigt; Blockierprüfung erfolgreich (kein neuer Versand, bisherige Nachrichten erhalten); Aufheben der Blockierung und 24-Stunden-Wartefrist praktisch bestätigt; offizielle Einzel-Testnachricht an Test-A trotz deaktivierter Kontaktanfragen serverseitig zugestellt; gelesene offizielle Mitteilung und korrekt zugeordnete Antwort bei weiterhin deaktivierten Kontaktanfragen bestätigt. Manuelle Praxistests auf PC/Google Chrome bestätigt; iPhone-/Safari-Basisprüfung vom Betreiber positiv bestätigt. Weitere Moderationsprüfung, Betreiberverwaltung und vollständige mobile Funktionsprüfung noch offen. Öffentlicher Live-Schalter bleibt aus.

## Preview – Vorbereitung 1.4.2 (in Entwicklung, PR #85)

### Datenstruktur und Einstellungen
- Eine gemeinsame Material-Sammlung für Vaporizer-Material, E-Liquids, Tabakheater-Sticks, Zigarettenmarken, Joint-Mischungen und Bong-Material bleibt erhalten.
- Materialvorschläge werden nach Kategorie gefiltert; neue Materialien erhalten ihre Kategorie.
- Tagebucheinträge können eine kompakte Material-ID referenzieren und behalten den Namen als lesbare historische Momentaufnahme.
- Zentrales Einstellungsmenü mit Vaping-Konfiguration, Sprache, Design, Anmelde-/Kontobereich, Startanimation An/Aus und Profil-/Datenübersicht ergänzt.
- Kategorien lassen sich global ein- und ausblenden; vorhandene Einträge werden nicht gelöscht.
- Große Fotos und PDF-Anleitungen bleiben vorerst im bestehenden verschlüsselten Spielstand. Die getrennte Medienablage ist vorbereitet, aber noch nicht mit den Formularen aktiviert und benötigt einen privaten Supabase-Storage-Bucket samt RLS-Prüfung.

### Kommunikation und Sichtbarkeit
- Roadmap um eine rechtlich und plattformseitig zu prüfende Kommunikationsstrategie für Instagram/Facebook ergänzt.
- Es wurde noch kein öffentlicher Social-Media-Account angelegt und keine Werbung geschaltet.

## Alpha 1.3 – Release Candidate
**Stand: 21. November 2026**

### Konten und Cloud
- Registrierung und Anmeldung mit E-Mail-Adresse und Passwort.
- E-Mail-Bestätigung sowie Passwort-Zurücksetzen per E-Mail.
- Verschlüsselte Cloud-Spielstände mit AES-GCM und Synchronisierung zwischen Geräten.
- Wiederherstellungscode für den Zugriff auf neue verschlüsselte Cloud-Spielstände nach einem Passwort-Reset.
- Direkter Passwortwechsel mit Aktualisierung der clientseitigen Schlüsselhülle.
- Profilmenü und Speicherstatus für angemeldete Nutzer.

### Tagebuch und Datensicherung
- CSV-Import und -Export für Tagebucheinträge.
- Duplikaterkennung beim CSV-Import verbessert.
- Fehler bei der Erkennung des deutschen CSV-Spaltennamens „Gerät“ behoben.
- Duplikatvergleich berücksichtigt die exportierten Tagebuchfelder.
- JSON-Backup und Wiederherstellung für den vollständigen Spielstand.

### Oberfläche und Bedienung
- Deutsche und englische Benutzeroberfläche weiter vervollständigt.
- Englische Hilfesuche verbessert.
- Hilfebibliothek für Gast- und angemeldete Ansichten geprüft.
- Galerie- und Gerätebilder werden passend und ohne unerwünschten Beschnitt dargestellt.
- Profil-, Sprach- und Speicherfunktionen weiter geprüft.

### Sicherheit und Qualitätssicherung
- Supabase-Einrichtungsanleitung ergänzt und aus dem README verlinkt.
- Doppelte Deklarationen von Hilfsfunktionen in app.js entfernt.
- Supabase Row Level Security und nutzerbezogene Policies geprüft.
- Fremdschlüssel für Cloud-Spielstände und Löschweitergabe geprüft.
- Browser-Konfiguration auf versehentlich eingebundene geheime Supabase-Schlüssel geprüft.
- Synchronisierung zwischen iPhone und PC in beide Richtungen praktisch getestet.

### Status
Alpha 1.3 ist weiterhin ein **Release Candidate**. Die Preview ist die aktive Testumgebung. Die Produktionsversion wird erst nach Abschluss der offenen QA-Punkte und ausdrücklicher Freigabe aktualisiert.
