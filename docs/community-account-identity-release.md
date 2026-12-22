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
