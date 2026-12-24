# Alpha 1.4.1 – Cloud-Übernahme und Rückweg (22.12.2026)

**Entwurf, kein Produktionsauftrag.** Keine Backend-Freigabe, keine Kontoänderung, kein Zugriff auf echte Spielstände und keine Migration in dieser Arbeitsrunde. Produktionsregistrierung bleibt gesperrt.

## Vorhandene Architektur und Konfigurationsrisiko

Aus `app.js` (Preview), `supabase/migrations/202612030001_guard_mva_legacy_writes.sql`, `supabase/migrations/202612080001_mva_restore_legacy_save.sql` und dem [Erstmigrations-Runbook](legacy-account-first-migration-runbook.md) lesend ermittelt. SQL-Quelltext ist kein neuer Nachweis der tatsächlich installierten Serverversion.

- Legacy: verschlüsselter vollständiger Snapshot in `mva_saves`. Gruppen: sieben einzeln verschlüsselte Bereiche in `mva_data` plus privater verschlüsselter Medienspeicher; der alte Snapshot bleibt u.a. für den Schlüsselumschlag relevant.
- Der Client aktiviert den Gruppen-Runtime ausschließlich am HTTPS-Preview-Pfad und bei `app_metadata.mva_preview_runtime === true`. `mva_legacy_writes_blocked === true` wird separat geprüft.
- Der Legacy-Trigger verweigert Schreiben bei Legacy-Sperrmarker; der Gruppen-Trigger erlaubt Schreiben bei Preview-Marker. Andere Rechte (RLS, Sitzung, Revision, RPC) sind hier nicht mitbewertet.
- **Freigabesperre:** Bei Preview-Marker=true und Legacy-Sperrmarker=false können beide Speicherwege nach diesen beiden Triggern gleichzeitig schreiben. Die spätere Read-only-Inventur vom 24.12.2026 bestätigte drei betroffene Konten (siehe Nachtrag). Keine automatische Marker-Korrektur oder Freischaltung.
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

## Nachtrag 24.12.2026 – echte Migrations-/Rückwegprüfung und Produktions-Preflight

**Keine Produktionsfreigabe.** Beide Review-Kandidaten wurden im isolierten Supabase-Projekt MVA Migration Test innerhalb einer vollständig zurückgerollten Transaktion ausgeführt. `restore-groups-rollback-test.sql`: Aktivierung und Rückweg, fehlende Berechtigung und Sitzung, ungültige Daten, Konflikte bei Revision, Ciphertext und Baseline, injizierter Abbruch ohne Teiländerungen, sieben erhaltene Gruppen, blockierter alter Schreibweg, Wiederholungssperre, anderes Konto unverändert und RPC-Rechte bestanden. `guard-cascade-integration-rollback-test.sql`: exklusive Schreibmodi, Eigentümerisolation, kanonischer Sieben-Gruppen-Batch, Nachweis des alten Cascade-Fehlers und korrigierte FK-Löschung bestanden. Unabhängiger Read-back identisch zum Ausgangsbestand: 7 Nutzer, 2 Legacy-Zeilen, 0 Gruppen, 0 Medien, 0 Fixture-Identitäten; 0 Review-Schemas/Funktionen. Auslöser auf ursprünglichen Zustand zurückgerollt. Kein Schema installiert. Strukturpayloads in SQL, getrennt von tatsächlichem verschlüsseltem Medien-Rundlauf.

Die fünf Kryptografie-/Transitions-Regressionsskripte im gepinnten Preview-App-Code sind erneut bestanden: v1/v2 mit vier Medienverweisen (drei Objekte), bytegenauer portabler Rückweg, sechs Legacy-Rückweg-Fälle, Entschlüsselung durch die gepinnte Produktions-App, Fehler-/Sitzungsschutz sowie 36 Markerfälle und sechs Modellübergänge. Keine echten Nutzerdaten. Diese Nachweise ergänzen den echten Storage-/Parallel-Auth-Test; kein vollständiger Live-End-to-End-Lauf der neuen Kandidaten-RPCs mit einem Bestandskonto.

### Produktionsinventur (nur lesende Aggregation)

| Modusmarker Preview / Legacy gesperrt | Konten | Legacy-Snapshot | 7/7 Gruppen |
|---|---:|---:|---:|
| false / false | 2 | 1 | 0 |
| true / false | 3 | 3 | 3 |
| true / true | 2 | 2 | 2 |

