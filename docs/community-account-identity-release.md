# Zentrale Community-Kontodaten · Release-Vertrag (Entwurf 22.12.2026)

Ziel: Der Nickname stammt ausschließlich aus der Registrierung bzw. Einstellungen → Kontodaten. Das freiwillige Profilbild wird ebenfalls dort verwaltet. Das Postfach hat kein eigenes Namensfeld mehr; die isolierte bisherige Testseite bleibt unverändert. **Der Live-Schalter ist aus.** Die nachstehenden RPCs sind Schnittstellenanforderungen, keine bereits verfügbaren Produktionsfunktionen.

## Frontend im Entwurfs-PR #216

- Nachrichten-Privatsphäre zeigt den serverbestätigten Nickname als Text, mit Link zu Einstellungen; übermittelt bei Privatsphäre-Änderungen ausschließlich zwei boolesche Einstellungen. Alte Test-/Demo-Oberfläche bleibt kompatibel.
- Vor Öffnen des Postfachs wird die Account-Identität bestätigt. Keine Rückfalllogik auf einen beliebigen Staging-Nickname, eine E-Mail oder einen Klarnamen. Bei fehlender Bestätigung bleibt das Postfach gesperrt.
- Kontodaten enthalten hinter dem bestehenden Live-Schalter einen Avatar-Editor für JPEG/PNG/WebP (max. 5 MB Eingabe, 128 × 128 px JPEG-Vorschau). Drei Sichtbarkeiten; entfernen; Rückmeldung erst nach bestätigter Serverantwort. Beim Verlassen/Kontowechsel aufräumen. Nachrichten und Kontaktlisten erhalten Bilder über eine kontogebundene API; bei fehlender Freigabe Initialen statt Bild. Kein Staging-Endpunkt im App-Adapter.
- Forum-Avatar-Anzeige und historische Nickname-Anzeige sind noch separat zu integrieren und prüfen.

## Serverseitiger Vertrag – noch nicht umgesetzt

Die bestehende RPC `mva_community` benötigt die neuen Aktionen `account_profile` (lesen) und `account_profile_set` (Privatsphäre). Antwort: `{user_id, identity_source:"account", nickname, active, accept_requests, read_receipts}`. Die zweite Aktion akzeptiert nur die zwei booleschen Einstellungen; insbesondere keinen Nickname, keine Ziel-ID, keinen Adminstatus. Vor jeder Aktion Auth-Konto und aktive Sitzung serverseitig prüfen.

- Nickname aus der aktuellen eigenen Registrierungs-/Kontodatenquelle ableiten, nicht aus einem vom Client mitgeschickten Namen und nicht aus veralteten JWT-Claims. Benutzereditierbare Profilmetadaten sind **keine Autorisierungsquelle**. Validierung (Länge, Zeichensatz, reservierte Namen), Normalisierung und atomare Eindeutigkeitsprüfung serverseitig. Bestehende Konten ohne gültigen Nickname erhalten eine verständliche Aufforderung zur Korrektur in Einstellungen. Bei Konflikten keine stillschweigende Namensübernahme oder Fremdprofiländerung.
- Eindeutigkeit der zentralen Namensquelle auch bei direkter Auth-Metadatenänderung sowie gleichzeitigen Registrierungen/Änderungen prüfen. Nicht allein auf Frontend-Checks oder nachgelagerte Synchronisierung vertrauen. Konkrete sichere Schreibarchitektur vor produktiver Migration entscheiden; keine inkompatible bestehende Registrierung erzwingen.
- `active` unterscheidet aktive Community-Profile von noch nicht freigegebenen Profilen. Das Lesen darf nicht stillschweigend einen öffentlich auffindbaren Nutzer anlegen. Fehlende Freigabe/Identität serverseitig für Kontakte, Senden und Forum berücksichtigen. Autorisierung bleibt an die unveränderliche Auth-ID gebunden. Keine privaten Registrierungsfelder in Community-Antworten.
- Avatar-RPC `mva_community_avatar`: `own`, `set`, `remove`, `get` (max. 25 IDs). Besitzer ausschließlich aus geprüfter Sitzung ableiten. Strenge Bildformat-/Größenprüfung, private Datenhaltung; Sichtbarkeit/Blockierung serverseitig prüfen; keine direkt lesbaren öffentlichen Medien-URLs. `get` liefert ausschließlich freigegebene Bilder in einer Zuordnung ID → JPEG-Base64, nicht freigegebene Einträge fehlen. Keine Rechtevergabe aus Benutzer-Metadaten. Keine Datei-/Bildinhalte im Diary-Backup.
- Bestehende Staging-RPCs und deren Einladungsprüfung nicht entfernen. Produktionsmigration erst nach vollständiger isolierter Regression, rechtlicher Freigabe und ausdrücklicher Genehmigung. Keine bestehende Datenbank wurde durch diesen Entwurf geändert.

