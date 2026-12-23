# Atomare Cloud-Schreibfreigabe – Sicherheitsentwurf (23.12.2026)

**Entwurf, nicht installiert.** Keine SQL-Ausführung, kein Zugriff auf Konten oder Spielstände. Der vorherige [Übernahme-/Rückwegplan](cloud-production-rollout-1.4.1.md) bleibt maßgeblich; die folgenden Regeln konkretisieren die vorgeschlagene Freigabestrategie.

## Nachvollzogener Ist-Zustand (Repository, keine Live-DB-Prüfung)

- `supabase/migrations/202612030001_guard_mva_legacy_writes.sql`, Blob `9674ab43e464476080278f80c0fbf8827703d14c`: prüft ausschließlich den Legacy-Sperrmarker.
- `supabase/migrations/202612080001_mva_restore_legacy_save.sql`, Blob `6aaaa588aed36b4e395ab3585c5454ea82f620a8`: prüft für Gruppen nur den Preview-Marker; Rückweg sperrt Kontenzeile und überprüft sieben Gruppenrevisionen und den Legacy-Ausgangsstand, entfernt beide Marker und schreibt den neuen verschlüsselten Snapshot in einer Transaktion.
- Beide Guard-Funktionen sehen aktuelle serverseitige Metadaten statt alter JWT-Claims. Der Kombination Preview=true, Legacy-Sperre=false steht aber nach diesen beiden Guard-Bedingungen kein Schutz gegen gleichzeitige Freigabe beider Schreibwege entgegen. Andere Berechtigungen/RPCs und installierte SQL-Versionen wurden hier nicht geprüft.

## Vorgeschlagenes Zielmodell (Datenbank muss autoritativ sein)

| Preview-Marker | Legacy-Sperre | Legacy schreiben | Gruppen schreiben |
|---|---|---|---|
| false/fehlend | false/fehlend | ja | nein |
| true | true | nein | ja |
| true | false/fehlend | nein | nein |
| false/fehlend | true | nein | nein |
| ungültiges Format (z.B. String, Zahl, explizites null) | beliebig | nein | nein |

Für ungültige Formate gilt der Stopp unabhängig davon, welcher Marker ungültig ist. Keine automatische Reparatur, keine Kontoumschaltung durch Client, keine Änderungen über user_editable metadata. Die Regel beschränkt nur die normalen Schreibwege; Autoren müssen Wiederherstellung, Passwortänderung, Schlüsselumschlag, Kontolöschung und Backups gesondert untersuchen. Nicht-migrierte Konten dürfen nicht versehentlich wegen alter Client-Versionen blockiert werden.

## Erstaktivierung und Rückweg – Bedingungen für eine spätere Implementierung

1. **Erstaktivierung:** Hilfsmedien und Recovery-Kopie vorab unabhängig prüfen, kein Umschalten dafür. Ein auth-gebundener serverseitiger Übergangs-RPC soll die Kontenzeile exklusiv sperren, aktuellen Legacy-Ausgangsstand und exakt 0/7 Gruppen prüfen, sieben verschlüsselte Gruppen mit Revision 1 anlegen und beide Marker gemeinsam setzen. Reihenfolge der Guard-Prüfungen muss die innertransaktionale Anlage erlauben; außerhalb der Transaktion darf der Zwischenstand nicht sichtbar sein.
2. **Konkurrierende Legacy-Schreibversuche:** Die Baseline muss unter der maßgeblichen Sperre erneut verglichen werden. Eine Änderung ist ein Konflikt, keine automatische Mischung. Direkte Altclient-DML kann bereits vor einem row-level Trigger eine Datenzeile sperren; der bestehende Kontenzeilen-Guard allein beweist daher keine konsistente Lock-Reihenfolge. Alle Eingänge (RPC, direkte DML, Übergang) auf Konten-/Datenzeilen-Lockreihenfolge prüfen und echte Zwei-Sitzungs-Tests durchführen. Keine Blindwiederholung nach Deadlock, Timeout oder Antwortverlust; erst unabhängiger Read-back.
3. **Rückweg:** Ausgangszustand muss konsistent auf Gruppen stehen. Alle 7 Revisionen und Legacy-Baseline prüfen, verschlüsselte Medien vollständig in den portablen Snapshot überführen, Snapshot schreiben und beide Marker atomar auf Legacy zurückstellen. Keine Gruppe/Objekte löschen; veraltete JWTs dürfen danach keine Gruppen schreiben. Client- und Auth-Refresh-Verhalten prüfen.
4. **Zugriffe:** Authentifizierung, Eigentümerbindung, RLS, RPC-EXECUTE-Rechte, SECURITY DEFINER mit restriktivem search_path, fehlende Kontenzeile, UPDATE mit Besitzerwechsel, direkte INSERT/UPDATE/DELETE; keine Abkürzung über service-role im Browser. Separate technische Freigabe für mögliche administrative Reparatur inkonsistenter Altmarker.

