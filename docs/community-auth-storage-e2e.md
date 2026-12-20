# Community: Echter Browser-, Auth- und Cloud-Praxistest

**20.12.2026 — bestanden, keine öffentliche Freischaltung**

PR [#209](https://github.com/AdventureVapor/vaping-adventure-preview/pull/209), Merge `9cadbc7`. [GitHub Actions – echter Integrationslauf 50665426160](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50665426160): Erfolg; [bisherige Regressionen 50665426084](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50665426084): Erfolg.

## Sicherheitsgrenze

- Separater, kurzlebiger lokaler Supabase-Stack auf dem GitHub-Runner: GoTrue, PostgREST und PostgreSQL laufen tatsächlich. Die Community-Entwürfe 0.1/0.2 und die Legacy-Schreibsperre aus dem Repository werden installiert; Tagebuch-Testtabellen, RLS und RPCs entsprechen der Struktur des separaten Testprojekts.
- Zwei ausschließlich synthetische, real angemeldete Auth-Konten mit Zufallspasswörtern. Service-Schlüssel bleibt im Node-Testprozess, nicht im Browser; alle Browser-Anfragen werden abgefangen und ausschließlich an Loopback (lokales HTTP oder Supabase) weitergeleitet. Community-Schalter wird allein in der geladenen Testkopie auf true gesetzt; Quellcode und öffentlich ausgelieferter Schalter bleiben false. Keine Live-API der öffentlichen Preview oder Main; keine realen Konten oder Daten.
- Für den Übergang von Legacy zu getrennten Gruppen werden die sieben Gruppen durch den echten Client-Adapter verschlüsselt initialisiert und der synthetische A-Account explizit nur im lokalen Auth-Backend umgestellt. Die tatsächliche Nutzer-Migrationsoberfläche ist nicht Teil dieses Tests.
- Der temporäre Stack wurde nach erfolgreichem Lauf gestoppt und ohne Backup verworfen. Das bereits bestehende separate Remote-Testprojekt wurde in diesem Schritt nur lesend auf seine leeren Tagebuchtabellen und Schema geprüft, nicht verändert.

## Ergebnisse (19/19)

- PASS 1: real Auth and encrypted new cloud account
- PASS 2: legacy diary save is encrypted on real PostgREST
- PASS 3: grouped Preview runtime loads seven real encrypted groups
- PASS 4: real grouped write, encrypted entries and revision read-back
- PASS 5: account B cannot read A diary via RLS
- PASS 6: A opt-out prevents incoming contact request
- PASS 7: opted-out A can send; pending contact cannot compose
- PASS 8: real backend denies message before consent
- PASS 9: accepted contact visible to both users
- PASS 10: real message delivered and read in browser B
- PASS 11: reply delivered to browser A
- PASS 12: official MVA message reaches opted-out account
- PASS 13: profile logout clears private diary view and mailbox
- PASS 14: server rejects the previous JWT after real logout
- PASS 15: same browser can log in as B without seeing A diary or official mail
- PASS 16: A can reopen both encrypted diary entries
- PASS 17: A mailbox is restored after new authentication
- PASS 18: switch to local preserves diary and revokes community session
- PASS 19: verified IndexedDB local copy survives reload

## Reproduzierbarkeit

- Workflow: `.github/workflows/community-auth-storage-e2e.yml`
- Test: `tests/community-auth-storage-e2e.test.js`
- Testschema: `tests/sql/mva-community-ci-storage.sql` (nur temporäre CI-DB; niemals gegen die gemeinsame Produktivdatenbank ausführen)

## Noch offen vor Freigabe

- Live-Preview-Abnahme mit getrennten Testkonten und isoliertem Backend, mobile/iPhone-Abnahme, Forum-Nickname-Pfad, fehlgeschlagene/offline Auth-Abmeldung mit tatsächlicher Netzunterbrechung sowie Rückfallplan; keine Aktivierung ohne Betreiberentscheidung.
- Die Meldungsinhalte sind serverseitig zugriffsgeschützt, aber nicht als Ende-zu-Ende-verschlüsselt zu bezeichnen. Das verschlüsselte Tagebuch ist davon getrennt. Datenschutz-/Moderations- und Aufbewahrungskonzept vor öffentlicher Freigabe prüfen.