Gesamt: sieben Konten, sechs Legacy-Snapshots, 35 Gruppen (fünf vollständige Gruppensätze), keine unvollständigen Gruppensätze. Installierte Legacy-/Gruppentrigger lesend geprüft: getrennte Markerprüfungen, keine gegenseitige Ausschließung bei true/false. Das ist bei drei Konten ein struktureller **Doppel-Schreibweg**; Dateninhalte wurden nicht gelesen oder verglichen. Auch die zwei vollständig gruppierten Konten können den Gruppenruntime mit der bisherigen Produktions-Shell nicht benutzen. Kein Konto, kein Marker und keine Datenbankfunktion verändert.

### Entscheidung und sicherer individueller Abgleich

- Kein Start einer Massenmigration; keine automatische Auswahl allein nach `updated_at` oder Revision (Legacy und Gruppen haben unterschiedliche Versionsmodelle). Bis zur Klärung nicht zwischen Preview und Produktion schreiben.
- Für die drei inkonsistenten Konten separat mit deren bestätigter Sitzung Legacy- und Gruppenexport einschließlich aller Medien verschlüsselt sichern, lokal entschlüsselt zurücklesen und beide vollständigen Zustände fachlich vergleichen. Nur bestätigte Kontoidentität, exakte Backup-Bindung und Vollständigkeit gelten als Vorbedingung. Bei Abweichung beide Originale bewahren; Betreiber/Nutzer entscheidet, welcher Zustand maßgeblich ist oder wie explizit abgeglichen wird. Keine Kennwörter oder private Inhalte im Supportchat teilen.
- Für die zwei Konten mit beiden Markern true: keine Legacy-Schreibfreigabe; vollständigen Rückweg bzw. autorisierten Produktions-Gruppenruntime bereitstellen. Für die Legacy-only-Konten bestehenden Modus bewahren. Ein Konto ohne Snapshot bleibt ohne automatische Initialisierung.
- Erst nach Klärung und gesonderter Freigabe den exklusiven, NOWAIT-/cascade-sicheren Guard samt kanonischem RPC-Weg im Produktionsprojekt einsetzen. Vorher Auswirkungen und Read-back je Konto prüfen. Bei Konflikt/fehlendem Rückweg stoppen. Dann eine separat autorisierte Pilotsitzung, alte Clients, produktionsfähiger Runtime-Schalter, Cache- und Rollback-Prüfung. Kein bloßer Wechsel des Pfads im Client.
- [Konkreter Datei-/Shell-Übernahmeplan](production-transfer-review-2026-12-24.md) klassifiziert jedes Git-Blob. Lokaler Produktions-Shell-Test läuft mit eingefrorener Produktionsverifizierung, noindex, ausgeschaltetem Preview-Counter, 34 vorhandenen JS/CSS-Abhängigkeiten; lokale App gestartet, Postfach deaktiviert, Gruppenruntime-Sperre ausdrücklich beobachtet, 12 Druckschaltflächen, Education-Logo und Registrierungshinweis. Null Cloudanforderungen. Nicht deployt.


### Individueller Vorcheck und Sicherungsvorbereitung (24.12.2026)

Die Abfrage [double-write-readonly-preflight.sql](../review/cloud-release/double-write-readonly-preflight.sql) wurde im gemeinsamen Preview-/Produktionsprojekt in einer READ ONLY-Transaktion ausgeführt. Alle drei betroffenen Konten besitzen genau einen strukturell gültigen v2-Legacy-Umschlag und sieben strukturell gültige, bekannte Gruppendatensätze (21 insgesamt mit passender eingebetteter Revision). Bei allen drei ist der jüngste Gruppen-Zeitstempel später als der Legacy-Zeitstempel. Unter den drei Eigentümerpräfixen liegen zusammen elf private Storage-Objekte; ob sie referenziert, entschlüsselbar oder vollständig sind, ist damit **nicht** nachgewiesen. Ein betroffenes Konto ist eines der zwei eingeladenen Community-Testkonten. Keine personenbezogenen Identifikatoren, Ciphertexte, Dateinamen oder Inhalte ins Repository übernommen. Strukturprüfung ist weder AES-GCM-Authentizitätsprüfung noch Sicherung.

**Pro Konto – ausschließlich im bestätigten lokalen Benutzerkontext, vor jeder Backend-Freigabe:**