## Modelltest (kein PostgreSQL-Test)

`node tests/cloud-write-mode-proposal.test.cjs` – 36 Kombinationen aus fehlend/false/true/String/null/Zahl und 6 Übergangsszenarien bestanden. Das Modell simuliert nur die Entscheidung und fehlgeschlagene Übergänge; es implementiert keine Runtime, SQL-Sperren, Zugriffsrechte, Revisionskontrolle, Verschlüsselung oder Medienverifikation.

## Pflichtprüfungen im isolierten Migrationstestprojekt – noch offen

- Autoritative Metadatenformate, fehlende Kontenzeile, RLS und RPC-Rechte; alle vier Boolean-Paare und ungültige Marker; Altclient/alte JWTs; fremde Konto-ID.
- Zwei echte unabhängige DB-Sitzungen: Legacy-Schreiben vor/während Aktivierung; Gruppen-Schreiben vor/während Rückweg; gleichzeitige Aktivierungen und Rückwege; Lock-Reihenfolge/Deadlocks; Revisionen und Baseline konkurrierend ändern.
- Fehlerabsicht: Abbruch nach n von sieben Gruppen, RPC-Fehler, Netzwerkantwort verloren, ungültige Recovery-Kopie; Zustand und beide Marker bleiben konsistent oder Read-back führt zum Sicherheitsstopp.
- Synthetischer Spielstand mit Foto, Gerätebild, PDF, Backup, Schlüsselumschlag; Medien-Bytevergleich und unabhängiger verschlüsselter Read-back nach beiden Richtungen. Keine Produktivdaten.
- Technische Freigabe erst nach vollständiger isolierter Prüfung; kein neuer Gruppen-Schreibmodus in Produktion und keine Registrierung vor gesonderter Nutzerfreigabe.

Die vorhandenen SQL-Migrationen wurden nicht verändert. Der Modelltest ist keine Aussage darüber, welche Markerkombinationen reale Konten derzeit besitzen.


## PostgreSQL-Review und temporärer Test (23.12.2026)

- Read-only Katalogprüfung im Projekt **MVA Migration Test**: RLS auf mva_saves/mva_data/mva_qa_saves aktiv; mva_data hat den bisherigen Runtime-Trigger, mva_saves hat aktuell keinen eigenen Legacy-Guard; die Rücksicherungsfunktion wurde im geprüften öffentlichen Katalog nicht gefunden. Keine realen Konto-Marker oder Spielstände gelesen.
- [SQL-Reviewentwurf](../review/cloud-release/exclusive-write-guards.sql): Gemeinsame serverseitige Modusentscheidung, Sperre für uneindeutige/fehlerhafte Marker, Ablehnung fehlender Eigentümer und Besitzerwechsel. Standardmäßig ROLLBACK; nicht als Migration freigegeben.
- [Reproduzierbarer PostgreSQL-Test](../review/cloud-release/exclusive-write-guards-temp-test.sql): dieselbe Funktionslogik gegen temporäre Tabellen und synthetische UUIDs, 36 Modusfälle, 72 INSERT-Triggerfälle und 8 UPDATE/DELETE/Eigentümerprüfungen erfolgreich (116 Prüfungen). Erneuter Lauf ebenfalls erfolgreich.
- Nach ROLLBACK separat bestätigt: 0 neue öffentliche Kandidatenfunktionen, 0 persistente Testtabellen, Legacy-Trigger weiterhin 0, Gruppen-Trigger weiterhin 1. Keine produktiven Tabellen, Konten oder Daten geändert.
- Nicht getestet: echte zwei parallele Sessions, RLS-/Auth-Rollen, Kontolöschkaskaden, sichere atomare Erstaktivierung und Rücksicherung auf echten Tabellen, Recovery/Medien. Kein fertiger Produktionsschutz. Eigentümerwechsel wird vorsorglich blockiert; Auswirkung auf administrative Abläufe muss separat geprüft werden.


