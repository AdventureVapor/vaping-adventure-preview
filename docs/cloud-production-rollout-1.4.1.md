# Alpha 1.4.1 – Cloud-Übernahme und Rückweg (22.12.2026)

**Entwurf, kein Produktionsauftrag.** Keine Backend-Freigabe, keine Kontoänderung, kein Zugriff auf echte Spielstände und keine Migration in dieser Arbeitsrunde. Produktionsregistrierung bleibt gesperrt.

## Vorhandene Architektur und Konfigurationsrisiko

Aus `app.js` (Preview), `supabase/migrations/202612030001_guard_mva_legacy_writes.sql`, `supabase/migrations/202612080001_mva_restore_legacy_save.sql` und dem [Erstmigrations-Runbook](legacy-account-first-migration-runbook.md) lesend ermittelt. SQL-Quelltext ist kein neuer Nachweis der tatsächlich installierten Serverversion.

- Legacy: verschlüsselter vollständiger Snapshot in `mva_saves`. Gruppen: sieben einzeln verschlüsselte Bereiche in `mva_data` plus privater verschlüsselter Medienspeicher; der alte Snapshot bleibt u.a. für den Schlüsselumschlag relevant.
- Der Client aktiviert den Gruppen-Runtime ausschließlich am HTTPS-Preview-Pfad und bei `app_metadata.mva_preview_runtime === true`. `mva_legacy_writes_blocked === true` wird separat geprüft.
- Der Legacy-Trigger verweigert Schreiben bei Legacy-Sperrmarker; der Gruppen-Trigger erlaubt Schreiben bei Preview-Marker. Andere Rechte (RLS, Sitzung, Revision, RPC) sind hier nicht mitbewertet.
- **Freigabesperre:** Bei Preview-Marker=true und Legacy-Sperrmarker=false können beide Speicherwege nach diesen beiden Triggern gleichzeitig schreiben. Ob ein reales Konto diese Kombination besitzt, wurde nicht abgefragt. Keine automatische Marker-Korrektur oder Freischaltung.
- Bei beiden Markern true blockiert der derzeitige Preview-Client außerhalb des Preview-Pfads die Cloud-Nutzung (statt auf Legacy zurückzufallen). Ein älterer Produktionsclient kann gegebenenfalls noch den veralteten Legacy-Snapshot lesen, darf bei wirksamem Legacy-Guard aber nicht schreiben. Alte Clients/Cache-Versionen und Fehlermeldungen ausdrücklich testen.

## Simulierte Gate-Matrix (tatsächliche Preview-Clientfunktionen, synthetische Metadaten)

| Umgebung | Preview-Marker | Legacy-Sperre | Client-Modus |
|---|---|---|---|
| Preview HTTPS | false | false | Legacy |
| Preview HTTPS | false | true | Abbruch |
| Preview HTTPS | true | false | Gruppen |
| Preview HTTPS | true | true | Gruppen |
| Produktion HTTPS | false | false | Legacy |
| Produktion HTTPS | false | true | Abbruch |
| Produktion HTTPS | true | false | Legacy |
| Produktion HTTPS | true | true | Abbruch |
| fremder Origin | false | false | Legacy |
| fremder Origin | false | true | Abbruch |
| fremder Origin | true | false | Legacy |
| fremder Origin | true | true | Abbruch |
| lokal | false | false | Legacy |
| lokal | false | true | Abbruch |
| lokal | true | false | Legacy |
| lokal | true | true | Abbruch |

16/16 beobachtete Fälle entsprechen dem vorhandenen Code, **nicht** der Freigabe einer gefährlichen Marker-Kombination. Backend-Effekte nur aus SQL abgeleitet, nicht erneut live ausgeführt.

## Medien-Session-Härtung in Preview

Ein bereits gestarteter Cloud-Storage-Aufruf nutzte nach einer asynchronen Antwort bisher teilweise die globale aktuelle Sitzung für Token-Erneuerung und Retry. Bei Ab-/Anmeldung oder Kontowechsel konnte die falsche Sitzung betroffen sein.