1. Alle Geräte/Schreibtabs ruhigstellen (ungesicherte lokale Änderungen zuerst separat sichern); weder Logout mit implizitem Speichern noch reguläre Produktions-App öffnen. Identität per Auth-GET bestätigen. Passwort und Recovery-Code niemals an Support übermitteln.
2. In einem ausdrücklich lesegebundenen Werkzeug per Auth + GET genau den Legacy-Originalumschlag, sieben originale verschlüsselte Gruppen mit Revisionen und den aktuellen Schlüsselumschlag der Sitzung lesen. Preview-Passwort-/Recovery-Wraps aus bestätigtem User-Metadata berücksichtigen; eine alte Legacy-Envelope-Kopie kann nach Passwortwechsel veraltet sein. Keine automatischen Schreib-, Upload-, Lösch- oder Migrationsaufrufe.
3. Beide Stände getrennt entschlüsseln und sämtliche referenzierten Fotos, Gerätebilder und PDFs aus beiden Ständen mit Eigentümerbindung, AES-GCM-AAD und Byte-/Größenprüfung materialisieren. Auch unterschiedliche/neue Medien vollständig erhalten, nicht nur Medien mit einer Entsprechung im anderen Stand. Unbekannte Felder, fehlende Gruppe, falsche Zuordnung, ungültiges Medium oder Entschlüsselungsfehler: abbrechen, Originale unverändert lassen.
4. Zwei **separate verschlüsselte** lokale Backup-Pakete anlegen: Legacy-Original und Gruppen-Original (mit Revisionen, allen Medien und nötigen Schlüsselumschlägen); jeweils zusätzlich vollständig portable, verschlüsselte Momentaufnahme. An Konto und Quelle binden, Original-Ciphertexte behalten, beide Dateien aus lokalem Speicher erneut öffnen, getrennt authentifiziert entschlüsseln und Inhalt und Medienbytes vergleichen. Keine unverschlüsselten JSON-Dateien hochladen oder im Chat teilen. Bestehende Standard-JSON-Exportfunktion ist nur eine portable Momentaufnahme des geladenen Zustands, kein Nachweis beider Originale.
5. Auth-Identität, Legacy-Payload und alle sieben ursprünglichen Gruppen-Payloads/Revisionen nochmals als GET bestätigen; bei Veränderung Stop. Auch der Gruppenvergleich muss alle Felder einschließlich Foto-Metadaten vergleichen. Gleiche Anzahl, gleiche Bildbytes oder ein späterer Zeitstempel allein reichen nicht. Nur summarische Gruppen-/Medienergebnisse im Prüfprotokoll, keine privaten Inhalte. Bei Differenzen Nutzerentscheidung anhand beider lokal gesicherter Originale einholen; niemals automatisch zusammenführen.
6. Erst bei vollständig rücklesbaren Sicherungen, unveränderter Baseline, bestätigter Entscheidung und separater Freigabe den exklusiven Übergang vorbereiten; keine Markeränderung in diesem Vorcheck.

**Werkzeuggrenze:** Die bisherige separate Cloud-Leseprüfung ist für eine erste Diagnose geeignet, aber nicht für Schritt 4: Sie exportiert nicht beide Stände, nutzt beim Entsperren den Legacy-Passwortwrap und kann bei bytegleichen Bildern auch abweichende Foto-Metadaten verdecken. Ein vollständiger, sessiongebundener Doppel-Export mit aktuellem Wrap und unabhängiger Datei-Rückleseprüfung bleibt vor der Betreiberabnahme zu erstellen/prüfen. Die App-Audit- und Standard-Exportfunktionen ändern diese Grenze nicht; keinesfalls einen fehlenden Nachweis als Erfolg werten.

**Erneute lokale Regression:** Legacy-Rückweg (sechs Szenarien), v1/v2-Medienrundlauf (7 Gruppen, 4 Medienreferenzen/3 Objekte, bytegenauer Rückweg), clientseitiger Abbruch/Recovery sowie 36 Marker-/6 Übergangsfälle bestanden. Synthetische Daten; keine echten Sicherungsdateien erstellt, keine Produktionsdaten geändert.

