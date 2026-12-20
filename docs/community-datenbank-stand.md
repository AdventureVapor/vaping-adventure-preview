# MVA Community – Datenbankgrundlage 0.1

> **Nachtrag 20.12.2026:** Die zweite Migration zur aktiven Sitzungsprüfung ist im getrennten Testprojekt angewendet. Das aktualisierte SQL-Testskript setzt beide Migrationen voraus und enthält 100 statt 89 Prüfungen. [Aktueller Sitzungsstand und Freigabesperre](community-session-security.md). Die nachfolgende Beschreibung dokumentiert die ursprüngliche Datenbankgrundlage 0.1.

**Stand 20.12.2026 – im isolierten Projekt MVA Migration Test angewendet und SQL-geprüft. Nicht für reguläre Benutzer freigegeben.** Das Hauptprojekt und die Datenbank der laufenden Preview wurden nicht verändert. Das Betreiber-Kontaktpostfach bleibt separat.

## Dateien

- [Geprüfte SQL-Grundlage](../supabase/community-drafts/20261220153013_mva_community_foundation.sql) – entspricht der im Testprojekt angewendeten Migration `20261220153013` / `mva_community_foundation`. Absichtlich außerhalb des automatisch erkennbaren Verzeichnisses `supabase/migrations`, um eine versehentliche produktive Ausführung zu vermeiden.
- [Aktuelles SQL-Sicherheitsprüfskript (100 Checks; ursprünglich 89)](../tests/sql/mva-community-foundation.test.sql) – ausschließlich im isolierten Testprojekt oder einem lokalen, passenden Test-Supabase mit Auth-Rollen ausführen. Transaktion mit Rollback; synthetische Auth-Konten und Nachrichten werden nicht dauerhaft angelegt.
- [Freigegebenes Konzept 0.3](community-nachrichten-konzept.md).
- [Roadmap](../roadmap.md).

## Schnittstelle für die nächste Frontend-Etappe

Aufruf als angemeldeter, bestätigter, nicht-anonymer Auth-Benutzer mittels `POST /rest/v1/rpc/mva_community` mit dem aktiven Benutzer-Bearer-Token und dem öffentlichen Supabase-Schlüssel (kein Service-Schlüssel). Body: `{"p_action":"profile","p_payload":{}}`. Die Identität wird serverseitig aus `auth.uid()` ermittelt; vom Client gesendete Absender-IDs werden nicht ausgewertet.

| Aktion | p_payload | Ergebnis |
| --- | --- | --- |
| profile | {} | Eigener Nickname (null bis Einrichtung) sowie Anfrage-, Lesebestätigungs- und E-Mail-Präferenzen (Standard false) |
| profile_set | nickname bei Ersteinrichtung; optional accept_requests, read_receipts, email_notifications (boolean) | Gespeichertes eigenes Profil; eindeutiger Nickname, keine MVA-Imitation |
| search | nickname (3–40 Zeichen, Präfix) | Max. 20 Benutzer, nur ID/Nickname/Anfragepräferenz/Status; keine E-Mails |
| request, accept, decline, withdraw, remove, block, unblock | user_id | Neuer Beziehungsstatus; keine Nachrichten vor Bestätigung |
| contacts, blocks | limit (max. 50), offset | Eigene Kontakte/eigene offene Anfragen bzw. eigene Blockierliste |
| counts | {} | unread (ungelesene eigene Nachrichten), incoming (offene empfangene Anfragen) |
| send | user_id, client_id (UUID), subject (1–120 Zeichen), body (1–5000 Zeichen) | Gesendete Nachrichten-ID. client_id für sicheren identischen Wiederholungsversuch beibehalten |
| inbox, sent | limit (max. 50), offset | Seitenweise Metadaten der eigenen Nachrichten; kein Textkörper |
| message | id | Eigene Nachricht mit Textkörper, empfangene Nachricht wird gelesen markiert |
| flag | id, operation: read / unread / delete | Gelesen-Status nur für Empfänger; eigene Löschung unabhängig von anderer Kopie |
| reply_official | id (offizielle Nachricht mit Freigabe), client_id, subject, body | Geschützte Antwort nur auf speziell freigegebene offizielle Einzelmitteilung |
| report_message | id, reason | Meldungs-ID; nur eigene sichtbare Nachrichten als Nachweis |
| report_user | user_id, reason | Meldungs-ID |

Statuswerte für UI: `incoming`, `outgoing`, `accepted`, `declined`, `withdrawn`, `removed`, `blocked`, `none`. Fehlercodes wie `MVA_AUTH_REQUIRED`, `MVA_CONTACT_UNAVAILABLE`, `MVA_NOT_CONTACT`, `MVA_REQUEST_COOLDOWN`, `MVA_RATE_LIMIT`, `MVA_NICKNAME_TAKEN`, `MVA_MESSAGE_NOT_FOUND`, `MVA_REPLY_NOT_ALLOWED` übersetzen und menschenverständlich darstellen. Offene Anfragen bleiben bis einer konkreten Aktion offen. Kontaktentfernung/Blockierung stoppt neuen Versand; vorherige Nachrichten bleiben im jeweiligen Postfach.

### Offizielle Nachrichten: getrennte serverseitige Schnittstellen

- `mva_community_official_send(p_batch,p_recipients,p_area,p_subject,p_body,p_allow_reply)`: ausschließlich Service-Rolle; explizite Empfänger-UUIDs (1–500 pro Aufruf), Bereich system/education/adventure, Antwortfreigabe nur bei Einzelempfänger. Wiederholbarkeit über batch UUID und Empfänger. Zustellung unabhängig von Kontaktanfragen, Blockierungen und Community-Profileinrichtung. Keine automatischen Rundsendungen.
- `mva_community_official_replies(p_limit,p_offset)`: ausschließlich Service-Rolle; nur offizielle Antworten, keine allgemeine Einsicht in private Nachrichten. Serverkomponente muss Betreiberautorisierung separat prüfen. Niemals Service-Schlüssel in HTML, JavaScript oder öffentliches Repository aufnehmen.