## Temporärer Transaktionsnachweis (23.12.2026)
- [Testskript](../review/cloud-release/atomic-transition-temp-test.sql) verwendet die Guard-Logik auf temporären Tabellen mit künstlichem Konto, sieben Gruppen und synthetischen Payloads. Zwei temporäre Transaktionsfunktionen demonstrieren die Reihenfolge: Kontenzeile sperren, Baseline/Revisionen prüfen, beide Marker gemeinsam ändern, Gruppen oder Legacy-Snapshot schreiben.
- 9/9 Fälle erfolgreich: Aktivierungs-Baseline-Konflikt, erzwungener Abbruch nach drei Gruppen, erfolgreiche Anlage aller sieben Gruppen, alter Legacy-Schreiber gesperrt, Revisionskonflikt beim Rückweg, erzwungener Rückwegabbruch nach Markerwechsel, erfolgreicher Rückweg mit 7/7 retained groups, alter Gruppenschreiber gesperrt, erneute Aktivierung bei vorhandenen Gruppen gesperrt.
- Kontrollabfrage nach ROLLBACK: keine Kandidatenfunktionen oder persistente Testtabellen, Legacy-Trigger weiterhin 0 und Gruppen-Trigger 1 im isolierten Projekt. Keine echten Konten, Auth-Claims, RLS-Rollen, Verschlüsselung oder Medien benutzt. Nur eine DB-Sitzung, keine Race-/Deadlock-Aussage. Das Testskript ist bewusst kein installierbarer Produktions-RPC.
- Nächste Pflichtprüfung: echte getrennte Sessions mit künstlichen Daten, Auth-Bindung und Berechtigungen, Alt-JWT, Kontolöschkaskaden, tatsächlicher verschlüsselter Medien-Rückweg. Vor Freigabe Umgang mit erhaltenen Gruppen beim erneuten Übergang explizit konzipieren.


## RLS- und Parallelitätsprüfung (23.12.2026)

- Read-only Katalogprüfung ausschließlich in **MVA Migration Test**: Eigentümerregeln für beide Tabellen sind permissiv, zusätzliche Einladung/Sitzungsregel ist auf beiden Tabellen RESTRICTIVE (AND). Legacy: SELECT/INSERT/UPDATE für Eigentümer; Gruppen zusätzlich DELETE. Der Batch-RPC ist SECURITY INVOKER, für authenticated ausführbar und für anon nicht; der Guard ist für beide Rollen nicht direkt ausführbar. Der reale Einladungstest prüft aktuelle Kontometadaten und eine zum Benutzer gehörige, nicht abgelaufene Auth-Sitzung, nicht allein JWT-Metadaten.
- Befund: Beide Tabellen weisen in diesem isolierten Projekt für anon und authenticated noch TRUNCATE, REFERENCES und TRIGGER als Tabellenprivilegien aus. PostgreSQL 17 Row-Level Security erfasst TRUNCATE und REFERENCES nicht (https://www.postgresql.org/docs/17/ddl-rowsecurity.html). Keine Aussage über Erreichbarkeit dieser SQL-Kommandos über die öffentliche REST-API; kein Produktionskatalog abgefragt. Für die spätere Freigabe Minimalrechte und effektive Rollenmitgliedschaften überprüfen, nicht benötigte Privilegien gezielt entziehen und abhängige Funktionen prüfen; keine Rechte im laufenden Projekt verändert.
- [RLS-Test mit getrenntem Fixture-Schema](../review/cloud-release/owner-session-rls-fixture.sql): tatsächliche PostgreSQL-Rollen authenticated/anon und auth.uid()/auth.jwt(), gespiegelte Eigentümer- und restriktive Einladungspolicies, künstliche Account-/Sessionzeilen statt auth.users/auth.sessions. 13/13 Szenarien bestanden (eigene Daten, fremde Daten/Änderungen, Besitzerwechsel, Legacy-DELETE, zwei eingeladene Identitäten, nicht eingeladen, abgelaufen, falsche/fehlende/ungültige Sitzung, altes Einladungsclaim, anon). Produktive valid_user-Funktion und echter GoTrue-Login nicht Bestandteil dieses Tests. Nach ROLLBACK Schema-Abwesenheit bestätigt.
- Reine Parallelitätsprobe: zwei unterschiedliche PostgreSQL-Backends gleichzeitig beobachtet; A hielt eine transaktionsgebundene Advisory-Sperre, B erhielt sie nicht, danach war sie wieder verfügbar.
- Zeilenkonflikttest mit eigens angelegtem, nicht öffentlich freigegebenem Schema und einer künstlichen Zeile: Aktivierung setzte beide Marker und erstellte 7/7 Gruppen; ursprünglicher Legacy-Snapshot blieb unverändert. Zwei Versuche, den zweiten konkurrierenden Writer zeitgleich zu beobachten (direkter Lock-Versuch, danach Polling pg_locks), endeten allerdings mit `concurrency_not_observed`. Daher **kein belegter paralleler Zeilenkonflikt und keine Rückweg-Konkurrenzprüfung**. Kein weiterer Blindversuch; benötigt zwei zuverlässig steuerbare DB-Sitzungen. Beide Test-Fixtures wurden explizit entfernt; Schema-Abwesenheit jeweils bestätigt. Kein echter Account oder Spielstand gelesen oder verändert.
- Nächste Schritte: Minimalrechte-Review, gezielte echte Zeilenkonflikte mit gesichertem Zweitsitzungs-Harness, tatsächliche RPC/RLS-Integration und verschlüsselter Medien-Rückweg. Produktionsfreigabe bleibt blockiert.