**Community-Pilot:** Die Blockierliste des eingeladenen Testpaars ist leer; beide Profile gültig und empfangsbereit. Die installierte Suche prüft die Blockierung, nicht die Anfragefrist. Nutzer bestätigt: Testkonto 2 findet Testkonto 1; erneute Anfrage während der Frist abgelehnt mit „Eine erneute Anfrage ist in 49 min möglich.“ Frist endet 24.12.2026 um 10:54 Uhr MEZ. Erst nach Ablauf erneute Anfrage/Annahme, Nachrichten in beide Richtungen und manuelle Kontaktentfernung prüfen. Kein Umgehen der Frist; keine Cloud-Spielstände für diesen Test ändern.


### Doppel-Export-Kandidat – implementiert und lokal getestet (24.12.2026)

**Review-only, nicht veröffentlicht und nicht in die normale App integriert:** [Prüfseite](../review/cloud-release/double-export.html), [Kern](../review/cloud-release/double-export.js), [UI](../review/cloud-release/double-export-ui.js). Ausschließlich fest gepinntes gemeinsames Supabase-Projekt und vorhandener Publishable-Key; ein ausdrücklich bestätigtes Doppel-Schreibweg-Konto (Preview=true, Legacy-Sperre=false/fehlend), Auth-POST nur zur Anmeldung, anschließend ausschließlich eigene Auth-/Tabellen-/Storage-GETs. Auth-Identität und aktuelle Passwort-/Recovery-Wraps werden wiederholt geprüft. Kein Schreib-RPC, Upload, DELETE, Token-Refresh, normales App-Bootstrap oder automatisches Speichern, keine Persistenz von Zugangsdaten durch die Prüffunktion. Lokales Beenden verwirft den Token, widerruft aber aus Gründen der Nur-Lese-Grenze nicht die serverseitige Auth-Sitzung; Auth-Anmeldung kann eine Sitzung/Audit-Einträge erzeugen.

- Zwei separate `.mva-backup`-Dateien pro Konto, mit zufälliger gemeinsamer Paar-ID, eindeutiger Quellbindung, Konto-ID **nur innerhalb der Verschlüsselung**, unabhängigen Salts/IVs, PBKDF2-SHA256 (600.000 Iterationen), AES-256-GCM mit authentifiziertem Dateiheader. Separate starke Sicherungspassphrase (mindestens 16 Zeichen, nicht Cloud-Passwort). Kein Schlüssel, Passwort, Token oder Klartext wird in die Datei bzw. das Protokoll im Klartext geschrieben.
- Legacy-Original einschließlich unverändertem Ciphertext, Gruppen-Original einschließlich sieben Ciphertexten und Revisionen; bestätigte aktuelle verschlüsselte Schlüsselumschläge im jeweiligen Paket. Beide enthalten ihre kompletten portablen Momentaufnahmen und die originalen verschlüsselten Bytes aller von ihnen referenzierten Medien. Authentifizierte AES-GCM-Entschlüsselung inkl. Gruppenzuordnung/Revision und Medien-Eigentümer/AAD, Größe, Pfad, MIME, auch bei nur in einem Stand vorhandenen Medien. Keine Verweise auf fremde Quellen, keine unbekannten Medienformate oder unterstellten fehlenden Daten. Nicht referenzierte Storage-Objekte werden nicht als Teil der Spielstände exportiert oder gelöscht.
- Vergleicht sieben Gruppen nach Materialisierung der Medien unter Erhalt der Objekt-Metadaten. Fehlende Legacy-Gruppe nicht als Übereinstimmung gewertet, Reihenfolge bleibt erhalten. Unterschiede werden nur zusammengefasst, niemals automatisch ausgewählt. Separate Downloads, tatsächliche wieder ausgewählte Dateien authentifiziert entschlüsseln und gegen den vorbereiteten Paar-/Konto-/Original-/Medienstand prüfen. Zuvor und danach erneuter Vergleich der unveränderten Originalciphertexte, Revisionen, Schlüsselumschläge und Medienbytes per GET.
- Grenzen: Prüft einen ruhenden Zustand, sperrt aber keine anderen Geräte oder Schreibvorgänge; die erneute Vorprüfung bei einem späteren Übergang bleibt verpflichtend. Browser-Prüfung benötigt die lokale Datei-Rückleseaktion in derselben Prüfsitzung, die separate Passphrase und ausreichend Arbeitsspeicher. Kein allgemeiner Import/Restore der neuen Paketdateien und keine Offline-Recovery-UI; aktueller Recovery-Wrap wird erhalten, aber kein echter Recovery-Code angefordert oder geprüft. Alte Cloud-Originale niemals löschen oder überschreiben. Nicht als Produktivfunktion ausliefern.