- [Änderung](https://github.com/AdventureVapor/vaping-adventure-preview/commit/12f5f1b79fd85e374d4c979fcfda4db8a400839d): an auslösende Session und Schlüssel binden; Kontext vor und nach Medienrequest und Token-Erneuerung prüfen; verspätete Antwort nach Kontowechsel ablehnen; veralteten Refresh nicht über einen schon erneuerten Token schreiben; Resolver-Cache an konkretes Session-/Schlüsselobjekt koppeln. Kein neues Speicherformat, keine Migration, keine Backend-Änderung.
- 10/10 synthetische Medien-Tests erfolgreich, darunter Kontowechsel vor Antwort, während Refresh/JSON, alter Resolver, erneute Anmeldung desselben Nutzers, Schlüsselwechsel und konkurrierender Refresh. Test `tests/cloud-release-session-guard.test.cjs` extrahiert die tatsächlichen Funktionen aus `app.js`. Lokaler Test gegen exakt extrahierten Funktionscode, Syntax und GitHub-Read-back erfolgreich. CI zusätzlich eingerichtet; Live-Browsertest und echter Medien-Rückweg weiterhin offen.

## Empfohlene Freigabereihenfolge (noch nicht ausführen)

1. **Kandidaten einfrieren:** Produktionskonfiguration/SEO behalten, genaue App- und Dateiversion, serverseitige Migrationsversion und Zugriffsregeln lesend verifizieren. Für nicht migrierte Konten Legacy-Pfad unverändert; keine pauschale Aktivierung des Gruppen-Runtime.
2. **Isolierte Gate-Implementierung konzipieren:** stabilen produktionsfähigen Runtime-Modus erst nach ausdrücklicher Freigabe. Zwei Schreibwege pro Konto dürfen zu keinem Zeitpunkt parallel offen sein. Inkonsistente Marker als Fehler behandeln; autoritative Übergänge serverseitig unter Kontosperre atomar und versionsgebunden prüfen. Keine reine Frontend-Pfadänderung. Erstinitialisierung separat so gestalten, dass Aufbau und Aktivierung nicht das Legacy-Schreiben und gruppierte Schreiben gleichzeitig freigeben. Direkte RPC-/Trigger- und RLS-Tests für stale JWT und zwei Geräte erforderlich.
3. **Isoliertes End-to-End:** künstliches Testkonto mit Legacy-Snapshot, Eintrag, Foto und PDF, Export und unabhängig verifizierter verschlüsselter Recovery-Kopie. Frische Baseline, 0/7-Voraussetzung bei Erstmigration, SHA-256-/Bytevergleich der Medien, atomarer 7-Gruppen-Batch, 7/7 unabhängiges Read-back. Test der gültigen und ungültigen Markerpaare einschließlich alter Clients, Passwortwechsel/Recovery-Codes, Reconnect, Unterbrechung und verspäteter Medienantwort. Kein produktives Konto verwenden.
4. **Rückweg:** neuere Gruppen und Medien vollständig in portablen Legacy-Snapshot überführen, aktuelle Revisionswerte/Baseline unter atomarer Rücksicherung vergleichen, Marker gemeinsam entfernen, alten Client neu authentifizieren und neuen Legacy-Stand samt Foto/PDF bytegenau prüfen. Kein Medienobjekt/keine Gruppen ungeprüft löschen. Alte Sitzungen dürfen nach Rollback nicht mehr in Gruppen schreiben.
5. **Betreiberabnahme am PC:** Testkonto 2 für Schritt 12, Cloud-Speichern, Wiederanmeldung/Reload, Synchronisierung und Backup; private Originaldaten nicht für Testzwecke verwenden.
6. **Erst nach separater Freigabe:** genau einen zugelassenen Pilot-Account migrieren, Read-back und Rückweg nachweisen; dann ggf. stufenweise weitere Konten. Keine Massenmigration; keine Registrierung vor expliziter Releasefreigabe. Wenn Pflichtnachweise fehlen, bleibt die neue Cloud-Nutzung exklusiv in der Preview und die Freigabe der Hauptversion entsprechend blockiert.

## Stop-Kriterien
- Fehlende/abweichende Konto-ID, unvollständige Gruppen, abweichende Revisionen oder Medienbytes, unklare Netzwerkantwort, falsche Marker, Kopie nicht unabhängig lesbar, fehlende Produktions-/Rollback-Freigabe.
- Jeder Stop sperrt weitere Schreibversuche bis zum Read-back und zur Entscheidung. Keine automatische Mischung zweier Spielstände, kein stilles Umschalten auf Legacy, kein erneuter Upload bei unbestätigter Speicherung.

**Entscheidung noch offen:** Produktionsfähige, serverseitig atomare Markerstrategie und Freigabeumfang. Das Weihnachtsziel ersetzt keinen Sicherheitsnachweis.
