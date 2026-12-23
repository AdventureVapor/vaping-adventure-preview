# Postfach und Profilbild in der normalen Preview

Stand 23.12.2026. Die normale Preview und die Haupt-App verwenden dasselbe Supabase-Projekt. Die Test-App bleibt getrennt. Ihre Nachrichten, Kontakte, Bilder und Konten werden nicht kopiert.

## Vor der Freigabe

1. Im isolierten Projekt die vorgesehenen Schnittstellen mit zwei künstlichen Konten prüfen. Bestehende Testfunktionen sind keine Freigabe der gemeinsamen Datenbank.
2. Für die gemeinsame Datenbank Änderungen und Rückweg separat prüfen und freigeben. Direkte Tabellenzugriffe sperren. Jede Funktion muss Einladung, aktiven Sitzungsbezug, Benutzer-ID und Berechtigung selbst prüfen. Die Oberfläche allein schützt keine Daten.
3. Der Server leitet die Identität aus der angemeldeten Benutzer-ID ab. Nur den bestätigten Kontonickname verwenden. Änderungen und Namenskollisionen, fehlende Namen und reservierte Namen vor Aktivierung behandeln. Keine E-Mail als Ersatz. Kein automatisches öffentliches Profil bei der Anmeldung. Die Nutzung des öffentlichen Namens vor der ersten Aktivierung ausdrücklich bestätigen lassen.
4. Die erste Testgruppe braucht serverseitig gesetztes app_metadata.mva_community_preview = true. Nur für diese Konten und nach erfolgreicher Prüfung backendReady in community-account.js aktivieren und die Skriptversion erhöhen. Registrierung und Produktion bleiben gesonderte Entscheidungen.

## Vertrag für die Schnittstellen

- mva_community verwendet p_action und p_payload wie in community-app.js. profile liefert den kontogebundenen Namen. profile_set darf nur accept_requests und read_receipts ändern. Fremde Namen und IDs ablehnen. Offizielle Absender und Betreiberrechte serverseitig kontrollieren.
- mva_account_avatar verwendet dieselbe Sitzung. own, set und remove liefern jpeg und visibility. Erlaubte Werte sind private, contacts und community. Ohne Bild sind jpeg null und visibility private. JPEG serverseitig validieren. get erhält maximal 25 IDs und liefert nur erlaubte Bilder nach Benutzer-ID. Bei Sperre, Entzug oder fehlendem Bild kein JPEG zurückgeben.
- Postfach und Gerätebilder bleiben getrennt. Keine Übertragung von Tagebuchinhalten, Cloud-Schlüsseln oder Wiederherstellungscodes an Community-Funktionen.

## Abnahme und Rückweg

Automatisiert im Repository: node tests/normal-preview-community.test.js und node tests/combined-preview.test.js. Die Tests simulieren die Schnittstellen. Zusätzlich mit echten eingeladenen Testkonten prüfen: Namenswechsel, ungültige Namen, Bilder entfernen, Sichtbarkeiten, Blockierung, Kontaktanfragen, Nachrichten, offizieller Versand, Abmeldung bei Netzverlust und Kontowechsel. Daneben ein nicht eingeladenes Konto testen. Tagebuch mit Medien und Backup vor und nach dem Test vergleichen.

Bei Problemen Freigabe serverseitig zurücknehmen, Ansichten schließen, backendReady deaktivieren und neue Skriptversion ausliefern. Sperre mit noch vorhandener Sitzung prüfen. Keine Tabellen oder Tagebuchdaten löschen.
