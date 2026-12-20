# Community 0.3 — Forum, Mobilansicht und Verbindungsabbruch

**20.12.2026 — 44/44 Integrationsprüfungen erfolgreich, Live-Gate aus.** PR [#210](https://github.com/AdventureVapor/vaping-adventure-preview/pull/210), Merge `8f2b4f2`.

## Umsetzung

- Neue nur im lokalen CI-Stack angewendete SQL-Migration `supabase/community-drafts/20261220185500_mva_community_forum_author.sql`: Die serverseitige Kontaktauflösung verwendet ausschließlich die ID eines veröffentlichten Forumsthemas oder einer veröffentlichten Antwort unter einem freigegebenen Thema; der aktuelle Profilnickname und die bestätigte Autoren-ID werden serverseitig bestimmt. Sie prüft über die bestehende Sitzungsbindung gültige Auth-Sitzungen, Sichtbarkeit, Blockierungen und Kontaktdaten. Verwendet dieselbe Suchquote; keine beliebige Benutzer-ID als Einstieg. Die eigentliche Anfrage-/Sende-Berechtigung bleibt unverändert serverseitig erzwungen.
- Forum-Themen und Antworten werden bei aktivierter Community an die aktuelle Sitzung und Ansicht gebunden; alte Abfragen werden bei Seitenwechsel verworfen. Ein historischer Nickname führt nicht zu einem fremden Konto. Gäste und eigene Beiträge haben keinen Kontakt-Link.
- Mobil: 44 px Mindesthöhe für Betreff- und Forum-Nickname-Schaltflächen. Standarddialoge liegen jetzt über der sticky Kopfzeile; dadurch bleibt etwa der Registrierungsdialog zuverlässig bedienbar.
- Reproduzierbarer Test: `tests/community-auth-storage-e2e.test.js`, kurzlebiger lokaler Supabase-Stack, gepinnte CLI-Version 3.7.0. Zwei synthetische Auth-Konten und ein Gast, desktop- und 390-px-Chromium-Kontext. Echte Auth-/REST-/Postgres-Aufrufe; Verbindungsunterbrechung wird am Testtransport durch Abbruch der HTTP-Anfragen erzeugt, keine simulierten Auth-Antworten. Keine Internetanfragen an das gemeinsame Produktivprojekt und keine realen Benutzerkonten. Wegwerf-Stack nach Abschluss ohne Backup gestoppt.

## Prüfergebnisse

- [Finaler Integrationstest 50666966875](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50666966875): **44/44**, vollständig erfolgreich.
- [Finale Regressionen 50666966950](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50666966950): vollständig erfolgreich (einschließlich der bestehenden Cloud-, Education-, Community- und Registrierungsdialog-Tests).
- Erster Versuch stoppte vor der Ausführung am GitHub-API-Limit für die CLI-Version; Version daraufhin gepinnt. Zweiter Integrationslauf war bereits 44/44 grün, aber die allgemeine Regression fand die bestehende unsichere Dialogebene. CSS korrigiert und beide endgültigen Läufe erneut erfolgreich.

- PASS 1: real Auth and encrypted new cloud account
- PASS 2: legacy diary save is encrypted on real PostgREST
- PASS 3: grouped Preview runtime loads seven real encrypted groups
- PASS 4: real grouped write, encrypted entries and revision read-back
- PASS 5: account B cannot read A diary via RLS
- PASS 6: 390px mobile navigation and mailbox fit; tab touch targets at least 44px
- PASS 7: real forum topic stored pending with verified nickname
- PASS 8: unpublished topic cannot disclose contact through RPC
- PASS 9: approved reply under pending parent is not discoverable
- PASS 10: malformed and anonymous direct lookups rejected
- PASS 11: mobile forum links published post, not Auth user ID
- PASS 12: forum author opt-out disables incoming request
- PASS 13: mobile contact view fits without horizontal overflow
- PASS 14: real reply uses verified nickname and remains pending
- PASS 15: pending reply cannot disclose contact
- PASS 16: own forum author is not a contact action
- PASS 17: approved reply retains its historical display name
- PASS 18: old nickname resolves only to the same current author
- PASS 19: guest has no Forum contact links
- PASS 20: forum view refresh keeps the exact pending contact after rename
- PASS 21: opted-out A can send; pending contact cannot compose
- PASS 22: real backend denies message before consent
- PASS 23: accepted contact visible to both users
- PASS 24: real message delivered and read in mobile browser B
- PASS 25: mobile message detail and touch targets fit
- PASS 26: mobile inbox renders readable cards with 44px subject links
- PASS 27: reply delivered to browser A
- PASS 28: official MVA message reaches opted-out account
- PASS 29: profile logout clears private diary view and mailbox
- PASS 30: server rejects the previous JWT after real logout
- PASS 31: same browser can log in as B without seeing A diary or official mail
- PASS 32: A can reopen both encrypted diary entries
- PASS 33: A mailbox is restored after new authentication
- PASS 34: network lost at logout: cancel retains cloud diary, warns explicitly and locks session
- PASS 35: portable local copy remains verified after uncertain logout
- PASS 36: uncertain old JWT exists on server but UI is locked and badge hidden
- PASS 37: switch to local preserves diary and revokes community session
- PASS 38: verified IndexedDB local copy survives reload
- PASS 39: forum author lookup respects contact blocks
- PASS 40: blocked forum author cannot be contacted through UI
- PASS 41: full offline outage aborts sign-out before any unconfirmed save can be discarded
- PASS 42: explicit local-only logout clears UI but does not claim remote session revoked
- PASS 43: synthetic unconfirmed session is actually revoked in cleanup
- PASS 44: forum author RPC rejects revoked JWT

## Grenzen und nächste Freigabepunkte

- Automatisiert in Chromium (Mobilansicht bei 390 CSS-Pixeln), noch kein echtes iPhone-/Safari-Gerät, keine gehostete Live-Preview-Abnahme. Netzstörung am lokalen HTTP-Testtransport; kein physisches Mobilfunk-/WLAN-Experiment.
- Die Forum-Community-Zuordnung ist sicher an den Beitrag gebunden. Die bisherige Forum-Tabellen-API erlaubt im Grundschema jedoch direkte Schreibzugriffe mit frei gesetztem Anzeigenamen und breite Leserechte auf genehmigte Beiträge. Vor Live-Freigabe serverseitige Nickname-Integrität sowie angemessene Spalten/Freigaben für öffentliche und private Forum-Zugriffe prüfen; bei späteren privaten Forenbeiträgen muss auch die Kontaktauflösung deren Sichtbarkeitsregeln berücksichtigen. Keine neuen Vorgaben für die vorhandene Produktionsdatenbank umgesetzt.
- Neue SQL-Migration nur im lokalen CI-Stack angewendet; entfernte Test- sowie Produktionsdatenbank nicht verändert. Live-Gate `MVA_COMMUNITY_LIVE_ENABLED=false`. Abnahme der getrennten gehosteten Preview, Moderations-/Datenschutzprüfung und ausdrücklich freigegebener Rollout stehen aus.