**Prüfnachweise ausschließlich mit künstlichen Daten**:
- `node review/cloud-release/double-export.test.cjs`: v2 mit aktuellem statt altem Passwortwrap, v1, unterschiedliche Gruppen/Bildmetadaten und zusätzliche Medien, exakt erhaltene Ciphertexte, getrennte Dateien mit tatsächlichem Dateisystem-Read-back, falsche Passphrase, vertauschte/veränderte Dateien, Revisions- und Medienkonflikt, Identitäts-/Wrap-Wechsel und abgelaufene Sitzung, 15 weitere Abbruchfälle bei Vorbereitung (fehlende/doppelte/fremde Gruppen, fremdes Legacy-Konto, falsches Login, unzulässige Marker, fehlende/manipulierte/fremde Medien, falscher Wrap, manipulierte Gruppe, parallele Änderung, falsche eingebettete Medien und fremde URL) sowie falsches Projekt und gleicher Backup-/Login-Code vor Netzwerkzugriff. Alle positiv; kein Daten-Schreibzugriff.
- `MVA_CHROMIUM=/tmp/chromium node review/cloud-release/double-export.browser.test.cjs`: gerenderte Kandidatenseite, simulierte Auth/GET/Storage-HTTP, beide tatsächlichen Datei-Downloads und Dateiauswahl, erfolgreicher Read-back mit erneuter Baselineprüfung, keine localStorage-/sessionStorage-/IndexedDB-Speicherung, Sitzungsende. Kein echter Backend-Request durchgelassen. System-Chromium fehlte zunächst, vorhandenes ausführbares Chromium erfolgreich verwendet.
- Legacy-Rückweg sechs Fälle und v1/v2 Medien-Rundlauf erneut grün. Dedizierter CI-Workflow `.github/workflows/cloud-double-export-review.yml` hinzugefügt; CI-Ergebnis separat prüfen.

**Nächster freizugebender Schritt:** Vor Live-Nutzung Review der Kandidatenseite und ausdrücklich begrenzten Preview-Pilot bereitstellen. Betreiber/Nutzer verwendet das eigene betroffene Konto, pausiert andere Schreibsitzungen, verwahrt beide verschlüsselten lokalen Dateien und verifiziert sie im selben Prüflauf. Nur anonymisierte Zusammenfassung weitergeben. Erst nach allen drei bestätigten Vergleichsergebnissen und expliziter Betreiberentscheidung den exklusiven Guard/Runtime-Pilot planen. Keine realen Kontodaten gelesen, gesichert oder geändert; keine Veröffentlichung und keine Freigabe.

### Begrenzte Preview-Pilotfreigabe (24.12.2026)

Betreiberauftrag für Testkonto 1. Vorherige GitHub-CI „Cloud double export review“ und „Cloud data mock tests“ erfolgreich. Zusätzlich clientseitiger Pilot-Gate anhand der serverbestätigten App-Metadaten `mva_community_preview=true` neben `mva_preview_runtime=true` und fehlender/falscher Legacy-Sperre. Read-only Zählung ergibt exakt ein berechtigtes eingeladenes Konto, zugleich das vorgesehene Testkonto. Keine Marker oder Berechtigungen verändert; bestehende serverseitige RLS bleibt maßgeblich für eigene Daten. Der Gate ist keine zusätzliche Backend-Policy. Die Anmeldung darf nur mit eigenem Konto erfolgen. Nach Gate-Änderung 16 Vorbereitungs-Abbruchfälle (einschließlich fehlender Einladung), positive v1/v2-Datei-/Konfliktprüfungen und Chromium erneut erfolgreich.