## Abnahme vor Freigabe

- Zwei isolierte Testkonten: Registrierung/namensgleiche Kollision, Änderung in Einstellungen, erneute Anmeldung, direkte manipulierte API-Aufrufe, getrennte Konten, alte Sitzungen, Blockierungen und fehlender Nickname.
- Avatar: Upload/Änderung/Löschen, alle drei Sichtbarkeiten, Blockierung, Netzabbruch, Kontowechsel, keine Bildreste im DOM und keine privaten Medien in Backup; Nachrichten/Kontakte/Forum; DE/EN/FR und iPhone/Desktop.
- Vollständige bestehende Cloud-, Community-, Browser- und Logout-Regression aktualisieren und am endgültigen Commit ausführen; bisherige Mocks für alte Profil-RPC gezielt an den neuen Vertrag anpassen, nicht Sicherheitsassertions entfernen.
- Status: Frontend-Syntax und 19 isolierte Modellassertions mit simulierten Adapter-/UI-Antworten bestanden. Kein realer RPC-, Upload-, Browser- oder Datenbanktest dieses Entwurfs. Live-Schalter muss bis zur Abnahme aus bleiben.

## Isolierter SQL-Machbarkeitsnachweis (22.12.2026)

Im Projekt **MVA Migration Test** wurde eine temporäre Variante mit drei ausschließlich künstlichen Nutzer-/Sitzungspaaren geprüft. Ein direkter Index auf `auth.users` ist für die Projektrolle nicht zulässig. Der erfolgreiche Entwurf nutzt stattdessen eine private RLS-geschützte Namensregistrierung mit atomar eindeutigem normalisiertem Nickname und Auth-Metadaten-Trigger, ausschließlich für serverseitig gekennzeichnete Testkonten. Die bestehenden Konten erhalten keine Änderungen; die öffentlichen Staging-Schnittstellen werden im Test nur innerhalb derselben Transaktion ergänzt. Keine Freigabe über editorseitig änderbare Metadaten.

**23 SQL-Assertions bestanden:** Namenskonflikt (Groß-/Kleinschreibung), reservierter Name, rein lesendes eigenes Profil ohne Aktivierung, abgelehnte inaktive Benutzung, manipulierte Profil-Payload, Aktivierung, Sperre des alten Nickname-Setters (auch direkt im Dispatcher), getrennte Konten, fehlender Name, fremde Sitzung, Änderung des Namens mit synchronisiertem Profil, Schutz vor Namensentfernung, Profilbild-Standard/privat, ausstehender Kontakt, bestätigter Kontakt, Community-Sichtbarkeit, Blockade, Löschen und inaktives Bildkonto. Die Bildprüfung war eine Zugriffsprüfung mit synthetischem Formatmarker, kein tatsächliches JPEG-Decoding.

Vollständig zurückgerollt und unabhängig geprüft: fünf ursprünglich bestehende Konten, keine POC-Konten oder -Sitzungen, keine temporäre Namensregistrierung, kein Trigger, keine neue Avatar-RPC; ursprünglicher Nachrichten-Dispatcher wiederhergestellt. Kein Produktionszugriff. Reproduzierbares [Rollback-Skript](../tests/sql/community-account-profile-poc-rollback.sql), nicht als Migration ausführen.

