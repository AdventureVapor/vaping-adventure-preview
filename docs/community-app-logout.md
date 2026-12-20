# MVA Community – sichere App-Abmeldung 0.3

**Stand 20.12.2026 · Preview vorbereitet, echte Community deaktiviert.** PR [#208](https://github.com/AdventureVapor/vaping-adventure-preview/pull/208) nach vollständig grünem CI-Lauf [50664105324](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50664105324) gemergt (3958120). Die gemeinsame produktive Datenbank wurde nicht verändert; keine neuen Zugangsdaten im Repository.

## Verhalten

- Mit zukünftig aktivierter Community wird die wirkliche serverseitige Supabase-Abmeldung mittels `POST /auth/v1/logout?scope=local` nach einer bestätigten Cloud-Speicherung ausgeführt. Andere Sitzungen desselben Nutzers (z. B. andere Geräte) werden nicht abgemeldet.
- Normaler Logout stellt den zuvor vorhandenen lokalen Spielstand wieder her. Beim Wechsel in den lokalen Speichermodus wird wie bisher zuerst der aktuelle Cloud-Spielstand einschließlich portabler Medien lokal geschrieben und kontrolliert. Erst danach wird die Auth-Sitzung beendet.
- Während des asynchronen Übergangs schützt eine Fortschrittsanzeige die App gegen konkurrierende UI-Eingaben und Doppelauslösung. Identität/Sitzungsobjekt, Schlüssel und Datenstand werden kontrolliert; bei unerwarteten Änderungen bleibt der aktive Spielstand erhalten und es wird ein JSON-Backup empfohlen. Fehlgeschlagene Speicherung bricht den Übergang ab, ohne Auth-Widerruf.
- Beim Beginn der Abmeldung sowie bei einem Auth-Fehler werden Postfachinhalt, Entwürfe, Badge, Forum-Ziel und verspätete Ergebnisse sofort aus dem Community-UI-Kontext entfernt. Bei neuer Sitzung ist ausschließlich der eigene Postfachzugriff möglich; die Diary-Daten werden bei einer RPC-Auth-Ablehnung nicht gelöscht.
- Bei Offline-/Timeout-Fehlern wird keine vollständige Server-Abmeldung behauptet. Nach bestätigter Speicherung erscheint eine **ausdrückliche Wahl**, trotzdem nur lokal abzumelden (Server-Sitzung möglicherweise noch gültig) oder angemeldet zu bleiben; in diesem Fall bleibt das Postfach gesperrt. Abgelaufener Zugriffstoken darf einmal mittels Refresh erneuert werden. Ein explizites `session_not_found` wird als bereits beendete Sitzung erkannt, nicht eine beliebige 403-Antwort.
- Der Schalter `MVA_COMMUNITY_LIVE_ENABLED=false` bleibt fest im Quellcode. In der laufenden öffentlichen Preview gibt es deswegen keinen zusätzlichen serverseitigen Logout-Aufruf und keinen echten Postfachverkehr. Die bestehende Diary-Speicherlogik ist in diesem Zustand weiterhin aktiv; die zusätzliche Bindung an das exakte Sitzungsobjekt beim Speicherwechsel sowie HTTP-Status am Fehlerobjekt sind unabhängig davon zusätzliche Schutzinformationen.

## Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| App-Lifecycle-Modell mit originalen Funktionsausschnitten, simulierte Speicherung/DOM | **23/23** |
| Tatsächliche App-Oberfläche mit abgefangenen, synthetischen Auth-/REST-Antworten; kein Verkehr zu echtem Supabase | **9/9** |
| Tatsächlicher App-RPC-Adapter und Logout-Funktion gegen reales, isoliertes Supabase Auth/PostgREST, zwei synthetische Nutzer (Diary-Speicherung und DOM simuliert) | **6/6** |
| Bisherige Community-Demo-Modelle und Browserprüfungen | **39/39 + 34/34** |
| Bestehende GitHub-Cloud-, Medien-, Einstellungen-, Education- und übrige Regression | **erfolgreich** |

Reproduzierbar: [Modelltest](../tests/community-session-ui.test.js), [Browserregression](../tests/community-session-browser.test.js), [opt-in Real-Auth-Adaptertest](../tests/community-session-live.test.js). Der letzte Test verlangt eine separat erzeugte private JSON-Fixture-Datei (wie in [HTTP-Prüfung](community-http-test.md) beschrieben, nur A und B nötig) mit zwei bestätigten unterschiedlichen `example.invalid`-Testkonten im Projekt MVA Migration Test. Jedes Konto erhält genau eine synthetische offizielle Nachricht. Der Test verweigert jedes andere Projekt, lädt die echten App-Funktionen in einem isolierten Node-Kontext und berührt keine echten Diary-Daten. Beide Sitzungen nach dem Test abgemeldet, anschließend nur diese zwei Fixture-Konten per exakter ID/E-Mail gelöscht; bestätigt **0** Test-Auth-Konten, **0** Test-Sitzungen, **0** Test-Identitäten, **0** Zeilen in allen sechs Community-Tabellen; das einzelne bereits bestehende Testprojektkonto unverändert. Temporäre lokale Fixture-Datei entfernt.

## Vor Live-Freigabe noch offen

Die echte Auth-/App-Adapterabnahme und der vollständige Browser-Mock-Test sind zwei getrennte Prüfungen, kein vollständiger Browserlauf mit echter Diary-Cloud-Speicherung. Lokal konnte Chromium nicht heruntergeladen werden (HTTP 403); die Browserprüfungen wurden erfolgreich in GitHub Actions durchgeführt. Isolierte Browser-End-to-End-Abnahme einschließlich echten verschlüsselten Cloud-Spielstands, Kontaktanfragen über Forum per unveränderbarer ID, statusbasierte Kontaktpagination, Registrierungspräferenz, Betreiberoberfläche/Meldungen, Aufbewahrung/Datenschutzhinweise und Freigabe des Live-Schalters bleiben offen. Benötigt werden getrennte synthetische Konten und ein geeignetes, vom bisherigen Testprojekt sicher getrenntes bzw. darin isoliertes Test-Diary-Setup, keine produktiven Benutzer- oder Tagebuchdaten.
