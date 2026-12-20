# MVA Community – echte Auth-/HTTP-Prüfung

> **Nachtrag 20.12.2026:** Die Abmeldelücke auf Datenbankseite wurde im isolierten Testprojekt durch die aktive Sitzungsbindung behoben. Der gezielte echte HTTP-Test mit zwei Sessions (lokaler Auth-Logout) ist erfolgreich; der alte Token wird mit HTTP 403 abgewiesen. Aktuelle Details und verbleibende App-Freigabesperre: [Sitzungsbindung 0.2](community-session-security.md). Die nachfolgende Dokumentation beschreibt den ursprünglichen Befund vor dem Fix.

**20.12.2026 · ausschließlich MVA Migration Test.** Nicht für die gemeinsam verwendete Produktionsdatenbank ausführen. Der Live-Schalter der öffentlichen Preview bleibt aus. Die vorhandene Demo bleibt unverändert.

## Verfahren

Im isolierten Supabase-Projekt waren die sechs Community-Tabellen vor dem Test leer. Ein bereits vorhandenes Testprojekt-Auth-Konto wurde nicht verwendet. Drei eindeutig identifizierbare, bestätigte synthetische Auth-Konten mit zufälligen UUIDs, zufälligen Einmalpasswörtern und Adressen auf der reservierten Domain `example.invalid` wurden erzeugt; dazu E-Mail-Identitäten für den Passwort-Login. Es erfolgte kein E-Mail-Versand und keine Verwendung persönlicher MVA-Konten. Das privilegierte SQL-Provisionieren war ausschließlich für diese kurzlebigen Testfixtures bestimmt; die echte App darf daraus keinen Registrierungsweg ableiten.

Getestet wurde unmittelbar über das echte projektbezogene HTTPS-API-Gateway:
- `/auth/v1/token?grant_type=password`, `/auth/v1/user`, Refresh und Logout;
- `/rest/v1/rpc/mva_community` mit ausschließlich öffentlichem Publishable-Key und echten Benutzer-Access-Tokens;
- Negativprüfungen der privaten Schema-Exposition und Betreiber-RPCs als unprivilegierter Benutzer;
- serverseitiges Initialisieren ausschließlich synthetischer offizieller Nachrichten per SQL unter `service_role`. Keine Service-Schlüssel im Skript oder Client.

Das eigenständige [Python-Regressionstestskript](../tests/community-http.test.py) benötigt nur die Standardbibliothek und startet keine Tests automatisch in CI. Es lehnt jedes andere Zielprojekt ausdrücklich ab.

## Reproduktion (nur autorisierte Testprojekt-Verwaltung)

1. Drei **frische, bestätigte** synthetische Konten A, B und C mit unterschiedlichen IDs, Passwörtern und eindeutigen Nicknames im isolierten Projekt anlegen (vorzugsweise über das Admin-Create-User-API mit serverseitig geschützter Autorisierung). Kein Konto mit echten E-Mail-Adressen oder bestehenden Tagebuchdaten verwenden.
2. In einer privaten Datei außerhalb des Repositories (Dateirechte nur für den ausführenden Nutzer) das JSON-Objekt mit `url`, `apikey` (Publishable-Key), `accounts` ablegen. `accounts` enthält genau `A`, `B`, `C`, jeweils ein Objekt mit `id`, `email`, `password`, `nickname`. Keine Tokens oder Service-Schlüssel hinterlegen. Die Community-Profile der drei Testkonten müssen vor der Ausführung noch nicht existieren.
3. Über die offizielle serverseitige RPC als Service-Rolle eine synthetische Systemnachricht ohne Antwortfreigabe an A, B und C senden und eine zweite offizielle Einzelmitteilung mit Antwortfreigabe allein an A. Jeweils frische Batch-UUIDs. Nur diese drei Test-UUIDs explizit als Empfänger verwenden.
4. `python3 tests/community-http.test.py /privater/pfad/fixtures.json` ausführen. Das Skript meldet jeden Prüfungsschritt; keine Passwörter oder Zugriffstokens werden ausgegeben. Ein AssertionError stoppt den Test; Test-Sessions werden im finally-Block abgemeldet.
5. Die separat erzeugten Testkonten nach dem Lauf anhand der **exakten drei UUIDs und synthetischen E-Mail-Adressen** entfernen und prüfen, dass alle Test-Sessions und Test-Community-Daten entfernt sind. Keine globalen DELETE-/TRUNCATE-Operationen verwenden. Temporäre lokale Fixture-Datei sicher entfernen.

## Abgrenzung