Separater Preview-main-Commit [a851de5](https://github.com/AdventureVapor/vaping-adventure-preview/commit/a851de5dda3059695c47ad767da41aa53f4b791e) ausschließlich mit den drei Laufzeitdateien der Prüffunktion, keine sonstigen Release-Dateien oder Produktionsänderungen. [Pages-Lauf](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51554483098): Build und Deploy erfolgreich. Drei Dateien über HTTPS mit HTTP 200 und exakt übereinstimmenden Git-Blob-SHAs nachgelesen. [Pilotprüfseite](https://adventurevapor.github.io/vaping-adventure-preview/review/cloud-release/double-export.html?v=a851de5) ohne Anmeldung ausgeliefert; privater Praxistest steht noch aus. Normale App nicht verändert, kein Zugriff auf echte Spielstände durch QA.

### Erster echter Doppel-Export bestätigt (24.12.2026)

Nutzerbestätigter Live-Praxistest mit dem berechtigten Testkonto 1: beide verschlüsselten Sicherungen vorbereitet, separat lokal heruntergeladen und erneut ausgewählt. Statusmeldung der Prüfseite: „Beide lokalen Dateien authentifiziert zurückgelesen; Konto, Paar, Originale, portable Kopien und aktueller Cloud-Stand bestätigt. Keine Schreibfreigabe. Unterschiede: entries, game, controlledVaping, settings.“ Drei der sieben Gruppen übereinstimmend, vier unterschiedlich; je zwei Medienwerte. Die Export-/Rückleseprüfung ist damit laut Nutzer erfolgreich; die Unterschiede sind ein erwartetes Prüfergebnis, keine Zustimmung zu einer Datenübernahme. Keine Passphrase, Sicherungsdateien oder privaten Inhalte an QA weitergegeben; QA hat die Dateien nicht unabhängig geöffnet.

Nächster Sicherheitsstopp: beide Originale getrennt geschützt verwahren. Die vier abweichenden Gruppen lokal fachlich vergleichen, weder jüngeren Zeitstempel noch Anzahl als Auswahlkriterium verwenden, keine automatische Übernahme durchführen. Nach späterer Änderung der Cloud-Baseline vor irgendeinem Übergang erneute Prüfung mit frischen Sicherungen. Zwei verbleibende Konten benötigen eigene Freigabe und unabhängigen Doppel-Export. Paket-Import/Wiederherstellung weiterhin nicht abgenommen; keine Marker-/Runtime-/Produktionsfreigabe.

### Offline-Inhaltsvergleich der bestätigten Sicherungen (24.12.2026)

[Vergleichsseite](../review/cloud-release/compare-backups.html) separat erstellt, ohne MVA-Anmeldung/Cloud-Konfiguration. Liest die beiden vorhandenen `.mva-backup`-Dateien über Dateiauswahl ausschließlich lokal, AES-GCM-Authentifizierung und Paketformat/Quelle, identische Paar-ID und Konto-/Wrap-Bindung, Legacy-Original und sieben bekannte Gruppenrevisionen geprüft. Vergleicht die bereits im echten Exportlauf geprüften portablen Momentaufnahmen; kein neues Entschlüsseln des inneren Cloud-Originalciphertexts mit Cloud-Passwort, kein aktueller Cloud-Read-back. Strikte Content-Security-Policy mit `connect-src 'none'`, nach Laden offline nutzbar. Keine Uploads, Downloads, Import-/Merge-Funktion oder Persistenz von Datei-/Passphrasendaten durch das Werkzeug.

- Einträge: Anzahl, nur Legacy/Gruppe, gemeinsame eindeutige ID mit abweichenden oder gleichen Feldern, Reihenfolge; fehlende/doppelte IDs explizit uneindeutig statt heuristischer Zuordnung.
- Spielfortschritt: XP/Coins sowie Quest-/Kurs-Anzahl, hinzugekommene/fehlende/veränderte Felder. Kontrolliertes Vapen und Einstellungen: Zahl der exklusiven, abweichenden und gleichen Felder inkl. fehlender Legacy-Gruppe.
- Zusammenfassung ohne ID, Eintrags-/Notiztexte, Schlüssel, Dateinamen oder Feldnamen aus privaten Daten. Optionale private Änderungen für fachliche Sichtung werden nur lokal als Text dargestellt (sehr große Detailansicht begrenzt; keine automatische Auswahl). Anzeige kann geleert werden. Dateien bis 256 MiB je Paket; kein Schreibauftrag.

Tests mit tatsächlichen verschlüsselten synthetischen Exportdateien v1/v2: vier gezielte abweichende Gruppen korrekt erkannt, unveränderte drei Gruppen bestätigt, Eintrags-ID/Addition, XP/Coins/Quests/Kurse und Feldzählung, falsche Passphrase, vertauschte/manipulierte Dateien, falsches Paar abgelehnt; doppelte ID als uneindeutig markiert. Chromium mit Dateiauswahl bei komplett deaktivierter Netzwerkverbindung, keine neuen Requests, private Darstellung ohne HTML-Ausführung und ohne Web-Storage-Persistenz, Reset erfolgreich. CI erweitert.

**Echter Inhaltsvergleich noch ausstehend:** Die Prüfseite muss von Testkonto-1-Inhaber mit beiden früher bestätigten lokalen Dateien und der separaten Sicherungspassphrase benutzt werden. Nur die summarischen Resultate teilen, nicht die Dateien, Passphrase oder privaten Details. Andere Konten und jede Backend-/Runtime-/Produktionsfreigabe bleiben unverändert. Spätere Änderungen am Cloud-Stand erfordern neue Sicherungen/aktuellen Baseline-Abgleich.

### Offline-Vergleich Testkonto 1 abgeschlossen – Entscheidung vorbereitet (24.12.2026)

Nutzer meldete aus der lokalen Vergleichsseite das authentifizierte Sicherungspaar, ohne neuen Cloud-Read-back:

| Gruppe | Legacy | Gruppen | Bewertung der gesicherten Momentaufnahme |
|---|---|---|---|
| Tagebucheinträge | 89 | 90 | 89 identisch, 1 nur Gruppen, 0 nur Legacy, keine geänderte gemeinsame ID; gemeinsame Reihenfolge gleich |
| Spiel | XP 37, Coins 13, Quests 2, Kurse 0 | XP 40, Coins 13, Quests 2, Kurse 0 | Ein Feld geändert; drei gleich, keine ausschließlich in einem Stand vorhandenen Felder |
| Kontrolliertes Vapen | Gruppe fehlt | leeres Gruppenobjekt | keine vorhandenen Inhalte zum Übernehmen, Unterschied in der Struktur |
| Einstellungen | Gruppe fehlt | ein ausschließlich gruppierter Top-Level-Feldwert | keine ausschließlich im Legacy vorhandenen Einstellungen; Inhalt des Felds privat zu prüfen |
| Geräte, Sorten, Fotos | — | — | drei Gruppen exakt gleich; beide Stände je zwei Medienwerte insgesamt |

Das ist ein starker Hinweis auf einen fortgeschriebenen Gruppenstand, nicht auf verloren gegangene Legacy-Einträge: 89/89 gemeinsam vorhandene Einträge sind unverändert, der gemeinsame Spielfortschritt ist erhalten und XP höher. Die private fachliche Prüfung des zusätzlichen Eintrags, des Fortschritts und des vorhandenen Einstellungsfeldes durch den Betreiber steht aus. Keine automatische Auswahl, kein Konflikt-Merge, kein Datenbank-Schreibauftrag. Beide Originalpakete unverändert behalten und vor einer späteren autorisierten Umstellung sicherstellen, dass die aktuelle Cloud-Baseline noch exakt übereinstimmt; bei Änderungen neuer Doppel-Export. Der Abgleich betrifft eines von drei betroffenen Konten, es bleibt bei der bisherigen Pilot-Berechtigung. Keine Sicherungsdateien/Passphrase oder private Werte an QA übertragen. Paket-Wiederherstellung separat abnehmen.

### Betreiberentscheidung Testkonto 1 – Zielstand vorgemerkt (24.12.2026)

Nach dem lokalen Vergleich hat der Betreiber den zusätzlichen Eintrag, den XP-Stand und das zusätzliche Einstellungsfeld als plausibel bestätigt und ausdrücklich die Vormerkung des Gruppenstands für Testkonto 1 beauftragt. **Ausgewählter Zielstand:** die verifizierte Gruppen-Momentaufnahme mit 90 Tagebucheinträgen und 40 XP, einschließlich der unveränderten drei weiteren Gruppen. Beide verschlüsselten Original-Sicherungsdateien bleiben erhalten; kein Merge, keine Auswahl per Zeitstempel.

Diese Vormerkung ist ausschließlich eine fachliche Planungsentscheidung, keine Genehmigung zur Migration, Änderung eines Schreibweg-Markers oder Produktionsfreigabe. Vor späterem Übergang aktuellen Auth-/Originalciphertext-/Revisions-/Medienstand erneut lesend gegen die gesicherte Baseline prüfen. Bei Änderungen neue Sicherungen und erneute Entscheidung. Zwei weitere betroffene Konten und Wiederherstellung aus dem neuen Paketformat bleiben offen, exklusiver Guard und Produktionsruntime benötigen gesonderte Freigabe. Keine Schreibaktion in diesem Schritt.