**Weiterhin offen:** dauerhafte isolierte Deployment-Variante mit striktem Ausschluss der Legacy-Namenspfade und Kollisionen mit bisherigen Staging-Profilen, Freigabe-/Widerrufsverhalten, Konkurrenz-/HTTP- und echte Bildformat-/Browser-Tests, Prüfung aller Registrierungs- und Einstellungswege für bereits existierende Konten. Noch keine produktive Migration; der Live-Schalter bleibt aus.

## Dauerhafte, getrennte Account-Staging-Anbindung (22.12.2026)

Migration `20261222111127_mva_account_stage_identity_avatar` ausschließlich in **MVA Migration Test** installiert. Im Gegensatz zum vorherigen POC bleiben die bestehenden Nachrichten-/Avatar-Endpunkte und Tabellen für Legacy-Staging unverändert. Neue private RLS-Tabellen für reservierte Nicknames, Profilpräferenzen und Bilder; keine direkten Tabellenrechte für anon/authenticated. Neue RPCs: `mva_account_stage_profile`, `mva_account_stage_avatar`; nur aktuell aktive Sessions ausdrücklich serverseitig eingeladener Account-Staging-Konten (Flag `mva_account_stage`, keine gleichzeitige Legacy-Community-Einladung). Alte Testkonten bekommen keinen Zugriff, neue Konten bekommen keinen Zugriff auf die Legacy-Community. Das bestehende App-Frontend erwartet andere letztendliche RPC-Namen; die neuen Test-RPCs werden daher **noch nicht** in der Live-App verwendet.

Der Auth-Metadaten-Trigger arbeitet nur bei markierten Konten, synchronisiert den Nickname atomar mit der separaten Namensregistrierung und entfernt die eigenen Test-Profildaten bei Widerruf der Einladung. Namenskonflikte werden durch einen eindeutigen Index in der privaten Tabelle verhindert. Bei Freigabe auf Produktion sind globale Bestandsnamen/Kollisionen und die endgültige Migration noch separat zu prüfen.

Profilbilder: serverseitige strukturelle JPEG-Validierung (128 × 128 px, begrenzte Länge, zulässige Headersegmente, SOI/EOI), kein vollständiger JPEG-Decoder; EXIF/COM und reiner Formatmarker werden abgelehnt. Kontakt-/Blockierprüfung nutzt vorhandene Beziehungsdaten ausschließlich für ausdrücklich eingeladene Account-Staging-Konten. Testkontakte wurden als künstliche SQL-Fixtures angelegt, nicht durch eine neue Kontaktoberfläche.

**31 SQL-Assertions** vor Installation und nach Installation vollständig bestanden, inklusive einer mit Pillow erzeugten echten einfarbigen 128 × 128-JPEG-Datei (884 Bytes) und exaktem Base64-Read-back. Testtransaktionen zurückgerollt. Unabhängige Nachprüfung: fünf ursprüngliche Auth-Konten, null neue Einladungen/Name/Profile/Bilder; drei geschützte Tabellen, auth-RPC ausführbar, beide anon-RPCs gesperrt. Security Advisor meldet beabsichtigtes RLS ohne Policies (direkter Clientzugriff ist ausgeschlossen). Keine Produktion berührt.

SQL: [installierte Migration](../tests/sql/20261222111127_mva_account_stage_identity_avatar.sql) und [Rollback-Regressionsskript](../tests/sql/community-account-stage-regression.sql). Keine automatisierte Ausführung dieser Dateien gegen Produktion.

**Nächster Schritt:** separate Kontodaten-Staging-Oberfläche mit denselben UI-Komponenten, gezielt neue synthetische Auth-Konten einladen, echter HTTPS-/Browser-Login, Bild-Upload/Änderung/Löschen und Kontowechsel prüfen; danach vollständige Integration der Community und Forum-Anzeige. Die vollständige Browserprüfung und Produktionsfreigabe sind weiterhin offen.