Der Test prüft Backend-Authentifizierung und Benutzerberechtigungen einschließlich tatsächlichem HTTPS-Verkehr; er ersetzt nicht die Browser-Abnahme mit integrierter MVA-Cloud-Session. Vollständige Registrierung über E-Mail-Bestätigung, echte Mailbenachrichtigungen, Betreiber-UI und Freigabe des Live-Postfachs sind nicht Gegenstand dieses Tests.

## Ergebnis

**70 von 70 Funktions-/Berechtigungsassertionen bestanden; ein zusätzlicher beobachteter Sicherheitsbefund blockiert die Live-Freigabe.**

Der Lauf wurde nach 49 bestätigten Prüfungen durch eine unterbrochene Ausführungsumgebung beendet. Mit denselben drei Testkonten wurde der eindeutig überprüfte Zwischenstand (eine bestätigte Beziehung und je eine private Nachricht) erneut über echte Logins geladen; die Prüfungen 50–70 wurden fortgesetzt. Kein Neustart auf Produktionsdaten, keine doppelte Erzeugung der Rücknachricht. Auth-Sitzungen danach global abgemeldet.

| Prüfbereich | Ergebnis |
| --- | --- |
| Passwort-Login A/B/C, Tokenidentität, Refresh und Logout | Erfolgreich, mit nachstehendem zusätzlichen Sperrbefund |
| Anonyme/unerlaubte RPCs, direktes privates Schema | Zugriff verweigert |
| Standard-Privatsphäre, Suche ohne E-Mail, Opt-out, ausgehende Anfrage trotzdem möglich | Erfolgreich |
| Offene Anfragen, Bestätigung durch Empfänger, beidseitige Kontakte, Ablehnung, Wiederholungssperre | Erfolgreich |
| Echte Nachrichten A → B und B → A, kein Versand vor Bestätigung | Erfolgreich |
| Zwei parallele identische Sendewiederholungen | Genau eine Nachricht, gleiche UUID; geänderter Wiederholungsversuch abgewiesen |
| Fremdzugriff durch C auf Nachricht/ID/Löschung/Meldung | Kein Zugriff |
| Gelesen/ungelesen, freiwillige Lesebestätigung, unabhängige Löschung, Meldung | Erfolgreich |
| Blockieren, Entblockieren ohne Wiederherstellung der Beziehung | Erfolgreich |
| Offizielle Nachrichten ohne Profil und trotz Blockierung; optionale offizielle Antwort | Erfolgreich; normale Benutzer dürfen keine offiziellen RPCs aufrufen |
| Widerrufener Refresh-Token nach Logout | Widerruf bestätigt |
| Bereits ausgestellter Access-Token nach Logout | **HTTP 200 bei direktem Community-RPC – Freigabesperre** |

### Sicherheitsbefund: sofortige Abmeldesperre

Der alte, noch nicht abgelaufene Access-Token konnte nach erfolgreichem Logout noch den Community-RPC `counts` aufrufen (HTTP 200), obwohl der Refresh-Token nicht mehr nutzbar und die Auth-Session bereits entfernt war. Dies ist das dokumentierte Standardverhalten von JWT-basierten Supabase-Sitzungen, keine Freigabe für private Postfächer. [Supabase: User sessions – access tokens nach Logout](https://supabase.com/docs/guides/auth/sessions#how-to-ensure-an-access-token-jwt-cannot-be-used-after-a-user-signs-out). Das Regressionsskript wurde zur Vorbereitung des Fixes um eine abschließende strikte Assertion erweitert (HTTP 401/403 erwartet); diese würde im jetzt getesteten Stand scheitern.

Vor Freigabe: Community-RPC serverseitig an die aktive `session_id` für `auth.uid()` in `auth.sessions` binden, Fehler sicher übersetzen, den SQL-Rollback-Test an die neue Sitzungsprüfung anpassen und den echten Auth-/HTTP-Test erneut ausführen. Die bestehende Cloud-Tagebuchauthentifizierung dabei nicht ändern. Zusätzlich bleiben die echten MVA-Browser-Integrationstests, eindeutige Forum-ID-Auflösung, statusbasierte Kontaktpagination, Betreiberoberfläche und Aufbewahrung/Datenschutzhinweise offen.

### Bereinigung

Vor der Löschung: drei Testkonten, null zugehörige Auth-Sitzungen und eine synthetische offizielle Antwort bestätigt. Danach ausschließlich diese drei Testkonten über ihre exakten UUIDs und synthetischen E-Mail-Adressen entfernt. Kontrollabfrage: **0** Test-Auth-Konten, **0** Test-Identitäten, **0** Test-Sitzungen und **0** Zeilen in jeder der sechs Community-Tabellen. Das bereits vorher vorhandene einzelne Auth-Konto im Testprojekt blieb bestehen. Keine echten Konten/Nachrichten oder Daten der Hauptversion verändert. Normale technische Auth-Protokolle wurden nicht gelöscht.