## Nachgewiesene Prüfungen

- SQL-Migration erfolgreich angewendet; alle sechs neuen Tabellen im nicht exponierten Schema `mva_community_private` haben RLS aktiviert, keine direkten SELECT-/INSERT-/UPDATE-/DELETE-Rechte für anon oder authenticated. Öffentliche RPC-Funktionen sind SECURITY INVOKER; geprüfter Definer-Code liegt im privaten Schema, mit festem leerem search_path und begrenzten EXECUTE-Rechten.
- **89/89 SQL-Assertions** am 20.12.2026 im isolierten Supabase-Projekt bestanden. Tests simulierten vier registrierte Benutzer und zwei nicht zugriffsberechtigte Auth-Konten durch temporäre, synthetische Test-Claims und Rollenwechsel.
- Negative Tests: Gast, anonyme/noch nicht bestätigte Anmeldung, Zugriff auf fremde Texte oder Löschung/Meldung, direkter Tabellenzugriff, Senden vor Kontaktbestätigung, selbst annehmen, Senden nach Entfernung/Sperre, Wiederholung nach Ablehnung, Name/Präferenzvalidierung, gefälschte Systemnachricht und unzulässige offizielle Antwort.
- Positive Tests: beidseitige Kontakte, optierter Aus-Status mit ausgehender Anfrage, Annahme/Ablehnung/Zurückziehen, unabhängige Postfachlöschung, Gelesen-/Ungelesen-Zähler, optionale Lesebestätigung, idempotenter Versand, Meldungen, offizielle Nachrichten ohne Community-Profil und bei ausgeschalteten Anfragen, freigegebene Antwort an offizielle Einzelmitteilung.
- Ratenlimit exemplarisch durch saturierte Suchquote geprüft. Nach explizitem ROLLBACK separat bestätigt: **0** synthetische Auth-Konten, **0** Zeilen in jeder der sechs Community-Tabellen; separates Betreiber-Testpostfach weiterhin 1 vorhandene Nachricht (nicht geändert).
- Supabase Security Advisor: für Community-Tabellen nur INFO [RLS ohne Policies](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy) – beabsichtigt, da direkter Tabellenzugriff vollständig verweigert wird. Performance Advisor: [noch unbenutzte Indizes](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index) bei leeren Testtabellen; Lastverhalten noch nicht bewertet. Bestehende, nicht zur Community gehörige Hinweise (öffentliche rls_auto_enable-Funktion, fehlender Schutz gegen kompromittierte Passwörter, bestehende RLS-Performance) wurden nicht geändert. Diese separat prüfen.

## Entscheidungen und Grenzen vor dem Release

- Nicknames 3–40 Zeichen, Buchstaben/Ziffern, Leerzeichen, Punkt, Unterstrich, Bindestrich; Präfix MVA für offizielle Kanäle reserviert. Noch mit bestehender Registrierung synchronisieren, keine privaten E-Mail-Fallbacks. Bestehende Konten entscheiden ausdrücklich, ob sie auffindbares Community-Profil aktivieren und Anfragen erlauben.
- 24 Stunden erneute Anfrage-Sperre nach Ablehnung, Rückzug oder Entfernung (Schutz vor Belästigung). Limits: 20 neue Anfragen/Tag, 100 Nachrichten/Stunde, 120 Suchen/Stunde, 20 Profiländerungen/Stunde, 10 Meldungen/Tag pro Nutzer; vor Release bewerten, insbesondere zusätzliche IP-/Fehlversuchs- und Lastbegrenzung. Alte Quotenzähler brauchen eine Aufbewahrungs-/Bereinigungsroutine.
- Versand und Statuswechsel pro Kontopaar durch Transaktionssperren serialisiert. Gleichzeitige reale HTTP-Anfragen, Wiederholungen nach Netzfehler und PostgREST-Exposition noch separat testen. Die SQL-Rollen- und Claim-Simulation ersetzt keine echte E-Mail-Login-/Session-/Logout-Abnahme.
- Die E-Mail-Einstellung ist derzeit nur ein Datenfeld; noch keine E-Mail-Zustellung. Moderationsoberfläche, Aufbewahrung/Löschfristen, Kontolöschungsfolgen, Session-Widerruf, rechtliche Informationen und Betreiberautorisierung für offizielle Nachrichten sind vor echter Nutzung festzulegen. Nachrichtentexte werden serverseitig gespeichert, nicht Ende-zu-Ende-verschlüsselt; nicht in Tagebuch-Backups aufnehmen.
- Datenbankgrundlage ist erst die Backend-Etappe. Die App hat noch keinen Nachrichten-Menüpunkt, keine Kontaktanfrage-Schnittstelle, keine Registrierungsänderung, keine offiziellen MVA-Mitteilungen im normalen Betrieb und keine Betreiberoberfläche.
- Nächste Etappe: separat entwickeltes, zunächst deaktiviertes DE/EN/FR-Frontend einschließlich Einstellungen, Kontaktsuche und Forum-Integration; echte HTTP-/Browser-Abnahme mit isolierten Testkonten. Erst danach kontrollierte Entscheidung über das gemeinsame Supabase-Projekt und Freischaltung in der öffentlichen Preview. Produktion bleibt bis dahin unverändert.
