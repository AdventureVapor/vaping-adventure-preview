# Vaping Adventure – Roadmap

## Verbindlicher Release-Fokus Alpha 1.4.1 – 24.12.2026

**Ziel:** Die bereits weiterentwickelte, stabile Preview gezielt in den Hauptzweig der Produktions-App (`AdventureVapor/vaping-adventure`, `main`) übernehmen. Persönliche Nachrichten und private sowie freiwillig veröffentlichte Erfahrungsberichte sollen dort für alle berechtigten Benutzer funktionieren. Kein unkontrolliertes Kopieren der Preview, kein Produktionsrelease mit offenen kritischen Datenschutz-/Speicherfehlern. Ab sofort keine neuen Komfortfunktionen für 1.4.1.

**Arbeitsregel:** Die folgende kurze Liste ist die maßgebliche Release-Warteschlange. Alte Detailprüfungen und offene Verbesserungspunkte weiter unten bleiben als Nachweise/Backlog erhalten; sie blockieren 1.4.1 nur, wenn sie für eines der folgenden Pflichtpakete tatsächlich erforderlich sind. Bereits bestandene Prüfungen nicht grundlos wiederholen; pro Paket nur gezielte Tests geänderter Pfade und sicherheitskritischer Abhängigkeiten, eine gebündelte Roadmap-Aktualisierung. Nicht abgeschlossene optionale Funktionen bleiben aus oder wandern nach 1.4.2. Keine automatische Freigabe und kein neues Datum versprechen.

| Priorität | Pflichtpaket | Konkreter Rest und Abschlusskriterium |
|---|---|---|
| P0 – 1 | Cloud-Daten sicher übernehmen | Testkonto 1: Doppel-Export, Vergleich und Wahl des Gruppenstands bestätigt. Zwei weitere betroffene Konten mit ihren berechtigten Inhabern getrennt sichern, vergleichen und Zielstand entscheiden. Vor Übergang aktuelle Baseline, funktionsfähige Rücksicherung/Recovery und exklusiven atomaren Schreibweg verifizieren. Produktionsfähigen Runtime mit Legacy-Kompatibilität/alten Sitzungen vorbereiten und genau einen genehmigten Pilotübergang samt Read-back nachweisen. Keine Daten überschreiben oder Marker pauschal umschalten. Offline-Wiederherstellungsprüfung aus authentifizierten Doppel-Export-Paketen vorbereitet; v1/v2 mit 7/7 Gruppen und Medien sowie 18 Fehlerfällen isoliert bestanden. [Prüfplan](docs/cloud-offline-recovery-2026-12-24.md); echtes Betreibersicherungspaar weiterhin offen. Altes Backup-Fotofeld Fotos im JSON-Import/portabler Sicherung vor Verlust geschützt, Konfliktabbruch; isoliertes Import-Modell und realer Chromium-CI mit künstlichem Paar, Offline-Prüfseite, lokalem App-Import, Sicherheitsdownload und IndexedDB-Reload bestanden. Echte Cloud-/Pilotübernahme und aktueller Read-back bleiben offen. Separater [Freigabeentwurf für bereits vorhandene 7/7-Gruppen](docs/cloud-existing-groups-adoption-review-2026-12-24.md) mit einmaliger kurzlebiger, baselinegebundener Autorisierung; isolierter SQL-Test mit synthetischen Konten, echten DB-Rollen und Rückrollkontrolle bestanden. Beide gespeicherten Stände erhalten, danach ausschließlich Gruppenschreibweg. Kein gemeinsames Backend, keine echten Marker/Benutzerdaten geändert. Installation erst nach Bestandsfreigaben, Mediennachweisen, Konkurrenz-/Integrationsprüfung und Betreiberentscheidung. |
| P0 – 2 | Nachrichten für alle bestätigten Benutzer | Preview-Freigabe serverseitig und im Preview-Hauptzweig aktiviert; 7 berechtigte Konten (5 ohne Einzel-Einladung). Wartefrist nach Entblockierung erfolgreich praktisch abgenommen: erneute Anfrage, Annahme und Nachrichten in beide Richtungen bestanden. Einladungsschranke für die allgemeine Nutzung serverseitig kontrolliert durch Berechtigung bestätigter aktiver Benutzer ersetzen; Aktivierung mit bestätigtem Konto-Nickname, Opt-in für Kontaktanfragen, Annahme, Nachrichten beidseitig, Blockieren/Entblockieren, Kontakt entfernen, Abmeldung und Fremdzugriffsschutz beibehalten. Gast/ungültige Sitzung gesperrt. Kein ungefragtes Anschreiben und keine pauschale Tabellenfreigabe. Bereits vorgesehene offizielle MVA-Nachrichten nur mit geschützter Betreiberrolle; nicht notwendige Rundsende-/Benachrichtigungserweiterungen verschieben. Lokale Nutzer, Gäste und unregistrierte Benutzer sehen nur das bestehende Demonstrationspostfach ohne echten Nachrichtenverkehr. Allgemeine Freigabe und Rückweg umgesetzt; isolierter Rollen-/Sitzungstest bestanden (Rollback bestätigt), danach gemeinsame Backend-Freigabe vom Betreiber genehmigt und aktiviert. Prüfung: 7 berechtigte Konten, 0 unzulässige, Sitzungsloser Zugriff und direkte Gast-RPCs gesperrt; bestehende Postfächer/Kontakte/Nachrichten unverändert. Browser-Abnahme mit zwei regulären Bestandskonten ohne bisheriges Postfach laut Betreiber am 24.12.2026 bestanden: Aktivierung, Kontaktanfrage, Annahme und Nachrichtenaustausch in beide Richtungen. Offizieller Einzelversand als geschützter RPC installiert; separates bestätigtes MVA-Betreiberkonto exklusiv berechtigt. Betreiberoberfläche vorbereitet; exakte Empfängersuche, Rollen-/Sitzungsschutz und Zustellung im isolierten SQL-Test bestanden (Rollback bestätigt). Nach Betreiberfreigabe Lookup-Migration im gemeinsamen Backend installiert und Preview-App-Schalter aktiviert; gezielte Browser-Abnahme offen. |
| P0 – 3 | Erfahrungsberichte für alle Benutzer | Private Berichte bereits in Preview umgesetzt und manuell getestet; privat standardmäßig (lokal bzw. clientseitig verschlüsselt in der Cloud). Veröffentlichungsanbindung in der regulären Preview und separater SQL-Kandidat vorbereitet: nur bewusst ausgewählte separate Kopie nach Vorschau, Datenschutzwarnung und Bestätigung; Freigabe/Abweisung/Ausblenden durch befugte Moderation, Rücknahme/Löschung durch Autor, Meldung und einfache Bewertung durch Leser. Isolierter SQL-Rollback-Test und App-DOM-Modelltest bestanden. Nach ausdrücklicher Betreiberfreigabe gemeinsames Backend installiert und Gate sowie App-Schalter ausschließlich in der normalen Preview aktiviert; separates MVA-Moderatorkonto serverseitig exklusiv berechtigt; einmaliger Browser-Abnahmetest offen. Erweiterte Rollback-Prüfung mit tatsächlichen SQL-Rollen authenticated/anon, manipulierten Nutzermetadaten, fremder Sitzung, direktem Tabellenzugriff, Bewertung und sofortigem Moderatorentzug bestanden; Rückrollkontrolle bestätigt. Live-Katalogprüfung nach Installation: 7 berechtigte Konten, genau 1 berechtigter Moderator, 5 RLS-Tabellen, keine direkten Tabellenrechte, öffentlicher INVOKER, Gast/sitzungslos gesperrt, 0 Kopien/Bewertungen/Meldungen. Berichtsliste bei fehlgeschlagenem Refresh geleert; DOM-Test bestanden. Freigegebene Berichte für alle bestätigten angemeldeten Benutzer lesbar; private Originale niemals an Moderation/andere Konten übertragen. Ein gebündelter Praxis-/Rollen-/Datenschutztest mit künstlichem Bericht, Autor, anderem Konto und Betreiber. Gast-Leserecht nicht vorausgesetzt; bleibt bis gesonderter Entscheidung aus. Betreiber bestätigt nach Sitzungs-/Cache-Korrektur sichtbaren Einreichungsbutton und erfolgreiche Einreichungsbestätigung für den vereinbarten Test. Am 25.12.2026 bestätigt der Betreiber zusätzlich, dass die eingereichte fiktive Kopie unter „Meine eingereichten Kopien“ mit Status „In Prüfung“ erscheint. Moderation, Freigabe, Sichtbarkeit/Fremdzugriff und Rücknahme/Löschung noch offen; keine tatsächliche Veröffentlichung bestätigt. |
| P1 – 4 | Finaler Übernahme-Commit in Produktion | Bestehende geprüfte Preview-Inhalte (Designs, Leitbild/Info-Symbol, Education, Kontrolliert Vapen, Einstellungen, Medien/PDF, Rechtstexte, fertiggestellte private Berichte) mit final aktualisiertem Datei-Manifest gezielt in Produktion übertragen. Produktions-Konfiguration/Info-SEO, Verifizierung und bestehende Produktionsdaten/Registrierungssperre erhalten. Testseiten, Review-Werkzeuge, Staging-Projekte, synthetische Konten und Preview-Counter nicht in Produktions-Laufzeit übernehmen. Nur bei aktuellen Abhängigkeiten nachtesten. Vorbereitung: [vollständiger rekursiver Dateibaum-Abgleich und Übernahmeplan](docs/release-file-inventory-2026-12-24.md) vom 24.12. mit 325 Pfaden (51 Kandidaten, 23 gezielt integrieren, 40 behalten, 70 Ausschluss, 141 separat), 42/42 direkten Abhängigkeiten und 31/31 JS-Syntaxprüfungen. Finaler Integrationszweig und freigegebene Allowlist erst nach P0-Abschluss; noch keine Produktionsänderung. |
| P1 – 5 | Abschluss und Release | Vor Freigabe konkrete Sicherung/Rückweg und ausgewählten Integrationscommit bestätigen. Ein gemeinsamer PC-/iPhone-Smoke-Test für Anmeldung, bestehende Daten, Speichern/Reload, Backup/Medien, Nachrichten und Erfahrungsberichte plus kurzer Rechte-/Rollentest; nur kritische Fehler beheben. Betreiberfreigabe für Produktion, dann gezieltes Deployment und Live-Kurzprüfung. Öffentliche Registrierung erst mit ausdrücklich gesonderter Entscheidung; Nachrichten/Erfahrungsberichte für bestehende und künftig regulär bestätigte Konten, keine Gäste. |

**Ab jetzt auf 1.4.2 verschoben / ausdrücklich kein Releaseblocker:**
- Zusätzliche Designs, Feinschliff, neue Kurse/Quests/Reflexionsschritte, weitere Übersetzungsarchitektur und UI-Umbauten (bestehende funktionierende Inhalte bleiben).
- PWA, Google-/Facebook-Anmeldung, individuelle Anmelde-E-Mail-Gestaltung, erweiterte Medien-/Synchronisationsoptimierung, zusätzliche Backup-/Diagnose-Oberflächen über den notwendigen verifizierten Rückweg hinaus.
- Neuer Produktions-App-Counter, SEO-/Marketing-/Social-Media-Ausbau über Erhalt der vorhandenen Produktionskonfiguration hinaus.
- Community-/Forum-Erweiterungen, Nachrichtenanhänge, zusätzliche E-Mail-/Push-Benachrichtigungen, fortgeschrittene Betreiber-Rundsendungen und Filter; zusätzliche Erfahrungsbericht-Funktionen wie Ranking/ausgebaute Bewertungen, Versionshistorie oder Statistik (minimale sichere Moderation/Meldung bleibt Pflicht).
- Nicht sicherheitskritische technische Bereinigung, umfassende zusätzliche Regressionen bereits stabiler Funktionen, zusätzliche Geräte-/Layouttests ohne konkreten Fehler. Gesetzlich erforderliche Informationen, Datenschutz, Zugriffsschutz, Datensicherung und Rückweg ausdrücklich nicht verschieben.

**Nächster kontingentsparender Arbeitsblock:** Daheim Offline-Wiederherstellungsprüfung des bestätigten Doppel-Exports von Testkonto 1 mit der neuen reinen Prüfseite (keine Schreibfreigabe), danach zwei weitere berechtigte Konten separat sichern und vergleichen. Moderation, Freigabe, Kontentrennung und Rücknahme/Löschung der Erfahrungsberichte sowie offizieller Einzelversand gezielt prüfen. Vollständiger Dateibaum-Abgleich dokumentiert. Isolierter lokaler Browser-Import mit künstlichen Sicherungen bestanden. Atomarer Rückweg/Runtime, echter Cloud-/Pilotübergang und frischer Baseline-Read-back bleiben Pflicht. Keine Produktionsübernahme oder Öffnung der Registrierung ohne separate Abnahme.

## Releaseprüfung Alpha 1.4.1 (24.12.2026)
- [x] 25.12.2026: Auf ausdrücklichen Betreiberwunsch persönliche Ortsauswahl im Tagebuchformular ergänzt (DE/EN/FR). Alphabetische Liste aus dem jeweils aktiven lokalen bzw. Cloud-Spielstand, ohne doppelte, leere oder ausschließlich durch Groß-/Kleinschreibung/Leerzeichen abweichende Orte; freie Eingabe bleibt möglich. Keine separate Speicherung, keine Backend- oder Produktionsänderung. JavaScript-Syntaxprüfung und isolierter Formular-Modelltest mit fiktiven Daten bestanden (Eindeutigkeit, Sonderzeichen, Auswahl, freie Eingabe, Speichern/erneutes Öffnen, Bearbeiten, aktive Spielstände und DE/EN/FR; `node tests/diary-location-picker.test.cjs`). Optionale Preview-Komfortfunktion, kein zusätzlicher Releaseblocker; Geräte-/iPhone-Praxistest offen.
- [x] 24.12.2026: Auf weiteren Betreiberwunsch auch Leitbild in der App mit derselben Druck-/PDF-Schaltfläche und demselben lokalen originalen MVA-Logo (DE/EN/FR). Einspaltiges A4-Layout, unveränderte Einleitung und alle sieben Grundsätze, keine App-Navigation oder Benutzer-/Tagebuchdaten. Gemeinsamen Browser-/PDF-Test auf tatsächlichen Leitbild-Renderer erweitert; erneute CI-/iPhone-Abnahme offen. Nur Preview, kein zusätzlicher Releaseblocker, kein Produktions- oder Backend-Eingriff.
- [x] 24.12.2026: Auf ausdrücklichen Betreiberwunsch Druck-/PDF-Schaltfläche in den App-Ansichten Datenschutz, Datensicherheitsblatt und AGB ergänzt (DE/EN/FR). A4-Druckansicht enthält ausschließlich das angezeigte Rechtstext-Dokument samt Versions-/Entwurfs- und Übersetzungshinweisen und das unveränderte MVA-Logo als lokale PNG-Datei; keine App-Navigation oder Benutzer-/Tagebuchdaten, keine Änderung der Rechtstexte oder ihrer Bestätigungsstände. 12/12 Rechtstext-/Übersetzungsprüfungen und JS-Syntax lokal bestanden. Isolierter [Chromium-/PDF-Test](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51646119629) mit DE/EN/FR, Logo, Druckisolation, PDF-Bild und Fehlerfall erfolgreich; [Pages-Bereitstellung](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51646118206) erfolgreich. iPhone-Abnahme offen. Nur Preview, kein zusätzlicher Releaseblocker, kein Produktions- oder Backend-Eingriff.
- [x] 24.12.2026: Echter [isolierter Chromium-Browser-Test](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51621674905) am Code-Commit `603d3415` erfolgreich. Job-Log bestätigt: Offline-Prüfseite mit abgeschaltetem Netz, synthetisches v2-Exportpaar, 7/7 verschlüsselte Gruppen, tatsächlicher normaler App-JSON-Import im frischen lokalen Browserkontext (Legacy-/Gruppen-Fotos, PDF, Sicherheitsdownload, IndexedDB und Reload), Ablehnung konfliktierender Aliase/verschlüsselter Paket-Hülle/Abbruch ohne Datenersatz, keine Cloud-Anfragen. [Cloud-Release-Guard](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51621674970), [App-Counter](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51621674924) und [Pages](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51621672538) ebenfalls erfolgreich. Keine echten Konten/Cloud-Daten verändert; Nutzerprüfung mit eigenem Paar und tatsächlicher Cloud-Rückweg bleiben offen.
- [x] 24.12.2026: Pages-Bereitstellung und Cloud-Release-Session-Guard-CI für Offline-Wiederherstellungscommit `dddb946e` erfolgreich. Prüfseite für den Betreiber bereitgestellt; keine tatsächliche Prüfung seiner Sicherungen erfolgt.
- [x] 24.12.2026: Altformat-Fotofeldfehler im tatsächlichen App-Import mit künstlichem v2-Doppel-Export reproduziert (vor Fix leere photos-Liste bei ursprünglichem Fotos-Feld). Preview normalisiert das alte Feld bei JSON-Import und portabler Sicherung, identische Listen werden vereinheitlicht, widersprüchliche/ungültige Listen führen zu Sicherheitsstopp vor Import. Cache-Version angepasst. Import-Modelltest (Gruppen/Legacy, Fotos/PDF, Sicherheitsdownload, identische/konfliktierende Aliase, Paket-Hülle, Abbruch, simuliertes Speicherfehlschlagen) bestanden; Geräte-Backup-Regressions- und 18 Offline-Fehlertests ebenfalls bestanden. Isolierter echter Chromium-Test für Offline-Prüfseite und lokalen Import mit IndexedDB/Reload im GitHub-Workflow vorbereitet; Ausführung noch offen. Keine Cloud-/Konten-/Produktionsänderung.
- [x] 24.12.2026: [Offline-Wiederherstellungsprüfung](docs/cloud-offline-recovery-2026-12-24.md) für vorhandene Doppel-Export-Dateipaare vorbereitet. Separater [Review-Prüfpfad](review/cloud-release/recovery-check.html), ursprüngliche AES-GCM-Ciphertexte der Legacy-Formate v1/v2 und 7/7 Gruppen mit revisions-/kontogebundener AAD aus dem Paket wieder entschlüsselt; beigepackte Medienobjekte vollständig und bytegenau rekonstruiert, portable Kopien exakt verglichen. Tatsächlicher MVA-Export mit künstlichen Daten: zwei positive Formatfälle, 18 abgewiesene Fehlervarianten, UI-Modell und Syntax bestanden; CI-Regressionsschritt ergänzt. Kein Netzwerkzugriff, kein Klartext-Export, kein App-Import, keine echten Daten. Lokaler Chromium-Browser-Test wegen fehlender Binärdatei offen.
- [ ] Daheim: Betreiber bestätigt Offline-Wiederherstellung des vorhandenen Testkonto-1-Paares ohne Cloud-Verbindung (nur aggregierte Erfolgsmeldung, keine Passwörter/Dateien an QA); zwei weitere Konten separat autorisieren, je eigenes Paar prüfen und Zielstand entscheiden. Isolierter lokaler App-Import mit künstlichen Daten bestanden; frischer Baseline-Read-back und atomare Schreib-/Rückwegfreigabe bleiben vor Pilotübergang Pflicht.
- [x] 24.12.2026: Betreiber bestätigt nach erneuter Prüfung, dass die Schaltfläche „Zur Moderation einreichen“ sichtbar ist und die Einreichungsbestätigung nach dem vereinbarten fiktiven Test erscheint. Private Speicherung bereits bestätigt. Keine eigenständige Browser-/Backend-Beobachtung des Betreiber-Tests; Veröffentlichung selbst, Moderation, Sichtbarkeit, Fremdzugriffsschutz und Rücknahme/Löschung noch nicht praktisch abgenommen.
- [x] 25.12.2026: Betreiber bestätigt in der normalen Preview im Autorenkonto unter „Meine eingereichten Kopien“ den Status „In Prüfung“ für die am 24.12. eingereichte fiktive Testkopie. Nutzerrückmeldung, kein eigenständiger Browser-/Backend-Test. Keine Veröffentlichung oder Löschung durchgeführt; Fremdsichtbarkeit vor Freigabe als Nächstes prüfen.
- [ ] Daheim: Betreiberkonto → Moderation des eingereichten fiktiven Berichts; Freigabe und Sichtbarkeit für anderes berechtigtes Konto, private Originale unverändert, Rollen-/Gastschutz, Rücknahme/Löschung und erneute Unsichtbarkeit prüfen. Offiziellen Einzelversand separat an berechtigtes Testkonto prüfen.
- [x] 24.12.2026: [Vollständiger rekursiver Dateibaum-Abgleich und Übernahmeplan](docs/release-file-inventory-2026-12-24.md) erstellt. Preview `78d5229f`, Produktion `2cd9fe43`: 319 bzw. 56 Dateien, 325 eindeutige Pfade, 269 Preview-exklusiv, 22 abweichend, 28 identisch, 6 Produktion-exklusiv. 42/42 direkt eingebundene JS/CSS-Dateien per Blob überprüft, 31/31 JS-Syntaxprüfungen bestanden. Produktions-Konfiguration/SEO, Kontakt, Registrierungssperre sowie produktionsspezifische Dateien geschützt; Preview-Counter, Test-/Staging-/Review-Dateien ausgeschlossen; Cloud-, Nachrichten- und Berichts-Gates als konkrete Integrationsbarrieren markiert. Dokumentationsstand, keine finale Freigabe, keine Produktions-/Backend-/Kontenänderung.
- [x] 24.12.2026: Betreiber bestätigt Anlage, private Speicherung und Anzeige eines Erfahrungsberichts im praktischen Test; längere Wartezeit, Ursache unbestätigt. Anschließend alter Testbereich-Hinweis in der Veröffentlichungsmaske gemeldet. GitHub-Pages-Deployment des Freigabecommits `08ad4569` erfolgreich; der Hinweis war Fallback bei nicht verfügbarer Veröffentlichungssitzung, die genaue Ursache auf dem Betreibergerät nicht bestätigt. Veröffentlichung von der Postfach-Freigabe entkoppelt, aber Sitzungswechsel/Abmeldung/gesperrte Sitzung sowie explizit unbestätigte Konten weiterhin abgewiesen. Fehlendes clientseitiges Bestätigungskennzeichen bei alter Sitzung: Serverstatus zwingend erfolgreich vor allen anderen Veröffentlichungs-RPCs, serverseitige Auth-/Rollenprüfung unverändert. Direktanmeldung rendert Berichte nach Abschluss der Anmeldung erneut; Fallback DE/EN/FR erklärt lokalen Modus bzw. fehlende Zugriffsmöglichkeit, alter Testbereich-Link entfernt; Cache-Versionen aktualisiert. Syntax- und DOM-Modelltest inklusive tatsächlichem App-Seitenadapter bestanden, kein Browser-Login oder echter Versand. Erneute iPhone-Abnahme offen. Keine Datenbank-/Produktionsänderung.
- [x] 24.12.2026: Nach ausdrücklicher Betreiberfreigabe Migration `mva_preview_general_report_publication` im gemeinsamen Supabase-Projekt installiert (unveränderter geprüfter [SQL-Kandidat](review/experience-reports/general-publication-candidate.sql)). Initial geschlossenes Gate und leere Veröffentlichungstabellen verifiziert; 5/5 RLS-Tabellen, 0 direkte Tabellenrechte für anon/authenticated/service_role, public RPC SECURITY INVOKER, privater Dispatcher mit Sitzungs-/Rollenprüfung, anon/service_role ohne EXECUTE. Security Advisor: 16 INFO (+5 erwartete private RLS-Tabellen ohne Policy), 4 bestehende SECURITY-DEFINER-WARN und 1 bestehende Passwortschutz-WARN unverändert. Gate aktiviert und tatsächliche Rollen anon/authenticated ohne Sitzung sowie direkter Tabellenzugriff erneut abgewiesen. App-Schalter nur normale Preview mit Cache-Version aktualisiert. Keine Produktionsoberflächen-, Konto-, Registrierungs- oder privaten Datenänderungen, keine echten Veröffentlichungen und kein Login mit Betreiberkonto. Browser-Abnahme daheim noch offen; [Rückweg](docs/experience-reports-preview-release.md).
- [x] 24.12.2026: Erweiterte Veröffentlichungs-Vorprüfung: gemeinsames Projekt ausschließlich lesend (7 bestätigte berechtigte Konten, genau 1 bestätigter Moderator, Veröffentlichungsschema/RPC nicht installiert). Security-Advisor-Baseline: 11 INFO (RLS ohne Policy), 4 WARN (bestehende öffentliche SECURITY DEFINER-RPCs), 1 WARN (Leaked Password Protection aus). [Erweiterter SQL-Test](review/experience-reports/general-publication-checks.sql) im isolierten Migration-Testprojekt innerhalb BEGIN/ROLLBACK bestanden: tatsächliche Rollen authenticated/anon, geschlossener Gate, direkte Tabellenzugriffe, fehlende/fremde/abgelaufene Sitzung, user_metadata-Rollenspoofing, Bewertung und unmittelbarer Moderatorentzug. Separate Rückrollkontrolle: Schema/RPC nicht vorhanden, Kontenanzahl und Moderatorbestand unverändert. Berichtsliste beim Neuladen geleert, sodass fehlgeschlagene Zugriffsprüfung keine alten Berichte anzeigt; Syntax- und DOM-Modelltest bestanden. Browser-Skript erweitert; Chromium-Wrapper ohne ausführbare Binärdatei, deshalb keine Browser-Abnahme. App- und Backend-Freigabe weiterhin aus, kein Zugriff auf private Texte oder Patricks Konto. Gemeinsame Installation nur nach ausdrücklichem OK; Produktions-App und Registrierung unverändert.
- [x] 24.12.2026: Vom Betreiber ausdrücklich bestätigte 18 farbige, grün-dominierte 3D-Navigationssymbole ohne Berghintergrund in der normalen Preview vorbereitet und übernommen. Transparentes WebP-Sprite, neue Icons für Erfahrungsberichte und Nachrichten, einheitliche Darstellung in Seitenleiste, mobiler Navigation und Mehr-Menü; Beschriftungen weiterhin echte DE-/EN-/FR-Übersetzungen, keine Bildschrift. Top-Info-Globus bleibt erhalten. Zuordnung, CSS/HTML und Übersetzung automatisiert geprüft; anschließende Live-Browser-Prüfung in DE/EN/FR erfolgreich, Textüberlauf bei Erfahrungsberichten durch alten CSS-Stil korrigiert (einheitliche 14 px, mehrzeiliger Umbruch), keine überstehenden Menütexte in allen drei Sprachen. Betreiber-Sichtprüfung der finalen Version offen. Keine Backend-, Produktions- oder Registrierungsänderung.
- [x] 24.12.2026: Profilbild-Zoom vorbereitet: Kreisvorschau, stufenloser Größenregler für neu ausgewählte oder bereits gespeicherte Bilder, zentrierter Ausschnitt, unveränderte JPEG-/Sichtbarkeitsregeln. [Modelltest](tests/account-avatar-zoom-model.test.cjs) bestanden; [Browser-Test](tests/account-avatar-zoom.test.cjs) vorbereitet (Chromium-Binärdatei fehlt in der Ausführungsumgebung). Sichtprüfung in der Preview noch offen. Keine Backend- oder Produktionsänderung.
- [x] 24.12.2026: Erfahrungsberichte für alle bestätigten Benutzer vorbereitet. [SQL-Kandidat](review/experience-reports/general-publication-candidate.sql) und [Rollback-Prüfung](review/experience-reports/general-publication-checks.sql) in MVA Migration Test bestanden; Rückrollkontrolle bestätigt. Neue getrennte Ablage enthält ausschließlich bewusst bestätigte Veröffentlichungskopien, keine privaten Originale oder Tagebuchdaten. Rollen-/Sitzungsprüfung, Gast-Sperre, ausstehende/ausgeblendete Sichtbarkeit, Fremdlöschschutz, Einreichen, Moderation, Meldung, Rückzug/Löschung geprüft. [App-Modelltest](tests/general-publication-model.test.cjs) bestanden: Zustimmung zurücksetzen, exakt übertragene Kopie, privates Original unverändert, Gast/lokal/unbestätigt gesperrt. Browser-Testskript vorbereitet, Chromium in Ausführungsumgebung nicht verfügbar; tatsächlicher Browser-Test offen. Gemeinsame Datenbank, Produktions-App und Registrierung unverändert; App-Schalter aus. Kein Moderatorkonto automatisch berechtigt. [Freigabeplan](docs/experience-reports-preview-release.md).
- [x] 24.12.2026: Nach Betreiberfreigabe Migration `mva_preview_general_mailbox_release_gate` im gemeinsamen Supabase-Projekt installiert; zunächst Pilot-Gate aus, Rechte und Bestand geprüft. Danach Gate und App-Schalter ausschließlich in der normalen Preview aktiviert (Commit `6968ab4090492436d1860de55fe16da4c1f32999`). Read-back: 7 berechtigte Konten (5 ohne Einladung), 0 nicht zulässige; ohne Sitzung und als anon gesperrt. Bestand weiterhin 2 Profile, 1 Kontakt, 4 Nachrichten. Gate-RLS aktiv, kein direkter Zugriff für authenticated. Keine Änderung der Produktions-App, Registrierung oder Tagebuchdaten; kein erneuter Kontakttest. Security Advisor meldet bewusst private RLS-Tabelle ohne Policy (INFO) und geschützte öffentliche SECURITY-DEFINER-Funktion für offiziellen Versand (WARN); Zugriff per serverseitig geprüftem Betreiberflag und Sitzung, derzeit 0 Betreiber. [Details und Rückweg](docs/community-preview-rollout.md).
- [x] 24.12.2026: Betreiber bestätigt Browser-Abnahme mit zwei regulären Bestandskonten außerhalb des bisherigen Nachrichtendienst-Piloten: beide Postfächer aktiviert, Kontaktanfrage vom zweiten an das erste Konto, Annahme im ersten Konto, Nachricht vom ersten an das zweite und Antwort in Gegenrichtung jeweils erfolgreich empfangen. Keine privaten Nicknames oder Nachrichteninhalte im Repository festgehalten. Kein weiterer Wiederholungstest erforderlich.
- [x] 24.12.2026: Betreiber hat ein separates bestätigtes MVA-Konto anstelle seines normalen Benutzerkontos bestimmt. Serverflags für offiziellen Einzelversand und Erfahrungsbericht-Moderation ausschließlich diesem Konto zugewiesen; Read-back: genau ein Betreiber und ein Moderator, identisches bestimmtes Konto. E-Mail nicht im öffentlichen Repository festgehalten. Kein normaler Nickname geändert; offizieller Absendername muss geschützt und von frei wählbaren Nicknames getrennt bleiben. Keine Nachricht gesendet und das Veröffentlichungsbackend bleibt aus.
- [x] 24.12.2026: Geschützte Einzelversand-Oberfläche und Empfängersuche vorbereitet. [SQL-Kandidat](review/community-preview/official-lookup-candidate.sql) mit öffentlichem SECURITY INVOKER und separatem privaten Lookup, [Rollback-Test](review/community-preview/official-lookup-checks.sql) im MVA Migration Test bestanden und Rollback bestätigt. Nur exakter eindeutiger Nickname, keine E-Mail/Kontoliste; serverseitige aktuelle Rolle/Sitzung, Ablehnung unzulässiger Konten und sofortiger Rollenentzug; geschützter offizieller Absender, Zustellung und Wiederholung ohne Duplikat geprüft. [App-Modelltest](tests/official-mailbox.test.cjs) bestanden. Keine echte Nachricht gesendet; gemeinsame Freigabe noch offen.
- [x] 24.12.2026: Betreiber genehmigte gemeinsame Backend-Installation und Aktivierung ausschließlich in der normalen Preview. Migration `mva_preview_official_operator_lookup` installiert; kein direkter Tabellenzugriff oder Alt-Schema-Grant, öffentlicher INVOKER und anon-/sitzungsloser Zugriff gesperrt. Genau ein Betreiber, 6 vorhandene Nachrichten und 0 offizielle unverändert. Security Advisor unverändert; keine echte Nachricht, keine Registrierung, kein Produktions-Frontend geändert.
- [ ] Ein Browser-Abnahmetest für offiziellen Einzelversand (Betreiber → bestimmtes Testkonto, geschützter Absender, normale Nutzer ohne Betreiberoberfläche); Erfahrungsbericht-Moderation nach separater Freigabe abnehmen.
- [x] 24.12.2026: Allgemeine Postfachfreigabe vorbereitet: [SQL-Kandidat](review/community-preview/general-release-candidate.sql), [gezielter Rollback-Test](review/community-preview/general-release-checks.sql) und [App-Test](tests/community-general-release.test.js). Bestätigtes Konto ohne Einladung kann nach Freigabe und eigener Namensbestätigung ein Postfach aktivieren; Kontaktanfragen standardmäßig aus. Gast/lokal/unregistriert nur vorhandenes Demo-Postfach, keine echten RPCs. Unbestätigte, anonyme und abgelaufene Sitzungen abgewiesen. Offizielle Einzelnachrichten ausschließlich durch serverseitig autorisierte Betreiber; normale Nutzer abgewiesen. Rückschaltung auf Pilot geprüft. SQL-Test im isolierten Projekt bestanden und Rollback bestätigt; App-Gate/Badge-Test bestanden. Zum Zeitpunkt dieser Vorbereitung blieben gemeinsames Backend und `generalReady` unverändert/aus; anschließend separat freigegeben (siehe folgenden Aktivierungseintrag). Bestehende Daten und Kontakte wurden nicht verändert. Kein erneuter Kontakt-Praxistest.
- [x] 24.12.2026: Nutzer bestätigt nach Ablauf der 24-Stunden-Wartefrist erneute Kontaktanfrage Testkonto 2 → Testkonto 1, Annahme durch Testkonto 1 und erfolgreichen Nachrichtenversand/Empfang in beiden Richtungen. Der Kontakt bleibt bewusst bestehen, um keine neue Wartefrist auszulösen. Kein allgemeiner Nachrichten-Release; Entfernen ohne Blockierung bei Bedarf im gebündelten abschließenden Rollen-/Sitzungstest prüfen.
- [x] 24.12.2026: Erster Doppel-Export-Praxistest vom Nutzer mit dem berechtigten Testkonto 1 bestätigt: beide verschlüsselten lokalen Dateien authentifiziert zurückgelesen; Konto, Paar, Originale, portable Kopien und aktueller Cloud-Stand bestätigt. 3/7 Gruppen übereinstimmend, 4 abweichend (entries, game, controlledVaping, settings); 2 Medienwerte je Stand. Keine Schreibfreigabe, keine Sicherungen/Passphrasen an QA übermittelt.
- [x] Lokalen [Sicherungsvergleich](review/cloud-release/compare-backups.html) für das bestätigte Doppel-Export-Dateipaar erstellt: nur lokal entschlüsselt, Paar-/Kontobindung und Authentifizierung geprüft, Eintrags-ID-/Änderungszählung, XP/Coins/Quest-/Kurszahlen und Feldabweichungen für Kontrolliertes Vapen/Einstellungen; anonymisierte Zusammenfassung und optionale private Details. Chromium offline und echte synthetische Exportdateien bestanden; keine Netzwerkverbindung nach Seitenladen, keine Änderung/Übernahme.
- [x] 24.12.2026: Nutzerbestätigter Offline-Inhaltsvergleich des bereits authentifizierten Doppel-Exports von Testkonto 1. 3/7 Gruppen exakt gleich; Tagebuch Legacy/Gruppen 89/90 (89 identisch, 1 ausschließlich Gruppen, 0 ausschließlich Legacy, 0 geänderte gleiche IDs, Reihenfolge unverändert); Spiel XP 37/40, Coins 13/13, Quests 2/2, Kurse 0/0 (1 Feld abweichend, 3 gleich); Kontrolliertes Vapen: Legacy-Gruppe fehlt, Gruppenobjekt ohne Felder; Einstellungen: Legacy-Gruppe fehlt, 1 Feld ausschließlich im Gruppenstand. Zwei Medienwerte je Stand. Nur aggregierte Nutzerrückmeldung, keine privaten Sicherungsinhalte, keine Schreibfreigabe.
- [x] 24.12.2026: Betreiber bestätigt Plausibilität des zusätzlichen Tagebucheintrags, 40 XP und Einstellungsfelds und gibt ausdrücklich die Vormerkung des **Gruppenstands als Zielstand für Testkonto 1** frei. Entscheidung gilt für die verifizierte Momentaufnahme (90 Einträge, 40 XP); Legacy- und Gruppen-Originalsicherung unverändert erhalten. Ausschließlich planerische Vormerkung, kein Schreib-/Migrationsauftrag, kein Ändern der Konto-Marker oder Daten.
- [ ] Vor späterem Übergang Testkonto 1 frische Konto-/Ciphertext-/Revisions-/Medien-Baseline-Prüfung, bei Abweichung erneuter Doppel-Export und Entscheidung. Zwei weitere betroffene Konten separat autorisieren, Doppel-Export/Abgleich abschließen; Paket-Import/Wiederherstellung noch nicht abgenommen. Exklusiver Guard und Runtime erst nach gesonderter Betreiberfreigabe. Keine Produktionsfreigabe.
- [x] 24.12.2026: Veraltete Angabe „fünf App-Designs“ in den Einstellungen DE/EN/FR auf die dynamische Anzahl der tatsächlich verfügbaren Designs umgestellt (derzeit 10); lokaler Chromium-Test bestätigt die Anzeige und zehn auswählbare Designs.
- [x] Postfach-Pilot für eingeladene Preview-Konten. Bei der Aktivierung ist der Empfang von Kontaktanfragen wählbar (Voreinstellung Nein). Der Nickname bleibt bestätigungspflichtig. Bestehende Postfächer zeigen Änderungen erst nach bestätigter Serverantwort als gespeichert an. Elf [Offline-Tests](tests/inbox-preferences.test.cjs) bestanden, insgesamt 40/40.
- [ ] Kontaktanfragen mit den beiden Testkonten nach Neuanmeldung prüfen. Erstaktivierung mit noch nicht aktiviertem Testprofil separat testen. Allgemeine Freigabe und automatische Bereitstellung bleiben offen.
- [x] Vorhandene Geräteanhänge in der Preview auf PC (Chrome) und iPhone (Safari) geprüft. Dieselbe PDF-Anleitung ließ sich auf beiden Geräten vollständig öffnen und anzeigen, auf dem iPhone auch durchblättern und schließen. Dasselbe Gerätefoto wurde auf beiden Geräten vollständig und korrekt angezeigt.
- [x] Manueller Galerietest in der Preview mit demselben Konto auf PC (Chrome) und iPhone (Safari) bestanden. Großansicht auf beiden Geräten und Schließen-Schaltfläche auf dem iPhone geprüft. Nach Upload am PC und Neuladen auf dem iPhone ließen sich beide Fotos auf beiden Geräten öffnen. Nach Löschen des Testfotos auf dem iPhone und Neuladen am PC blieb auf beiden Geräten nur das lesbare Original. Der separate Zugriffstest mit zwei Konten und die Prüfung auf verbliebene Speicherobjekte stehen noch aus.
- [x] Fünf weitere [Offline-Medientests](tests/media-recovery.test.cjs) bestanden, insgesamt 29/29. Geprüft wurden Wiederverwendung, gleich große Ersatzdatei, Lesefehler, Bereinigung bei unterbrochener Verifikation und ein synthetischer 3-MiB-Datensatz. Der echte Storage-Test bleibt offen.
- [x] Preview-Abmeldung stoppt bei fehlender Sitzung, fehlendem Schlüssel und Änderungen während der letzten Speicherung. Fünf Offline-Tests einschließlich Wiederholung bestanden.
- [x] Zwölf Struktur- und Versionsprüfungen der Rechtstexte sowie sieben [Speichersimulationen](tests/storage-simulation.test.cjs) bestanden. Konto B muss im [Medientest](review/cloud-release/storage-live-test.cjs) eigene Daten schreiben und wieder lesen können. Unklare Löschbestätigungen führen zum Fehler.
- [ ] Echter Storage-Lauf mit zwei autorisierten Testanmeldungen und anschließender unabhängiger Kontrolle auf null Testobjekte. Zugangsdaten und direkter API-Zugang fehlen in der Testumgebung. Keine Produktionsfreigabe.
- [x] Manueller Paralleltest am 24.12.2026 mit demselben Preview-Konto auf PC (Chrome) und iPhone (Safari). Nach Neuladen kamen neue Einträge in beiden Richtungen an (13 → 14 → 15).
- [x] Bei 16 Einträgen auf dem iPhone und 15 am PC brach die App die PC-Abmeldung mit Versionskonflikt ab. Nach Neuladen waren am PC alle 16 Einträge sichtbar, auch nach regulärer Abmeldung und erneuter Anmeldung. Die lokale Eintragszahl direkt nach der Abmeldung wurde nicht separat protokolliert.
- [x] Drei Testeinträge am PC gelöscht. Ausgangsbestand nach Neuladen auch auf dem iPhone bestätigt (13 Einträge, 23 Geräte, 6 Sorten, 1 Foto). Die Fotoanzahl allein bestätigt keine Dateiintegrität.
- [x] Manueller Sprachtest am 24.12.2026 in der Preview bestanden. Impressum, Datenschutz, Datensicherheit und AGB wechselten auf PC (Chrome) und iPhone (Safari) erfolgreich zwischen Deutsch, Englisch und Französisch.
- [x] Leitbild am 24.12.2026 ebenfalls auf PC (Chrome) und iPhone (Safari) in Deutsch, Englisch und Französisch erfolgreich getestet. Damit sind alle 10 Kombinationen aus fünf Seiten und zwei Browsern bestätigt.

## Sprachwechsel auf Rechteseiten (23.12.2026)
- [x] Alle vier eingebetteten Rechtstexte vollständig als EN-/FR-Arbeitsübersetzungen der deutschen Preview-Entwürfe ergänzt; Übersetzungen ausdrücklich als ungeprüft gekennzeichnet und deutsches Referenzdokument separat verlinkt.
- [x] Sprachwechsel nutzt vorhandenen App-Render, Footer und Seitenmenü in DE/EN/FR lokalisiert und mit App-Routen verknüpft. Versionsprüfung verhindert die Anzeige nicht mehr passender Übersetzungen; dann wird das deutsche Original mit lokalisiertem Hinweis geladen. Keine Änderung der Annahmeversionen oder Produktionsdokumente.
- [x] JavaScript-Syntaxprüfung, 12 Dokument-/Sprachkombinationen im DOM-Testdouble, Fallback bei geänderter Quelle und schneller Sprachwechsel erfolgreich. Browser- und Mobiltest am 24.12.2026 bestanden. Juristisch-fachliche Übersetzungsprüfung offen.

## Rechtliche Dokumente in der App (23.12.2026)
- [x] Impressum, Datenschutz, Datensicherheit und AGB im Preview-App-Hauptbereich aus denselben eigenständigen HTML-Dokumenten geladen, mit App-Design und Navigation; Footer und Direktaufrufe verknüpft. Eigenständige Info-/Rechtstextseiten bleiben erhalten. Nur freigegebene Text-/Linkelemente übernommen; Ladefehler und verspätete Antworten abgefangen.
- [x] Entwürfe Datenschutz und Datensicherheit auf 23.12.2026, AGB auf 0.2 aktualisiert: Community-Postfach, Kontaktanfragen/Sperren, Lesestatus/Meldungen, Grenzen der Verschlüsselung, private Erfahrungsberichte und noch gesperrte Veröffentlichung. Impressum inhaltlich unverändert. Rechtsdokument-Versionen im Preview-Kontoabgleich nachgeführt.
- [x] Node-Syntaxprüfung für app.js und app-legal.js bestanden. Preview-Repository aktualisiert; Produktion und Supabase unverändert.
- [x] Manueller Anmeldetest mit einem bestehenden Preview-Konto (24.12.2026) bestätigt. Nach Aktualisierung der rechtlichen Dokumente erschien die Abfrage. Nach der Bestätigung wurde sie bei unveränderten Dokumentversionen nicht erneut angezeigt.
- [ ] Abschließende Rechts-/Datenschutzprüfung vor allgemeiner Freigabe. Keine DSGVO-Konformitätsgarantie.

## Cloud-Freigabe – echter isolierter Medien-Speicher: Einrichtung (23.12.2026)
- [x] Vorprüfung ausschließlich **MVA Migration Test** (gnnikcsnqhbuvfjowlmo): kein Storage-Bucket und keine Objekt-Policies vorhanden. Privaten Bucket `mva-private-media` über Supabase-Dashboard angelegt, anschließend via Katalog verifiziert: public=false, 4 MiB, nur application/octet-stream, 0 Objekte, RLS aktiv. Kein Eingriff in Storage-Objektmetadaten oder Produktion.
- [x] [Test-Policies](review/cloud-release/storage-test-policies.sql) ausschließlich im Migrationstest installiert und per Katalog bestätigt: SELECT/INSERT/DELETE nur authenticated, gültige Staging-Einladung/Sitzung und eigener UUID-Ordner mit .bin-Pfad. Keine UPDATE/Upsert-Policy oder öffentlichen Zugriffsrechte hinzugefügt. Produktionsregeln später getrennt entscheiden.
- [x] [Echter Storage-API-Test vorbereitet](review/cloud-release/storage-live-test.cjs), Node-Syntaxprüfung bestanden. Fest an isoliertes Projekt gebunden, expliziter Opt-in, zwei disposable eingeladene Testkonten, niemals service_role-Key, synthetische Dateien, echte AES-GCM-Adapter, eigener Read-back, fremder/unauthentifizierter Zugriff, Cleanup. Keine Zugangsdaten im Repository; benötigt authentifizierte Testkonten und erlaubten API-Netzwerkzugriff. Kein tatsächlicher Upload-/Download-Nachweis in diesem Schritt.
- [ ] Echter Test mit zwei autorisierten Testkonten und separatem Bucket-Read-back auf 0 Testobjekte; danach Medien-/Rückweg-RPC-Integration und Browser-/Auth-Refresh. Keine Produktionsfreigabe. Referenz: https://supabase.com/docs/guides/storage/schema/design und https://supabase.com/docs/guides/storage/security/access-control.

## Cloud-Freigabe – verschlüsselter Medien-Rundlauf (23.12.2026)
- [x] [WebCrypto-Regression](tests/cloud-encrypted-media-roundtrip.test.cjs) mit tatsächlichen Preview-JS-Modulen und direkt aus app.js extrahierten Legacy-Krypto-Funktionen; Node-WebCrypto AES-GCM/PBKDF2 und synthetischer In-Memory-HTTP-/Storage-Adapter. Keine echten Dateien, Benutzer, Netzwerk- oder Datenbankzugriffe.
- [x] Beide Legacy-Formate v1 und v2 erfolgreich: Ausgangssnapshot verschlüsselt, mit neu abgeleitetem Schlüssel entschlüsselt, synthetisches Foto, Gerätebild und PDF (4 Referenzen/3 verschiedene Dateien) separat verschlüsselt hochgeladen, Doppelreferenz wiederverwendet, 7/7 verschlüsselte Datengruppen geschrieben/entschlüsselt, alle 4 Referenzen bytegenau bestätigt. Rückweg hebt Referenzen wieder zu Data-URLs auf; neu verschlüsselter Snapshot nach Schlüssel-Reset identisch zum Original; v2 zusätzlich per Recovery-Code entschlüsselt. Rückweg-Vorbereitung erzeugt keine Storage-/Data-Schreib- oder Löschvorgänge.
- [x] Negativtests je Format: manipulierte/fehlende Mediendatei, falscher Schlüssel/fremde Referenz, falscher MIME/Größe, falsche Gruppen-AAD/Eigentümer, fehlende Gruppe, Sitzungswechsel, Revisions- und Inhaltsänderung bei gleicher Revision führen zu Sicherheitsstopp. Keine stillen Fallbacks.
- [ ] Echter Supabase-Storage-/RLS-Rundlauf mit künstlichen Dateien im isolierten Projekt; tatsächlicher Browser-/GoTrue-Test und Rückweg-RPC-Aufruf inklusive zusätzlich erwarteter verschlüsselter Gruppen-Payloads (der bisherige Codec liefert nur Revisionen), Client-Busy-/Read-back, Dienstrechte/direkte Revisionsintegrität. Kein Test tatsächlicher Bild-/PDF-Darstellung, keine Produktionsübernahme.

## Cloud-Freigabe – Client-Sicherheitsstopp (23.12.2026)
- [x] Preview `cloud-data.js` und `app.js` angepasst, Cache-Versionen der Preview-Shell aktualisiert. Typisierte serverseitige Ablehnungen (55P03/MVA_CLOUD_TRANSITION_BUSY, neue und bisherige Modus-Guards) werden vor einem Recovery-Read-back erkannt, nicht als Netzwerkfehler gewertet, nicht automatisch wiederholt und blockieren weitere normale Speicherungen derselben geöffneten Sitzung. Kein Erfolgsstatus/kein Hochzählen gespeicherter Revision, unveränderte offene Daten und bestehende Recovery-Kopie; DE/EN/FR Hinweis zu JSON-Backup und anschließendem Neuabgleich. HTTP-Fehlercode erhalten. Legacy und Gruppen-Runtime behandelt. Kein Installieren von Datenbankkandidaten, keine Produktion.
- [x] Lokale Node-Syntaxprüfung beider vollständiger Dateien und [Regression](tests/cloud-transition-client.test.cjs) erfolgreich: simulierte Busy-/Mode-Codes/verschachtelte Fehler, AES-GCM-Synthetic-Fixtures, explizite Busy-Ablehnung ohne Read-back/Retry, Recovery-Callback vorher, weitere Aufrufe derselben Sitzung blockiert, gewöhnlicher Netzwerk-Retry weiterhin erfolgreich, beide App-Speicherwege mit unverändertem offenen Zustand und nicht bestätigter Revision. Mock-HTTP, kein echter Browser- oder Backend-Test.
- [ ] Browser-Prüfung mit isoliertem Konto und realer Busy-Antwort, Recovery-Export/Neuabgleich und Auth-Refresh, konkrete Übergangs-RPC-Anbindung, Dienstrechte, direkte Revisionsintegrität, verschlüsselter Medien-Rückweg. Keine allgemeine Release-Freigabe.

## Cloud-Freigabe – parallele Umschaltung bei bereits laufendem Schreiber (23.12.2026)
- [x] Gegenrichtung des Zwei-Sitzungs-Tests ausschließlich MVA Migration Test, erneutes privates Fixture-Schema mit künstlichen Konten-/Session-/Cloud-Tabellen, keine öffentlich installierten RPCs; ursprünglicher Versuch mit Cron 12 scheiterte wegen mehrdeutiger Phasen-Spaltenreferenz im Testharness (kein Funktionsfehler), Job entfernt, Harness korrigiert.
- [x] Aktivierung: B PID 1229094 (Cron 13) schrieb zuerst einen neueren Legacy-Snapshot und hielt Konto-Share-Lock plus Advisory-Marker; A PID 1229095 erwischte diese Sperre, Aktivierungs-RPC erhielt MVA_CLOUD_TRANSITION_BUSY. B commit erfolgreich; separater Read-back neuer Snapshot/Legacy-Modus/0 Gruppen. Alte Baseline nach Commit abgewiesen; erst aktualisierte Baseline erlaubte 7/7 Aktivierung.
- [x] Rückweg: B PID 1229105 (Cron 14) schrieb zuerst entries Revision 2 und neuen Payload; A PID 1229109 erhielt Busy bei gehaltenem Lock. Read-back bestätigte Gruppenmodus, Revision 2 und Payload B. Alter Revisionsstand wurde beim Rückweg abgewiesen; nach neuem Read-back erfolgreich wieder Legacy-Modus, alle sieben Gruppen inklusive neuer Revision 2 erhalten. Restore-Snapshot synthetisch, kein Nachweis echter Medienrekonstruktion.
- [x] Fixture ausdrücklich entfernt; 0 verbliebene Testjobs, vorher vorhandener anderer Cron-Job blieb erhalten. Keine Produktion verändert.
- [ ] Weiter: Dienstrechte und direkte Revisionsintegrität, Client-Busy-/Read-back-Verhalten, Verschlüsselung/Medien-Rückweg, echte GoTrue-/Browser-Integration. Kein genereller Deadlock-Freiheitsnachweis, keine Produktionsfreigabe.

## Cloud-Freigabe – parallele Umschalt-RPCs (23.12.2026)
- [x] [Zwei-Sitzungs-Test](review/cloud-release/transition-parallel-fixture-test.sql), ausschließlich MVA Migration Test, privates Schema ohne Zugriff für öffentliche Rollen, künstliche Account-/Session-/Cloud-Tabellen; tatsächliche Kandidatenlogik mit umgebogenen Referenzen, simulierte Claims und Fixture-Stagingprüfung. Keine öffentlichen Auth-/Cloud-Tabellen verändert.
- [x] Aktivierung: A PID 1228990 hielt Kontozeile und transaktionsgebundene Marker-Sperre; B PID 1228991 (Cron 10) erhielt bei zweiter Aktivierung und Legacy-DML jeweils MVA_CLOUD_TRANSITION_BUSY (55P03), während A die Sperre hielt. A aktivierte anschließend erfolgreich; 7/7 Revision 1, Legacy-Baseline unverändert.
- [x] Rückweg: A PID 1229017, B PID 1229018 (Cron 11), gleiches Verfahren; B erhielt bei konkurrierendem Rückweg und Gruppen-DML kontrolliert Busy. A stellte Legacy-Snapshot wieder her, alle 7 Gruppen inkl. Payloads/Revisionen unverändert. Kein ungeplanter Cron-Fehler, 0 Testjobs, Fixture vollständig entfernt; vorher vorhandener anderer Cron-Job unverändert; Kandidaten nicht öffentlich installiert.
- [ ] Noch zu testen: Gegenrichtung (Schreiber hält bestehende Sperre vor Übergang), Parallelität mit tatsächlichen Auth/RLS-Tabellen, Client-Reaktion auf Busy/Antwortverlust (kein blinder Retry), Dienstrechte und direkte Revisionsintegrität, verschlüsselter Medien-Rückweg. Ergebnis ist kein genereller Deadlock-Freiheitsnachweis. Keine Produktionsfreigabe.

## Cloud-Freigabe – atomarer Rückweg (23.12.2026)
- [x] [Review-RPC](review/cloud-release/restore-groups-review.sql): gleicher freigabe-/sitzungsgebundener Aufruf wie Aktivierung, private SECURITY-DEFINER-Implementierung, öffentlicher INVOKER-Wrapper. NOWAIT-Kontensperre und kanonische Gruppen-Lock-Reihenfolge, vollständige Prüfung aller sieben Revisionen UND exakter zuvor gelesener Gruppen-Payloads sowie Legacy-Baseline. Zusätzlicher Parameter für Gruppen-Payloads ist bewusste Änderung des Review-Clientvertrags; direkte DML kann momentan Payload ohne Revisionswechsel ändern. Legacy-Formatprüfung mit fail-closed NULL-Behandlung für beide Formate; atomarer Markerwechsel und Legacy-Update, keine Gruppenlöschung.
- [x] [Rollback-Integrationstest](review/cloud-release/restore-groups-rollback-test.sql) ausschließlich MVA Migration Test mit beiden Übergangs-RPCs, tatsächlichen Guards/Tabellen und zwei künstlichen Konten. Aktivierungsregression bestanden; Rückweg: unberechtigter Nutzer/fremde Sitzung, fehlende Payloadversion/unvollständiger v2-Umschlag, unvollständige Revisionen, Revisionskonflikt, tatsächlich geänderter Ciphertext bei gleicher Revision, Legacy-Baseline-Konflikt abgewiesen. Absichtlich ausgelöster Fehler in Legacy-UPDATE nach Markerwechsel rollt vollständig zurück; Legacy-Schreiben bleibt gesperrt. Erfolgreicher Rückweg stellt Snapshot wieder her, alle 7 Gruppen inkl. Payloads/Revisionen bleiben unverändert, veralteter Gruppenschreiber und Wiederholung abgewiesen, Blind-Reaktivierung bei vorhandenen Gruppen gesperrt, zweites Konto unberührt, anon/service_role ohne EXECUTE.
- [x] Separater Read-back nach ROLLBACK: 0 Testkonten/Sitzungen/Gruppen/Legacy-Saves; private Review-Schema, beide RPCs und Guard nicht installiert. Keine Produktionsdaten oder echten Konten verändert. Die Test-Payloads sind synthetische Format-Fixtures, kein kryptografischer oder Medien-Nachweis.
- [ ] Weiter: tatsächlich parallele Übergangs-RPCs mit dem korrigierten Guard, Dienstrechte und direkte DML/Revisionsintegrität, Client-Busy-/Read-back-/Auth-Refresh-Verhalten, Verschlüsselung/Medien-Rückweg, Umgang mit erhaltenen Gruppen bei erneuter Aktivierung, endgültige Freigaberegeln und Adapter für zusätzliche RPC-Parameter. Keine Produktionsfreigabe.

## Cloud-Freigabe – atomare Erstaktivierung (23.12.2026)
- [x] [Review-RPC](review/cloud-release/activate-groups-review.sql) für atomare Erstaktivierung: private SECURITY-DEFINER-Implementierung, öffentlicher SECURITY-INVOKER-Wrapper, keine fremde Benutzer-ID als Parameter; tatsächliche Auth-Sitzung, Staging-Einladung und ausdrücklicher neuer serverseitiger Freigabemarker `mva_cloud_transition_allowed=true` erforderlich. Marker ist bewusst ein Review-Vorschlag, kein bereits freigegebener Produktionsvertrag. Konten-/Legacy-Sperren NOWAIT, Vergleich der Legacy-Baseline, exakt sieben formatgültige Gruppen mit Revision 1, keine vorhandenen Gruppen, atomarer Markerwechsel und Anlage aller Gruppen. Legacy-Snapshot bleibt erhalten. 
- [x] [Rollback-Integrationstest](review/cloud-release/activate-groups-rollback-test.sql) ausschließlich MVA Migration Test mit echter Tabellen-/Guard-/RLS-Umgebung, SQL-Rolle authenticated, simulierten JWT-Claims und zwei künstlichen Konten. Erfolgreich: fehlende Freigabe und fremde Sitzung abgewiesen, unvollständiges Gruppenobjekt und falsche Revision abgewiesen, veraltete Baseline abgewiesen; künstlicher Fehler bei Gruppe settings nach mehreren Inserts rollt alles zurück, anschließende erfolgreiche Aktivierung 7/7 Revision 1, alter Legacy-Schreiber gesperrt, Wiederholung gesperrt, zweites Konto unberührt, anon/service_role ohne EXECUTE auf öffentlichem RPC.
- [x] Separater Read-back nach abschließendem ROLLBACK: 0 Testkonten, 0 Test-Sessions, 0 Gruppen, 0 Legacy-Saves, privates Schema und RPC/Guard nicht installiert. Keine echten Daten oder Produktion verändert.
- [ ] Weiter: Rückweg-RPC mit derselben Autorisierung und NOWAIT-Reihenfolge, tatsächlicher Zwei-Sitzungs-Test der neuen RPCs, Medien-/Verschlüsselungsnachweis, Client- und Auth-Refresh-Behandlung, Dienstrechte und endgültige Freigaberegeln. Staging-Funktion ist testspezifisch; Produktionsautorisierung gesondert definieren. Keine Produktionsfreigabe.

## Cloud-Freigabe – Auth-/RLS-Integration und Löschkaskaden (23.12.2026)
- [x] [Rollback-Integrationstest](review/cloud-release/guard-cascade-integration-rollback-test.sql) ausschließlich **MVA Migration Test**: beide Review-Kandidaten vorübergehend auf tatsächliche Cloud-Tabellen/RPCs angewandt, zwei künstliche, nicht loginfähige Auth-Identitäten und temporäre Sessions verwendet; SQL-Rolle authenticated mit simulierten JWT-Claims und tatsächlichen restriktiven RLS-Regeln. Kein GoTrue-/Browser-Login. Konten ausschließlich synthetisch.
- [x] Verifiziert: Legacy-Konto darf Legacy-Snapshot schreiben, wird beim Gruppen-RPC abgewiesen; Gruppen-Modus blockiert Legacy-Update, 7/7 Gruppen über kanonischen Batch initialisiert, Rückgabe in Eingabereihenfolge und vorheriger Legacy-Snapshot unverändert; zweites Konto sieht keine fremden Spielstände/Gruppen. Markerwechsel hier gezielt durch Administrator im Test, nicht über fertigen Übergangs-RPC.
- [x] **Releaserelevanter Löschfehler bestätigt:** ursprünglicher NOWAIT-Guard blockiert ON DELETE CASCADE mit MVA_CLOUD_ACCOUNT_MISSING; künstliches Konto und 7 Gruppen bleiben nach Fehler erhalten. [Korrigierter Review-Kandidat](review/cloud-release/exclusive-write-guards-nowait-cascade.sql): DELETE bei bereits fehlender übergeordneter Auth-Zeile zulassen (Voraussetzung intakte FK-Kaskaden); INSERT/UPDATE ohne Auth-Zeile bleiben gesperrt. Erneute Löschung erfolgreich, Konto/Session/Legacy/alle Gruppen entfernt, zweites Konto/Sitzung/Legacy unverändert.
- [x] Abschließender ROLLBACK separat bestätigt: 0 Testkonten, 0 Test-Sessions, 0 Gruppen, 0 Legacy-Saves; Kandidat nicht installiert, ursprünglicher Batch-RPC weiterhin aktiv. Keine Produktion verändert.
- [ ] Weiter offen: atomare produktionsgeeignete Übergangs-RPCs, tatsächliche parallele Auth-Integration mit korrigiertem NOWAIT-Guard, Dienstrechte, Client-Busy-Behandlung und verschlüsselter Medien-Rückweg. Keine allgemeine Freigabe.

## Cloud-Freigabe – kanonische Batch-Reihenfolge: Paralleltest (23.12.2026)
- [x] Ausschließlich **MVA Migration Test**, neu angelegtes privates Schema ohne Zugriff für anon/authenticated/service_role; zwei künstliche UUIDs mit je 7 synthetischen Gruppen auf Revision 1 (keine echten Auth-Konten). Kandidatenfunktion aus `review/cloud-release/batch-canonical-order.sql` kopiert und nur Tabellen-/Auth-Referenz auf Fixture (transaktionslokale künstliche Identität) angepasst. Keine öffentliche RPC ersetzt.
- [x] Zwei tatsächliche Sitzungen: A (PID 1214918) speicherte Request photos, entries auf Revision 2 und bewahrte die ursprüngliche Antwortreihenfolge photos, entries; B (PID 1214919, temporärer Cron-Job 9) versuchte in gegenläufiger Reihenfolge devices, entries, photos mit erwarteter Revision 1. Der Lock-Nachweis erfolgte in A direkt über `pg_blocking_pids`: B wartet auf A. B erhielt nach A-Commit ausschließlich den erwarteten `MVA_REVISION_CONFLICT`; Joblauf 17:09:34.327–17:09:34.352 UTC erfolgreich und Job selbst entfernt.
- [x] Separater Read-back: entries und photos nur mit A-Payload auf Revision 2; devices trotz vorgelagerter Aktualisierung in B vollständig auf Revision 1 zurückgerollt; alle übrigen Gruppen unverändert, zweites künstliches Konto 7/7 unverändert. Damit parallele, gegenläufig sortierte Eingaben, kontrollierte Konfliktbehandlung und atomarer Rollback für dieses Fixture erfolgreich.
- [x] Aufräumkontrolle: Fixture-Schema vollständig entfernt, 0 Testjobs, vorher bereits vorhandener anderer Cron-Job unverändert; tatsächliche öffentliche Batch-RPC weiterhin nicht installiert/umgestellt. Technisches Cron-Ausführungsprotokoll bleibt erhalten. Keine Produktion oder echten Spielstände gelesen/geändert.
- [ ] Nächster Pflichtnachweis: Kandidat mit tatsächlichen Auth-/RLS-Regeln und NOWAIT-Guard in rollback-geschütztem isoliertem Test, Kontolöschkaskaden und Dienstrechte, Client-Busy-Behandlung und verschlüsselter Medien-Rückweg. Dieser Paralleltest belegt keine allgemeine Deadlock-Freiheit und keine Produktionsfreigabe.

## Cloud-Freigabe – kanonische Batch-Reihenfolge (23.12.2026)
- [x] [Review-Kandidat](review/cloud-release/batch-canonical-order.sql) aus tatsächlich installiertem Batch-RPC abgeleitet: Schreibphase sortiert Datengruppen deterministisch nach `COLLATE "C"`, Validierung, Revisionskontrolle und atomare Fehlerbehandlung bleiben unverändert. Ergebnisarray wird wieder in ursprünglich angeforderte Reihenfolge gebracht (Client-Vertrag). Transaktionsskript ist bewusst standardmäßig mit ROLLBACK versehen.
- [x] Lesender SQL-Logiktest im isolierten **MVA Migration Test**, keine echten Tabelleninhalte: sämtliche 13.699 geordneten Teilmengen der sieben Gruppen mit 1–7 Elementen geprüft (7/42/210/840/2520/5040/5040). Alle bestanden: kanonische Ausführungsreihenfolge und vollständige ursprüngliche Ergebnisreihenfolge inklusive Revision. Der Test umfasst nur die SQL-Sortier-/Rückgabeausdrücke, noch keine Ausführung der Kandidatenfunktion.
- [ ] Nächster Pflichtnachweis: zwei reale Datenbanksitzungen mit entgegengesetzt sortierten synthetischen Schreibrequests, Start aller Gruppen auf Revision 1, Konflikt und vollständiger Rollback des unterlegenen Batches, erfolgreicher Read-back und restlose Fixture-Bereinigung. Anschließend Auth-/RLS-Integration und NOWAIT-Guard mit Kaskadenprüfung. Keine globale Deadlock-Freiheitsgarantie; keine Installation und keine Produktionsfreigabe.

## Cloud-Freigabe – Auth-/RLS-Integrationsvorprüfung (23.12.2026)
- [x] Ausschließlich **MVA Migration Test**, lesender Metadaten-/Katalogabgleich; keine Auth-Benutzer, Spielstände oder Mediendaten gelesen oder verändert.
- [x] RLS auf `mva_saves` und `mva_data` aktiv. Eigentümerregeln für authentifizierte Nutzer sind permissiv; die Einladungsregel ist auf beiden Tabellen ausdrücklich RESTRICTIVE (zusätzliche UND-Bedingung). Die Einladungsfunktion verlangt eine serverseitige App-Metadaten-Freigabe und eine gültige Sitzung. Beide Tabellen besitzen eine FK-Kaskade zu auth.users. Dies ist eine Katalogprüfung, kein neuer End-to-End-Zugriffstest.
- [x] Die aktuellen Single-/Batch-Schreib-RPCs laufen als SECURITY INVOKER; EXECUTE für authenticated vorhanden, für anon und service_role nicht vorhanden. Der vorhandene Gruppen-Trigger ist weiterhin die bisherige Runtime-Variante; der NOWAIT-Kandidat ist nicht installiert.
- [x] Konkreter weiterer Review-Befund: Der Batch-RPC übernimmt die Schreibreihenfolge aus dem Eingabearray. Eine deterministische Reihenfolge für die Schreibphase ist vor Freigabe erforderlich. Die Validierungsphase, atomare Rücknahme und Revisionskontrolle müssen erhalten bleiben; Ergebnisreihenfolge bzw. Client-Vertrag vor Anpassung prüfen.
- [ ] Nächster isolierter Test: Kandidaten für kanonische Batch-Schreibreihenfolge mit denselben zwei synthetischen Konten, gegenläufig sortierten Requests und erwarteter Konfliktrücknahme prüfen. Danach NOWAIT-Guard mit tatsächlichen Auth-/RLS-Regeln in rollback-geschütztem Test integrieren. Insbesondere Kaskadenlöschung gesondert testen: Kandidat lehnt fehlende Auth-Zeile ab, was ein zu prüfendes Risiko bei FK-Kaskade darstellt. Direkte Tabellenrechte und serverseitige Wartungspfade berücksichtigen. Keine Freigabe oder Änderungen am Produktionsprojekt.

## Cloud-Freigabe – parallele Modusumschaltung und Lock-Reihenfolge (23.12.2026)
- [x] Ausschließlich **MVA Migration Test**, separates nicht öffentlich freigegebenes Fixture-Schema mit zwei künstlichen UUIDs und synthetischen Payloads. Vorheriger Katalogabgleich: öffentlicher Gruppen-Runtime-Trigger vorhanden, kein Legacy-Guard im isolierten Projekt. Keine echten Auth-Konten oder öffentlichen Spielstände gelesen/geändert.
- [x] Unveränderte Guard-/Übergangslogik aus temporärem SQL-Test erstmals mit zwei realen Datenbanksitzungen geprüft. Aktivierung und konkurrierender Legacy-Schreiber: A 1209344, B 1209345 (Cron-Job 4); direkter Blockierungsnachweis, B nach Commit mit MVA_CLOUD_WRITE_MODE_BLOCKED abgewiesen, 7/7 Gruppen Revision 1, ursprünglicher Legacy-Snapshot unverändert. Rückweg und konkurrierender Gruppenschreiber: A 1209350, B 1209352 (Job 5); ebenfalls direkter Blockierungsnachweis und Ablehnung, Legacy wiederhergestellt, alle sieben Gruppen erhalten.
- [x] **Release-Blocker nachgewiesen:** Bei umgekehrter Lock-Reihenfolge sperrt Übergang A (1209357) zuerst Konto, direkter Legacy-Writer B (1209358, Job 6) bereits Datenzeile und wartet auf Konto. A erhielt beim absichtlich nicht wartenden FOR UPDATE NOWAIT SQLSTATE 55P03; dadurch mögliche zyklische Wartebeziehung belegt, ohne absichtlich einen Deadlock auszulösen. A zurückgerollt, legitimes Legacy-Schreiben B bestätigt, kein Moduswechsel und 0 Gruppen für diese Fixture.
- [x] [Überarbeiteter Review-Kandidat](review/cloud-release/exclusive-write-guards-nowait.sql) verwendet FOR SHARE NOWAIT und meldet MVA_CLOUD_TRANSITION_BUSY (55P03) statt auf eine gesperrte Kontenzeile zu warten. Nur in privatem Fixture-Schema getestet: B wurde bei gehaltenem Konto-Lock während Aktivierung (Job 7, A 1209368, B 1209385) und Rückweg (Job 8, A 1209390, B 1209391) kontrolliert abgewiesen, bevor A den Übergang ausführte. Erfolgreicher unabhängiger Read-back: Aktivierung 7/7 Gruppen, legitimer alter Snapshot erhalten; Rückweg wiederhergestellter Snapshot, 7/7 Gruppen unverändert. Keine allgemeine Deadlock-Freiheitsgarantie, insbesondere bei gegenläufiger Batch-Reihenfolge.
- [x] Aufräumprüfung: Fixture-Schema entfernt, 0 temporäre Cron-Jobs, ursprüngliche öffentliche Trigger unverändert. Nur technische Cron-Ausführungsprotokolle verbleiben. Kandidat nicht auf tatsächlichen Auth-/Cloud-Tabellen installiert.
- [ ] Pflicht vor Freigabe: tatsächliche Auth-/RLS-Integration und atomare Übergangs-RPCs, End-to-End-Abbildung der neuen Busy-Meldung (kein Erfolg anzeigen, kein blindes Überschreiben), stabile Batch-Lock-Reihenfolge, Kontolöschkaskaden mit neuen Guards, service_role-Abhängigkeiten und verschlüsselter Medien-Rückweg. Keine Produktionsfreigabe.

## Cloud-Freigabe – paralleler Batch-RPC und direkter Lock-Nachweis (23.12.2026)
- [x] Ausschließlich **MVA Migration Test**: künstlicher nicht loginfähiger Benutzer mit temporärer Session und synthetischen Format-Fixtures; tatsächlicher Batch-RPC initialisierte alle 7 Gruppen mit Revision 1. Keine produktiven Daten.
- [x] Zwei tatsächlich parallele SQL-Sitzungen: A (PID 1208587) aktualisierte entries und photos im Batch auf Revision 2 und hielt erst nach der Aktualisierung eine transaktionsgebundene Advisory-Markierung. B (temporärer pg_cron-Worker, Job 3, PID 1208588) versuchte in Reihenfolge devices, entries, settings jeweils erwartete Revision 1. Direkter Nachweis: A beobachtete B als blockierten PID über `pg_locks` und `pg_blocking_pids`. B erhielt nach A-Commit `MVA_REVISION_CONFLICT`; der Worker beendete sich nur nach diesem erwarteten Fehler vor Ablauf und entfernte seinen Job selbst. Cron-Protokoll Status succeeded, 15:47:59.123–15:47:59.223 UTC.
- [x] Unabhängiger Read-back aller 7 Gruppen: entries und photos ausschließlich mit Payload A und Revision 2; devices trotz erster Änderung im abgebrochenen B-Batch unverändert auf Revision 1, settings sowie game, strains, controlledVaping ebenfalls unverändert auf Revision 1. Damit paralleler Batch-Konflikt, atomarer Rollback und direkter Sperrnachweis bestanden.
- [x] Aufräumprüfung nach Commit: 0 künstliche Benutzer, 0 Sitzungen, 0 Gruppen, 0 Legacy-Saves, 0 temporäre Cron-Jobs. Nur technisches Ausführungsprotokoll verbleibt; keine Produktions- oder echten Kontodaten gelesen oder verändert.
- [ ] Noch offene Freigabeprüfungen: Legacy-/Gruppen-Parallelumschaltung, gegensätzliche Batch-Lock-Reihenfolge/Deadlocks (RPC verarbeitet Eingabereihenfolge), Dienstrechte, echter GoTrue-/Browser-Login und verschlüsselter Medien-Rückweg. Keine Produktionsfreigabe.

## Cloud-Freigabe – paralleler Einzel-RPC-Schreibkonflikt (23.12.2026)
- [x] Ausschließlich **MVA Migration Test**, ein künstlicher nicht loginfähiger Benutzer mit temporärer Session und synthetischen Format-Fixtures. Zwei separate SQL-Aufrufe zunächst ohne nachweisbare Überlappung: Revision 1 → 2 erfolgreich, zweiter Schreiber mit erwarteter Revision 1 erhielt `MVA_REVISION_CONFLICT`; unabhängiger Read-back bestätigte Revision 2 und Payload A.
- [x] Alternativer paralleler Einzel-RPC-Test mit kurzzeitigem, auf die Fixture begrenztem pg_cron-Worker (Job 2): Sitzung A schrieb Revision 3 mit erwarteter Revision 2 und hielt eine transaktionsgebundene Advisory-Markierung erst nach dem RPC-Update. Worker B versuchte dieselbe erwartete Revision 2 ausschließlich bei belegter Markierung; er konnte sich vor dem 60-Sekunden-Ablauf nur nach abgefangenem `MVA_REVISION_CONFLICT` selbst entfernen. Separater Worker-PID 1207736, erfolgreicher Joblauf 15:33:56.286–15:34:07.888 UTC (11,6 s); A-PID 1207735. Job nicht mehr vorhanden, unabhängiger Read-back Revision 3 und ausschließlich Payload winner-cron-A. Die direkte `pg_blocking_pids`-Abfrage in A zeigte keinen Treffer; der Überlappungsnachweis beruht daher auf der adversarialen Marker-Bedingung, unterschiedlichen PIDs, der erfolgreichen Worker-Ausführung und dem Read-back, nicht auf einer direkt beobachteten Zeilensperre.
- [x] Aufräumprüfung nach Commit: 0 künstliche Benutzer, 0 Sitzungen, 0 Gruppen, 0 Legacy-Saves, 0 temporäre Cron-Jobs. Nur technische Cron-Ausführungsprotokolle verbleiben. Keine realen Konten oder Produktionsdaten gelesen/verändert.
- [ ] Echter Browser-/GoTrue-Test mit eingeladenem Konto, Parallelkonflikte mit Batch-RPC und Legacy-/Gruppen-Umschaltung, direkte Lock-Beobachtung, gesonderte service_role-Abhängigkeiten sowie verschlüsselter Medien-Rückweg bleiben offen. Keine Produktionsfreigabe. Referenz: https://supabase.com/docs/guides/cron.

## Cloud-Freigabe – tatsächlicher RPC-Schreibpfad und Löschkaskaden (23.12.2026)
- [x] [Rollback-Test](review/cloud-release/rpc-write-cascade-rollback-test.sql) ausschließlich in **MVA Migration Test**: zwei künstliche, nicht loginfähige Auth-Identitäten mit temporären Sitzungszeilen und simulierten SQL-Claims in einer einzigen Transaktion. Tatsächliche RLS- und Runtime-Guard-Funktionen sowie echte Schreib-RPCs benutzt.
- [x] Erfolgreicher Einzel-Insert/Update (Revision 1/2), alter Insert abgelehnt; Batch mit sechs weiteren Gruppen (7/7 insgesamt), Konflikt im zweiten Batch-Element rollt erstes Element zurück; Legacy-Insert/Update, unabhängige zweite Identität und Fremdzugriffsschutz bestanden. Löschung ausschließlich der ersten künstlichen Auth-Zeile entfernt zugehörige Session, Legacy-Save und Gruppen per Kaskade; zweite Identität bleibt erhalten.
- [x] Nach abschließendem ROLLBACK separat geprüft: 0 künstliche Benutzer, 0 Sitzungen, 0 Gruppen, 0 Legacy-Saves verbleiben. Keine Produktionsdaten oder echten Konten verändert. Die Test-Payloads sind synthetische Format-Fixtures, keine echte Verschlüsselungsprüfung.
- [ ] Echter GoTrue-/Browser-Login mit eingeladenem Testkonto, parallel ausgeführte Zeilenkonflikte, gesonderte service_role-Abhängigkeiten und verschlüsselter Medien-Rückweg bleiben offen. Kein Produktionsrelease.

## Cloud-Freigabe – Minimalrechte im isolierten Testprojekt (23.12.2026)
- [x] Ausschließlich **MVA Migration Test**: `REVOKE TRUNCATE, REFERENCES, TRIGGER, MAINTAIN ON TABLE public.mva_saves, public.mva_data FROM anon, authenticated;` zuerst in rollbackfähiger Transaktion geprüft (48 effektive Rechte, RLS aktiv, 2 RPC-Grants unverändert); anschließend Rollback kontrolliert und die Änderung atomar übernommen. Erneute Katalogabfrage: anon keine Tabellenrechte; authenticated bei mva_saves SELECT/INSERT/UPDATE, bei mva_data zusätzlich DELETE. service_role bewusst unverändert bis zur gesonderten Abhängigkeitsprüfung.
- [x] Eigentümer-/Sitzungs-Fixture erneut ausgeführt: 13/13, Schema rückstandsfrei entfernt. Zusätzlich 6/6 Ablehnungsprüfungen der tatsächlichen Einzel-/Batch-RPCs als anon, ohne Auth-Identität und mit künstlicher nicht vorhandener Identität/Sitzung bestanden. Keine echten Nutzerdaten gelesen oder geschrieben. FK-Katalog bestätigt ON DELETE CASCADE für beide Tabellen; tatsächlicher Löschtest noch offen.
- [ ] Weiterhin offen: erfolgreicher authentifizierter RPC-Schreibpfad mit echtem isoliertem Testkonto, technische service_role, parallele Zeilenkonflikte, Konto-Löschtest und verschlüsselter Medien-Rückweg. Keine Produktionsänderung oder Freigabe. Referenz: https://supabase.com/docs/guides/api/securing-your-api.

## Cloud-Freigabe – Minimalrechte-Review (23.12.2026)
- [x] Ausschließlich lesende ACL-Prüfung in **MVA Migration Test** für `public.mva_saves` und `public.mva_data`: direkt vergebene und effektive Rechte von anon, authenticated und service_role verglichen. Alle drei Rollen besitzen neben den vorgesehenen DML-Rechten (bzw. ohne DML bei anon/service_role) noch TRUNCATE, REFERENCES, TRIGGER und zusätzlich MAINTAIN; kein PUBLIC-Tabellengrant festgestellt.
- [x] RPC-Quelltext-Katalog auf Tabellenreferenzen und Wartungsbefehle geprüft: `mva_write_data` und `mva_write_data_batch` sind SECURITY INVOKER, für authenticated ausführbar, für anon nicht; in beiden keine Wartungs-Schlüsselwörter gefunden. Quelltextsuche ist kein vollständiger Abhängigkeitsbeweis.
- [ ] Kandidat zur isolierten Härtung: nicht benötigte Tabellenrechte gezielt entziehen (TRUNCATE, REFERENCES, TRIGGER, MAINTAIN); danach effektive Rechte, RPC-Schreibpfade, Eigentümer-/Sitzungsschutz und Kaskaden erneut testen. Service-Rolle/administrative Abhängigkeiten gesondert klären. Keine Rechte geändert, keine Spielstände gelesen, keine Produktion abgefragt. Zeilenkonflikt- und Medien-Rückwegtests bleiben offen.

## Cloud-Freigabe – Rollen, Sitzungen und Parallelität (23.12.2026)
- [x] Isolierter Katalogabgleich und [RLS-Fixture-Test](review/cloud-release/owner-session-rls-fixture.sql): 13/13 Szenarien mit echten SQL-Rollen, künstlichen Account-/Sessiondaten, Eigentümerschutz, Einladung/Sitzung und abgelehntem Fremd-/Anonzugriff. Fixture nach Rollback entfernt. Keine echten Konten verändert.
- [x] Zwei gleichzeitig aktive PostgreSQL-Sitzungen mit transaktionsgebundener Advisory-Sperre nachgewiesen; Sperre nach Ende wieder verfügbar.
- [ ] Zeilenkonflikt-Paralleltest noch nicht bestätigt: zweimal keine Überschneidung beobachtet, trotz 7/7 synthetischer Gruppen. Beide separates Testschemas entfernt und Abwesenheit verifiziert; keine echten Daten. TRUNCATE/REFERENCES/TRIGGER-Rechte in isoliertem Katalog als Minimalrechte-Prüfpunkt dokumentiert. Echte RPC-/RLS-Integration, Medien-Rückweg und sichere Zeilenkonflikte bleiben Freigabebedingung. Keine Produktionsmigration.

## Cloud-Freigabe – Transaktionsnachweis mit Testdaten (23.12.2026)
- [x] [Temporäres PostgreSQL-Testskript](review/cloud-release/atomic-transition-temp-test.sql) für atomare Umschaltung und Rückweg: 9/9 Szenarien bestanden. Abbruch nach 3/7 Gruppen rollt Daten und Marker vollständig zurück; Revisionskonflikt und Abbruch beim Rückweg lassen alten Zustand bestehen; erfolgreiche Aktivierung/Rückweg, Alt-Schreiber gesperrt, vorhandene Gruppen verhindern erneute Blindaktivierung.
- [ ] Echte parallele Sessions, RPC-Auth/RLS, Verschlüsselung/Medien, Konto-Löschkaskaden und Nachweis auf freigegebenen isolierten Testtabellen. Keine Produktionsmigration. Rollback-Kontrolle: 0 neue öffentliche Funktionen, 0 persistente Testtabellen; alte Trigger unverändert.

## Cloud-Freigabe – PostgreSQL-Guard-Test (23.12.2026)
- [x] Isolierter Katalogabgleich und [SQL-Reviewentwurf](review/cloud-release/exclusive-write-guards.sql) für exklusiven Schreibmodus. [Temporärer PostgreSQL-Test](review/cloud-release/exclusive-write-guards-temp-test.sql) mit künstlichen Konten: 36 Modusfälle + 72 INSERT + 8 UPDATE/DELETE/Eigentümerprüfungen = 116/116 erfolgreich, wiederholt. Nach Rollback 0 neue öffentliche Funktionen und 0 persistente Testtabellen; vorhandene Trigger unverändert.
- [ ] Atomare Erstaktivierung/Rückweg-RPCs, tatsächliche parallele DB-Sitzungen, RLS/Alt-JWT, Kontolöschung und verschlüsselte Medien im isolierten Projekt verifizieren. Entwurf nicht installiert. Keine Produktionsdaten oder Konten geändert.

## Cloud-Freigabe – Sicherheitsmodell (23.12.2026)
- [x] Vorhandene Legacy-/Gruppen-Guards und Rückweg-RPC im Repository erneut gelesen; getrennte Marker können Schreibpfade gleichzeitig öffnen. [Atomarer Freigabeentwurf](docs/cloud-write-mode-proposal-2026-12-23.md): konsistente Paare erlauben ausschließlich einen Schreibpfad, unvollständige/ungültige Kombinationen sperren beide. Modelltest 36 Markerpaare + 6 Übergänge bestanden.
- [ ] SQL-Implementierung, tatsächliche Lock-Reihenfolge, RLS/Alt-JWT, echte parallele Sitzungen und Medien-Rückweg im isolierten Testprojekt prüfen. Keine Migration installiert und keine Konten abgefragt/geändert. Produktionsfreigabe bleibt blockiert.

## Tafelnavigation – Release-Stabilisierung (23.12.2026)
- [x] Drei defekte Navigationsziele in der Preview bereinigt: Tafel 1 → Startübersicht, Tafel 13 → Tafel 14, Tafel 18 → Abschlussanzeige ohne nicht vorhandene Fazitseite. Kein neuer Kursinhalt.
- [x] Statische Prüfung: alle 19 HTML-Seiten und 71 lokalen Referenzen, korrekte Vor-/Zurückfolge aller 18 Tafeln. Browser-/Deploymentkontrolle noch offen. Keine Änderung der Produktion, Registrierung oder Datenbank.
- [ ] Separates Fazit nach Betreiber-Vorlage optional später ergänzen.

## Release-Dateiabgleich (23.12.2026)
- [x] [Aktualisiertes statisches Inventar](docs/release-file-inventory-2026-12-23.md) auf fixierten Preview-/Produktions-Commits erstellt: 34 direkte Dateien vorhanden, 26/26 JS-Syntaxprüfungen bestanden; 51 indirekte Pfade vorhanden, einschließlich aller 21 Howto-Screenshots, 18 Originaltafeln und PDF. Direkter Abgleich beider Repos anhand Blob-SHA, drei defekte Tafelnavigationslinks gefunden. Drei CI-Workflows am geprüften Preview-Commit erfolgreich.
- [ ] Vollständiger rekursiver Dateibaum-Diff, visuelle/inhaltliche Assetprüfung und finaler Integrationscommit offen; kein vollständiges Transfer-Manifest. Tafelnavigation statisch bereinigt (siehe oben); separates Fazit optional. Cloud-Rückweg, atomare Schreibfreigabe und Community-/Forum-Grenzen bleiben Pflichtprüfungen. Keine Änderung an Produktion, Registrierung oder Datenbank.

## Leitbild in der App (23.12.2026)
- [x] 24.12.2026: Neues schwarz-weißes Weltkugel-Info-Symbol in der Preview-Kopfzeile direkt links neben dem Leitbild; Hintergrund übernimmt das aktive Design (Midnight kontrastangepasst), Info-Link im separaten Tab, Titel und Screenreader-Label DE/EN/FR. Lokaler Chromium-Test: 10 Designs, 3 Sprachen und 9 Bildschirmbreiten, Info-Link und Leitbild-Navigation bestanden. Sehr schmale Geräte (bis 350 px) zeigen statt Logo-Tagline nur das Logo, um die Bedienelemente sichtbar zu halten. Nur Preview.
- [x] Eigene interne Leitbildseite in der normalen Preview mit vollständigem Info-Leitbild (DE/EN/FR), sieben Grundsätzen, unveränderter App-Navigation und designabhängigen Farben. Link unmittelbar links neben dem Sprachschalter.
- [ ] Visuelle Prüfung in der veröffentlichten Preview auf Smartphone, Tablet und Desktop; danach ggf. Übernahme in die Produktion.
 
## Gemeinsamer Test – Postfach und Tagebuch (22.12.2026)
- [x] [Isolierte Test-App](https://adventurevapor.github.io/vaping-adventure-preview/community-preview.html) für eingeladene Community-Testkonten. Eine Sitzung für verschlüsseltes Test-Tagebuch, Nachrichten, Kontakte und Einstellungen. Eigene lokale Tagebuch- und Wiederherstellungsspeicher. Normale Preview und Produktion haben keinen Zugriff auf die Testpostfächer.
- [x] Der bestehende Community-Nickname wird unter Einstellungen verwaltet. Bild, Sichtbarkeit und Löschen über die vorhandene Avatar-Funktion. Die bisherige Postfach-Testseite bleibt bestehen. Simulation mit `node tests/combined-preview.test.js`.
- [x] 23.12.2026 – Gemeinsamer Browsertest: erste Anmeldung mit rechtlicher Abfrage und Wiederherstellungscode, bestehendes Postfach ohne zweite Anmeldung, Nickname und Bild in Einstellungen bestätigt. Kontaktanfrage und Nachricht zwischen den beiden Community-Testkonten erfolgreich.
- [x] 23.12.2026 – Nach erneuter Anmeldung und Laden des Cloud-Spielstands waren der Kontakt und die versendete Nachricht weiterhin vorhanden.
- [x] 23.12.2026 – Profilbild in der Kontaktliste des zweiten Testkontos geprüft: Bei „Meine bestätigten Kontakte“ sichtbar, nach Wechsel auf „Nur ich“ und Aktualisierung erscheint nur der Anfangsbuchstabe.
- [x] 23.12.2026 – A blockiert B. Der Nachrichtenversand von B an A wird laut Praxistest verhindert.
- [x] 23.12.2026 – Auch A kann bei aktiver Sperre nicht über eine ältere Nachricht an B antworten. Versand in beiden Richtungen verhindert.
- [x] 23.12.2026 – Entsperren stellt den Kontakt nicht automatisch wieder her. Die erneute Anfrage wurde während der 24-stündigen Wartefrist ab Blockierung verhindert.
- [x] Offizielle Nachrichten gekennzeichnet und lesbar, beide Antwortvarianten sichtbar. Testantwort unter „Gesendet“ bestätigt und in der Datenquelle des Betreiberpostfachs nachgewiesen.
- [x] 23.12.2026 – Offline-Abmeldung nach vier fehlgeschlagenen Cloud-Speicherversuchen abgebrochen („Failed to fetch“). Nach Wiederverbindung gelang die erneute Abmeldung ohne Fehlermeldung.
- [ ] Ab 24.12.2026, 08:23 Uhr (Berlin) Kontakt erneut anfragen, bestätigen und Nachricht testen. Nur synthetische Daten verwenden.
- [x] 23.12.2026 – Normale Preview vorbereitet: Kontonickname im Postfach schreibgeschützt, Profilbild-Editor an Einstellungen angebunden, Zugriff standardmäßig aus. Simulierte Tests für Kontowechsel, fehlende Bildfreigabe und Trennung der Test-App bestanden. [Schnittstellen und Freigabeplan](docs/community-preview-rollout.md).
- [x] 23.12.2026 – [Serverentwurf](review/community-preview/candidate.sql) mit zwei synthetischen Konten im isolierten Projekt getestet und zurückgerollt. Einladung, ausdrückliche Nickname-Bestätigung, Kontakt und Nachricht, Widerruf sowie Sitzungsablauf geprüft. Vier lokale JS-Testgruppen erfolgreich. Keine Konten freigeschaltet.
- [x] 23.12.2026 – Schnittstellen im isolierten MVA Migration Test installiert. Nur Account QA Alpha/Beta eingeladen, keine automatische Aktivierung. SQL-Test mit Rollback erneut bestanden. Sieben Tabellen mit RLS, kein direktes Lesen für anon/authenticated. [Einladungstest](https://adventurevapor.github.io/vaping-adventure-preview/invite-test/) mit eigenem Login ohne Tagebuch. Simulierter Anmeldeablauf und vier Regressionstestgruppen bestanden.
- [x] 23.12.2026 – Account QA Alpha: Ohne Bestätigung erschien die Aktivierungsaufforderung nach erneuter Anmeldung wieder. Nach ausdrücklicher Aktivierung öffnete sich das Postfach sofort und auch nach Ab- und Wiederanmeldung ohne erneute Aufforderung.
- [x] 23.12.2026 – Account QA Beta aktiviert. Alpha fand Beta in der Suche. Nach Annahme der Kontaktanfrage sahen beide Konten einander als bestätigte Kontakte.
- [x] 23.12.2026 – Einladungstest: Nachricht von Alpha an Beta zugestellt, bei Beta als ungelesen angezeigt und erfolgreich geöffnet und gelesen.
- [x] 23.12.2026 – Einladungstest: Betas Antwort wurde Alpha zugestellt und im Posteingang als ungelesen angezeigt.
- [x] 23.12.2026 – Bildfehler mit eingebettetem JPEG-Farbprofil reproduziert. Optionale Metadaten aus der 128×128-Vorschau vor dem Upload entfernt, Bildpunkte unverändert. Speichern mit Kontaktsichtbarkeit, Lesen und Entfernen mit synthetischem Konto im Rollback-Test bestanden.
- [x] 23.12.2026 – Einladungstest nach JPEG-Korrektur: Alpha konnte das Profilbild speichern. Bei „Meine bestätigten Kontakte“ sah Beta das Bild in der Kontaktliste.
- [x] 23.12.2026 – Einladungstest: Nach Alphas Wechsel auf „Nur ich“ sah Beta in der aktualisierten Kontaktliste nur noch den Anfangsbuchstaben A.
- [x] 23.12.2026 – Alpha: Profilbild entfernt, nach erneuter Anmeldung weiterhin ohne Bild. Datenbankprüfung bestätigt ein Profil und keinen zugehörigen Bilddatensatz.
- [x] 23.12.2026 – [Freigabeprüfung zur Datentrennung](docs/community-preview-rollout.md): eigener Zugriff, Trennung von Konten, unveränderte Testbestände und Postfachantworten im isolierten SQL-Test geprüft. Community-Anfragen auf benötigte Felder begrenzt. Sechs JS-Testgruppen bestanden.
- [ ] Neue Aktivierung und verschlüsseltes Testtagebuch mit Bild und PDF in einem gemeinsamen Browserdurchlauf prüfen. Normale Konten erst nach getrennter Datenbankfreigabe anbinden. Keine automatische Übertragung von Testnachrichten oder Verknüpfung über E-Mail/Nickname.

## Kontrolliert Vapen – Schritt 12: Erfolge sichern (22.12.2026)
- [x] Abschlussarbeitsblatt nach Betreiber-Vorlage (DE/EN/FR): Zufriedenheit 1–10, unabhängige Entscheidungsskala pro aktivierter Kategorie in voreingestellter Reihenfolge (1 eher Abstinenz, 10 eher selbstkontrollierter Konsum), fünf große Felder zur Stabilisierung, fünf Hilfsmittel und Notizen. Freiwillige Eingaben, zurücksetzbare Skalen, privater Spielstand unter `controlledVaping.step12Achievements`; deaktivierte Kategorien behalten gespeicherte Bewertungen. Bestehende Speicherschnittstelle unverändert.
- [x] JavaScript-Syntax und lokale Modell-/Integrationsprüfungen bestanden. Browser-Test für CI ergänzt; lokal fehlt ausführbarer Chromium. Live-Deployment und praktischer Speichertest noch offen. Keine Datenbank- oder Produktionsänderung.
- [x] 22.12.2026: Gehostete Preview im Chrome-Browser geöffnet; Schritt 12 ist live sichtbar (vier getrennte Skalen bei drei aktiven Kategorien, elf Textfelder und Speicherbutton). Unabhängige Auswahl 8/3/5/6 und separates Zurücksetzen aller vier Skalen erfolgreich. Vorhandener lokaler Spielstand erkannt, deshalb bewusst kein Speichern und keine Änderung am Tagebuch. Gehosteter Speicher-/Reload-Test mit separatem Testkonto bleibt offen; Produktion unverändert.


## Weihnachtsrelease Alpha 1.4.1 – kompakte Freigabeübersicht (22.12.2026)

Ziel 24.12.2026, Reserve 25.–26.12.; ab 23.12. nur Stabilisierung und QA. Diese Übersicht bündelt die aktuellen Nachweise und noch offenen Prüfungen; sie ersetzt nicht die detaillierten Protokolle unten. Kein Release allein aufgrund des Datums.

### Tagesabschluss / kumulierte Ergebnisse (22.12.2026)
- [x] Google-SEO für die öffentliche Produktions-Infoseite: Indexierung bestätigt; Titel, Beschreibung und Texte optimiert und live DE/EN/FR geprüft. Bing-Webmaster-Import und Indexierungsantrag erfolgreich; Bing-Indexierung, Google-Sitemap-Verarbeitung und Rankingdaten noch offen. Nächste Leistungsprüfung ab 23.12. (siehe [Produktions-Roadmap](https://github.com/AdventureVapor/vaping-adventure/blob/main/ROADMAP.md)).
- [x] Preview: Registrierungsdialog als Gast live geprüft; kein Registrierungsformular und keine Kontoerstellung. Registrierung bleibt serverseitig gesperrt; keine erneute serverseitige Sign-up-Prüfung.
- [x] Vorläufige Release-Dateiliste: 30 direkt eingebundene Dateien erfasst, 24/24 JS-Syntaxprüfungen erfolgreich; 21 Education-Screenshot-Pfade identifiziert. Vollständiger Dateibaum-/Asset-Abgleich und finaler Integrationscommit offen.
- [x] App-Counter v1.0.2: Fail-closed-Schutz gegen Aufrufe des Preview-Testendpunkts außerhalb der Preview; acht simulierte Adressfälle und Browser-CI erfolgreich. Eigener Produktions-App-Counter nicht aktiviert; Live-Veröffentlichung dieser Änderung noch zu prüfen.
- [x] Cloud-Medien-Sitzungsschutz: 10/10 synthetische Tests zu Kontowechsel, verspäteten Antworten, Refresh und Cache bestanden; 16 Kombinationen aus Umgebung/Freigabemarkern dokumentiert. [Cloud-Übernahme-/Rückwegplan](docs/cloud-production-rollout-1.4.1.md) erstellt. Split-Marker-Risiko als Release-Blocker festgehalten; keine Kontomarker abgefragt oder geändert.
- [x] Am exakten Code-Commit `e5b058b6426c89fe5e6737b9d788fdea51717c84`: [Cloud release session guard](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51162259751), [App overview counter](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51162259926) und [Private experience reports](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51162259818) erfolgreich. Kein Nachweis der vollständigen Release-Regression oder des gehosteten Medien-Rückwegs.
- [ ] **Nächster technischer Schritt:** Serverseitige atomare Schreibfreigabe gegen paralleles Legacy-/Gruppenschreiben im isolierten Testprojekt konzipieren und prüfen; anschließend vollständigen Rückweg mit künstlichen Medien testen.
- [x] PC-Test 22.12. – Schritt 12 (8) nach Neuladen und erneuter Cloud-Anmeldung bestätigt. Profilbild auf der Community-Testseite gespeichert und zentriert.
- [x] Reparierte JSON-Kopie lokal im Inkognito-Fenster geprüft: 13 Einträge, 23 Geräte, 6 Sorten, 1 Foto. Galerie, Gerätebilder, PDFs und Schritt 12 (8) bestätigt.
- [x] Leere Gerätenamen beim JSON-Import und im portablen Export ergänzen. Originaldatei lokal mit Importprüfung, Medienaufbereitung und Export getestet. Regressionstest: `node tests/backup-device-names.test.js`.
- [x] 22.12.2026 – Originalexport nach dem Update im lokalen Inkognito-Fenster ohne Fehlermeldung importiert (Betreiber bestätigt). Bestände und Medien wurden zuvor an der reparierten Kopie geprüft.
- [x] 22.12.2026 – Kontodaten in der Preview: Nickname nach Neuladen bestätigt. Straße, PLZ, Wohnort und Website nach Ab- und Wiederanmeldung weiterhin vorhanden. Telefon blieb leer, Newsletter unverändert.
- [x] Preview: Formularfelder ausgerichtet, „Optionale Angaben“ lokalisiert, Geburtsdatum in der deutschen Übersicht als TT.MM.JJJJ.
- [x] Bestandskonten: Fehlende oder veraltete Bestätigungen vor dem Laden der Cloud einzeln abfragen. AGB, Datenschutz und Datensicherheit getrennt, ohne Vorauswahl. Versionsstand und Zeitpunkt in bearbeitbaren Kontometadaten (kein revisionssicheres Protokoll). Registrierungsstatus unverändert. Logiktest: `node tests/account-confirmations.test.js`.
- [x] 22.12.2026 – Testkonto 2: Abfrage angezeigt und bestätigt. Erneute Anmeldung und Laden des Cloud-Spielstands ohne erneute Abfrage erfolgreich. Kontodaten zeigen für AGB, Datenschutz und Datensicherheit jeweils „Ja“, Datum und Dokumentversion.
- [ ] Abbruch im Browser mit einem Bestandskonto ohne aktuelle Bestätigungen testen. Bei Dokumentänderungen Versionen in accountDocuments aktualisieren.
- [ ] Profilbild in den App-Einstellungen integrieren. Abschließende Release-Abnahme offen.
- Produktionsversion bleibt Alpha 1.3. Ziel Alpha 1.4.1 am 24.12.2026, Reserve 25.–26.12.; kein automatischer Release und keine Registrierungsfreigabe. Der heutige Preview-Code wurde nicht in Produktion übernommen; nur die separat freigegebenen SEO-Änderungen sind live.

### Bereits praktisch bestätigt (bisheriger Preview-Stand)
- [x] Cloud-Rundlauf, Netzunterbrechung/Wiederanlauf, iPhone-PC-Synchronisierung und Schutz vor veraltetem Überschreiben (Testkonto 2).
- [x] Privater Testbericht: speichern, erneute Anmeldung, Kontentrennung, Veröffentlichungswarnung, Abbruch und Löschen.
- [x] Profilbild in Community-Staging: Hochladen, zentrierte Darstellung, Sichtbarkeit nur ich/Community und Entfernen.
- [x] Isolierte Kryptografie-/Rollback- und Konfliktprüfung; kein vollständiger gehosteter Rückweg.
- [x] Preview-README: Registrierungssperre, getrennte lokale/Cloud-Spielstände bei Reload und Backup-Hinweise verständlich dokumentiert (Commit `5225ef8`); keine Änderung an App-Sitzung, Schlüsseln oder Daten.

### Noch offen – zuerst technisch / ohne Betreiberaktion
- [x] 22.12.2026: Vorläufige [Release-Dateiliste / Prüfbasis](docs/release-candidate-1.4.1.md) mit festen Preview-/Produktions-Commits erstellt: 30 direkt eingebundene App-Dateien anhand Blob-SHA erfasst, 24/24 JS-Syntaxprüfungen erfolgreich (nur Parsing, keine Ausführung), 21 indirekte Education-Screenshot-Pfade ermittelt. Cross-Repo-Compare 404; vollständiger Tree-/Asset-Abgleich offen. Blocker: Preview-App-Counter zeigt auf Testprojekt; Cloud-Runtime an Preview-Pfad/Kontometadaten gebunden; Community-Live-Schalter aus, separate Forum-Aufrufe dennoch prüfen. Keine Produktionsübernahme oder Datenbankänderung.
- [ ] Release-Kandidat und konkrete freizugebende Dateiliste bestimmen; vollständige Regression am exakt selben Commit einschließlich Auth, Speicher, Medien, Backup, Browser und Cache dokumentieren. Frühere grüne CI-Läufe sind kein Nachweis für den finalen Kandidaten.
- [ ] Gehosteter End-to-End-Rückweg im isolierten Testprojekt (einschließlich Medienübertragung, unabhängiger Read-back und Konflikt-/Rollback-Ablauf); keine Produktionsdaten verwenden.
- [ ] Gezielte Berechtigungsprüfungen, Registrierungs-/Einwilligungsweg und Rechts-/Datenschutz-Freigabe vorbereiten. Bestehende Konten nicht verändern.
- [ ] Optionalen Funktionsumfang abgrenzen: Community/Forum und öffentliche Erfahrungsberichte bleiben deaktiviert oder ausschließlich isoliert, solange zugehörige Freigabesperren nicht erfüllt sind. Keine Staging-Dateien oder -Konfigurationen in Produktion übernehmen.

### Spätere Praxisabnahme mit Betreiber (gebündelt)
- [ ] Testkonto: JSON-Backup sicher exportieren und isoliert wiederherstellen, private Berichte auf zweitem Gerät sowie Fehlerzustände und Kontentrennung prüfen.
- [ ] Community-Staging: Profilbild nur für bestätigte Kontakte, Blockade und Forum-Anzeige; öffentliche Berichte nur mit künstlichem Inhalt und Moderations-/Rücknahmeprüfung.
- [ ] iPhone/Desktop: Meine Kurse, Fortschritt, Prüfungsdatum, Zertifikat/Druck, Kontrolliert Vapen Schritt 9, Sprach-/Designwechsel und Übersicht prüfen; nur Testdaten verwenden.
- [x] 22.12.2026: Live-Hinweis zur Registrierungssperre in Preview als Gast aufgerufen (Cloud-Konto verbinden → Registrieren): Weihnachtsrelease-Hinweis statt Eingabeformular, keine Kontoerstellung; bestehende Anmeldung bleibt als Option sichtbar. Keine echte Anmeldung oder serverseitige Neuregistrierung versucht.

### Produktionsfreigabe – gesperrt bis ausdrücklicher Entscheidung
- [ ] Offene Pflichtprüfungen erfolgreich, ausgeschlossene Funktionen nachweislich deaktiviert, Sicherungs- und Rückwegplan bestätigt, genau ausgewählter Release-Umfang durch Betreiber genehmigt.
- [ ] Erst dann gezielte Übernahme mit produktionsspezifischer Konfiguration und nachgelagertem Smoke-Test. Bei Konflikten oder unbestätigter Speicherung stoppen; keine Daten ungeprüft überschreiben.
- [ ] Registrierung erst separat nach Freigabe wieder öffnen und prüfen. SEO/Indexierung ausschließlich gemäß [SEO-Releaseplan](docs/seo-release-1.4.1.md) für freigegebene öffentliche Info-Inhalte.

## Weihnachtsrelease – Speicher-QA (22.12.2026)
- [x] 22.12.2026: [Cloud-Übernahme/Rückweg-Plan](docs/cloud-production-rollout-1.4.1.md) erstellt. 16 synthetische Client-Gate-Kombinationen geprüft; Quelltextbefund: Preview-Marker true bei Legacy-Sperre false lässt beide Schreibwege gemäß den getrennten Schutztriggern offen, tatsächliche Kontomarker nicht abgefragt. Serverseitig atomare Freigabe und isolierter Rückweg bleiben Pflicht. Medienzugriff in Preview an konkrete Cloud-Sitzung und Schlüssel gebunden; Kontowechsel/Abmeldung, verspätete Refresh-Antworten und Resolver-Cache abgesichert. 10/10 synthetische Medienprüfungen, Syntax und GitHub-Read-back erfolgreich; am Code-Commit `e5b058b` drei CI-Workflows erfolgreich: [Cloud release session guard](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51162259751), [App overview counter](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51162259926) und [Private experience reports](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51162259818); echter Live-Medien-Rückweg weiterhin offen. [Fix](https://github.com/AdventureVapor/vaping-adventure-preview/commit/12f5f1b79fd85e374d4c979fcfda4db8a400839d). Keine Produktions-, Datenbank- oder Kontoänderung.
- [x] Aktuellen Preview-Stand `781bcfb` und Produktions-Kryptocode (app.js blob `5f107c0`) lesend geprüft. Zwei vorhandene Node-Tests erneut mit ausschließlich künstlichen Daten ausgeführt: sechs Rückweg-Szenarien erfolgreich; v1/v2-Daten, Passwort-Wrapping, AES-GCM-Medien, verschlüsselter Legacy-Snapshot und Manipulationserkennung einschließlich Entschlüsselung durch aktuelle Hauptversion erfolgreich.
- [x] Vorherige CI-Nachweise vom 21.12. verifiziert: [Cloud-Mock-/SQL-Regression](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50714981214) und [isolierte Auth-/Cloud-/Community-Regression](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50714981205) erfolgreich (damaliger PR-Stand, nicht neuester Commit).
- [x] Praxisabnahme mit bestehendem Preview-Testkonto 2 am 22.12. (Betreiberbestätigung): Ausgang 13 Cloud-Einträge; technischer Testeintrag gespeichert; nach Neuladen wechselte die Anwendung in den getrennten lokalen Spielstand (10 Einträge). Nach erneuter Anmeldung und bewusstem Laden des Cloud-Spielstands waren alle 14 Einträge einschließlich des Testeintrags vorhanden. Kein gemeldeter Datenverlust.
- [x] Verbindungsunterbrechung beim Ändern des Testeintrags, Wiederanlauf nach Netzrückkehr und erneutes Laden der Cloud nach Anmeldung erfolgreich bestätigt; geänderte Notiz vorhanden. Nur den technischen Testeintrag gelöscht, nach erneutem Login wieder 13 Cloud-Einträge bestätigt.
- [x] Neuladeverhalten anhand des aktuellen App-Quelltexts nachvollzogen: App initialisiert mit `storageMode=local`, `cloudSession=null` und `cloudKey=null`; Cloud-Sitzung und Entschlüsselungsschlüssel bleiben im Arbeitsspeicher. Ein vollständiger Seitenreload erfordert daher erneuten Login; lokaler IndexedDB-Spielstand wird separat geladen. Das ist kein Nachweis eines Cloud-Datenverlusts. Keine Änderung der Auth-/Schlüsselspeicherung vorgenommen.
- [x] Mobile/Gerätewechsel-Abnahme mit Preview-Testkonto 2 (Betreiberbestätigung): iPhone lud 13 Cloud-Einträge; SYNC-TEST am iPhone gespeichert (14). PC mit veraltetem Bestand (13) meldete beim Abmelden einen Versionskonflikt und verweigerte das Überschreiben. Nach Neuladen und erneutem Cloud-Login waren auf dem PC alle 14 Einträge vorhanden. SYNC-TEST am PC gelöscht; iPhone nach erneutem Login und PC wieder bei 13 Einträgen. Echter Konflikt-/Synchronisationstest auf zwei Geräten bestanden, kein gemeldeter Datenverlust.
- [x] Isolierter Rückweg am 22.12.: dieselben beiden Crypto-Tests erneut erfolgreich (sechs Rückweg-Szenarien; v1/v2, verschlüsseltes Foto, Entschlüsselung durch aktuellen Produktionscode). Aus realen Preview-Kryptofunktionen erzeugte v2-Testdaten mit sieben verschlüsselten Datengruppen und Medien-Snapshot in einer vollständig zurückgerollten Transaktion im Projekt MVA Migration Test geprüft: Legacy-Schreibsperre, veraltete Gruppenrevision, veralteter Legacy-Stand, unveränderter Bestand nach Ablehnung, atomare Rücksicherung und exakter Read-back, Erhalt aller sieben Gruppen und Revisionen, Sperre veralteter Preview-Sitzung, anonymem Zugriff entzogene RPC, erneutes Legacy-Schreiben und atomar entfernte Freigabemarker bestanden. Nach ROLLBACK unabhängig verifiziert: weiterhin fünf bestehende Konten, null Testkonten/-sitzungen und null Tagebuchzeilen; temporäre RPC und Legacy-Guard entfernt. Keine Produktionszugriffe, keine bleibenden Staging-Änderungen. SQL und Kryptocode geprüft, kein vollständiger gehosteter Browser-Rückweg.
- [ ] Verständlichen Hinweis auf erneute Anmeldung nach vollständigem Reload erwägen; persistente Sitzung erst separat sicher konzipieren und testen. JSON-Backups wurden angewiesen, aber nicht separat bestätigt. Erneuter vollständiger Browser-CI auf dem aktuellen Stand lokal nicht ausführbar (Chromium-Binärdatei fehlt); gehosteter End-to-End-Rückweg einschließlich tatsächlicher Medienübertragung und Freigabe-/Rollback-Ablauf bleibt offen. Registrierung bleibt bis ausdrücklicher Freigabe gesperrt.

## Community – freiwillige Profilbilder (21.12.2026)
- [ ] **Verbindliche Betreiberanforderung (22.12.2026, Ziel Weihnachtsrelease Alpha 1.4.1):** Freiwilliges Profilbild zentral unter Einstellungen → Kontodaten hochladen, ersetzen und entfernen; dort auch die bestehenden Sichtbarkeitsoptionen (nur ich / bestätigte Kontakte / angemeldete Community-Mitglieder) verwalten. Nachrichten, Kontaktlisten und Forum übernehmen das kontogebundene Profilbild unter Beachtung der serverseitigen Freigaben und Blockierungen; bei fehlendem oder nicht freigegebenem Bild die Standardinitiale anzeigen. Kein separater Upload im Nachrichtenbereich der fertigen App. Bestehende isolierte Testoberfläche bleibt bis zur sicheren Integration bestehen. Upload, Änderung, Löschung, Privatsphäre, Kontowechsel und Anzeige vor Live-Freigabe prüfen; keine Produktions- oder Datenbankänderung durch diesen Roadmap-Eintrag.
- [x] 22.12.2026: Darstellung im Nachrichten-Absender/Empfänger und in Kontaktlisten korrigiert: Inline-Flex-Avatar horizontal und vertikal zentriert, Bildgröße unverändert. Screenshot-Befund; CSS-Quelltext geprüft, visuelle Nachabnahme vom Betreiber bestätigt. Nur Staging-Testoberfläche, keine Produktions- oder Datenbankänderungen.
- [x] Isoliertes MVA Migration Test-Projekt: eigener privater Bildspeicher (JPEG-Vorschaubild, Größenlimit, Zugriff nur über sitzungs- und einladungsgeprüfte RPC). RLS aktiv; direkte Tabellenzugriffe und anonyme RPC-Aufrufe gesperrt.
- [x] Geschützter Community-Testbereich: Bild hochladen, entfernen, Sichtbarkeit nur ich/bestätigte Kontakte/Community, Standardinitiale, Anzeige in Kontaktlisten und Nachrichten. DE/EN/FR. Quelltextsyntax geprüft.
- [x] 22.12.2026: Live-Praxisabnahme mit eingeladenen Community-Konten Test-A und Test-B (Betreiberbestätigung): Bild hochgeladen, Darstellung nach Zentrierungsfix bestätigt, Sichtbarkeit „Nur ich“ in Test-B korrekt durch Initiale ersetzt, Sichtbarkeit „Angemeldete Community-Mitglieder“ nach Sitzungswechsel korrekt sichtbar, Bild in Test-A entfernt und in Test-B wieder Initiale angezeigt.
- [ ] Sichtbarkeit ausschließlich bestätigter Kontakte und Blockade-Verhalten separat live prüfen; Forum-Anzeige integrieren und testen. Keine Freigabe auf geteilter Produktionsdatenbank vor erfolgreicher Abnahme.

## Weihnachtsrelease – vorübergehende Registrierungssperre (21.12.2026)
- [x] Supabase Auth: `Allow new users to sign up` deaktiviert, gespeichert und nach erneutem Laden im Dashboard bestätigt. E-Mail-Anmeldung und E-Mail-Bestätigung unverändert; anonyme Anmeldung bereits deaktiviert. Produktion und Preview verwenden dasselbe Auth-Projekt; bestehende Konten und Daten wurden nicht geändert. Isoliertes MVA Migration Test-Projekt unverändert.
- [x] Temporärer Registrierungshinweis im App-Frontend DE/EN/FR; serverseitige Sperre ist maßgeblich. Quelltext-/Handler-Test erfolgreich; deutscher Live-Hinweis im Gastmodus am 22.12. geprüft: Registrieren öffnet ausschließlich Informationsdialog ohne Formular/Eingabefeld. Anmeldung für bestehende Konten wird weiterhin angeboten; keine Kontoerstellung ausgelöst. EN/FR-Dialoge nur im Quelltext geprüft.
- [ ] Erst nach expliziter Releasefreigabe Supabase-Registrierung wieder aktivieren, Hinweis-Script aus index.html entfernen, neue Registrierung und bestehende Anmeldung prüfen. Keine automatische Zeitfreigabe.

## Weihnachtsrelease Alpha 1.4.1 – SEO-Grundausstattung (21.12.2026)
- Ziel: 24.12.2026, Reservetage 25.–26.12.; ab 23.12. keine neuen Features, nur QA und Fehlerkorrektur. Cloud-Sicherheit, Rückweg und ausdrückliche Produktionsfreigabe bleiben Pflicht.
- [x] Bestandsaufnahme und technische SEO-Grundausstattung in Preview vorbereitet: Meta-Robots auf statischen HTML-Seiten, Info-Titel und Beschreibungen DE/EN/FR, Canonical, Social-Metadaten und WebSite-JSON-LD. Quelltext geprüft; Live-QA und Indexierung offen.
- [ ] Produktionsbezogene Sitemap, URL-/Canonical-Anpassung, Live-Test und Webmaster-Verifizierung nach Freigabe; nur freigegebene öffentliche Info-Seite indexieren. Hostwurzel-robots.txt gesondert prüfen. Kein noindex als Ersatz für Zugriffsschutz.
- [ ] Weiterführende mehrsprachige URLs/hreflang, Messung und redaktionelle SEO bleiben in 1.7. [Technischer Releaseplan](docs/seo-release-1.4.1.md).

## Persönliche Erfahrungsberichte (21.12.2026)
- [x] Freigegebenes Konzept: persönlichen, ausdrücklich subjektiven Bericht nach Vaping-Kategorie schreiben, lesen und nach Hilfreichkeit bewerten, Freigabe und Meldemöglichkeit. Ziel: vor Weihnachtsrelease.
- [x] Isolierte Staging-Migration `20261221105202_mva_experience_reports_staging` im Projekt MVA Migration Test. 38 SQL-Prüfungen (Entwurf, Einreichen, Moderation, Freigabe, Bewertungen, Meldungen, Fremdzugriff, Sitzungsprüfung, Rollback) erfolgreich; vier Tabellen danach nachweislich leer. Sicherheitsadvisor-Hinweise „RLS ohne Policies“ sind beabsichtigt (keine direkten Clientzugriffe).
- [x] Geschützte Testoberfläche DE/EN/FR mit bestehender Testkonto-/Betreiberanmeldung, Kategorienfilter, Suche, Entwürfen, Veröffentlichung nach Moderation, Bewertung und Meldung; lokale JS-Syntaxprüfungen erfolgreich. Keine Produktionsdatenbank- oder App-Cloud-Änderung. [Konzept, technische Architektur und Prüfplan](docs/experience-reports-staging.md).
- [x] [Browser-CI mit simulierten API-Aufrufen](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50785466855) erfolgreich: Schreiben, Einreichen, Moderation/Freigabe, sichere Textausgabe, Bewertung, Meldung, Ausblenden, Sprachwechsel, 390-px-Layout und Logout. [GitHub-Pages-Veröffentlichung](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50785464747) erfolgreich; [gehostete Testanmeldeseite](https://adventurevapor.github.io/vaping-adventure-preview/reports-staging/) in Chrome visuell geprüft (Commit `cc7d732`).
- [ ] Echte gehostete Praxisabnahme mit eingeladenen Testkonten; offene Datenschutz-/Moderationsregeln, ggf. öffentliches Leserecht und endgültige App-Integration vor Freigabe klären. Keine Produktivmigration oder Aktivierung ohne separate Freigabe.

- [x] Ergänzende Betreiberanforderung (21.12.2026): **private Erfahrungsberichte und Veröffentlichungen strikt trennen**. Neue private Berichte standardmäßig nur für den Verfasser, lokal im privaten Spielstand bzw. in der bestehenden clientseitig verschlüsselten Cloud-Speicherung, nicht in der Community-Datenbank. Veröffentlichung ausschließlich nach Vorschau, bewusster Bestätigung und Warnung vor privaten, identifizierenden oder sensiblen Daten; nur ausdrücklich ausgewählte Veröffentlichungskopie an die Moderation übergeben. Privates Original bleibt privat und unverändert. Veröffentlichung nach Freigabe zurückziehbar; Hinweis, dass bereits gelesene oder kopierte öffentliche Inhalte nicht rückholbar sind.
- [x] Preview-App: private Erfahrungsberichte (Titel, Datum, Kategorie, Text, Suche, Bearbeiten/Löschen) im bestehenden persönlichen Spielstand (`settings.privateExperienceReports`), inklusive bestätigter Speicherung und getrenntem Veröffentlichungsentwurf mit Datenschutzwarnung und nicht vorangekreuzter Bestätigung. Kein neues Backend, keine Übermittlung an Moderation aus der echten App. Lokale Daten sind nicht verschlüsselt, JSON-Backups enthalten private Texte.
- [x] [Private-Berichte-Browser-CI](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50788609671) erfolgreich: CRUD, Reload, Backupvalidierung, AES-GCM-Snapshot, Gruppen-Roundtrip, simulierter Kontowechsel, Textschutz, Bestätigungsreset und mobile Ansicht. [Preview-Deploy](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50788606929) erfolgreich. Private Textinhalte von automatischer Alt-Übersetzung ausgenommen.
- [x] 22.12.2026 – Praxisabnahme der privaten Erfahrungsberichte in Preview (Betreiberbestätigung): künstlicher RELEASE-TEST-Bericht mit Testkonto 2 erstellt und privat gespeichert; nach Ab-/Neuanmeldung weiterhin vorhanden. Veröffentlichungsvorbereitung zeigte Datenschutzwarnung und nicht vorangekreuzte Bestätigung; abgebrochen, keine Veröffentlichung. Kontowechsel zu Testkonto 1: Bericht nicht sichtbar. Nach Rückkehr ausschließlich Testbericht gelöscht; nach erneuter Anmeldung weiterhin gelöscht. Fünf Prüfungen bestanden, keine echten privaten Inhalte verwendet.
- [ ] Weitere Praxisabnahme auf zweitem Gerät, Export/Backup, Fehlerzustände und direkte Fremdzugriffs-/Berechtigungsprüfung; öffentliche Veröffentlichung ausschließlich im getrennten Testbereich mit erfundenen Daten abnehmen. Bestehende Staging-Entwürfe sind nur durch serverseitige Rollenrechte abgeschirmt, nicht clientseitig verschlüsselt; ausschließlich künstliche Testdaten verwenden. Keine Freigabe für echte private Berichte ohne verschlüsselte Ablage.

## Seitenaufrufzähler (21.12.2026)
- [x] 22.12.2026: App-Counter gegen versehentliche Produktionsübernahme abgesichert: nur HTTPS-Origin `adventurevapor.github.io` und exakt Preview-App-Wurzel bzw. `index.html` erlaubt. Auf Produktion, localhost, anderen Origins und Test-Unterseiten weder Widget noch Netzwerkaufruf; vorhandener Preview-Endpunkt und Zählweise unverändert. Zwei JS-Syntaxprüfungen und acht simulierte Origin-/Pfad-Fälle bestanden. Browser-CI auf lokal ausgelieferte, simulierte Preview-/Produktions-URLs umgestellt (keine echten Zählrequests im Test); Cache-Version 1.0.2. [Code](https://github.com/AdventureVapor/vaping-adventure-preview/commit/3918e64d7750398334ee60c3e02043cf90335199), [Browser-Test](https://github.com/AdventureVapor/vaping-adventure-preview/commit/84b9de459c1f1f55950606b4f991fc672e53781f). Browser-CI am Folgecommit `e5b058b` [bestanden](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/51162259926); Live-Deployment noch nicht bestätigt. Eigener produktiver App-Counter bleibt separat zu implementieren bzw. auszulassen. Kein Zugriff/Änderung an Produktions- oder Testdatenbank.
- [x] Preview-Info-Startseite: separater Text-Counter im Footer, DE/EN/FR, ohne Konto, Tracking-Cookies oder dauerhafte Besucherkennung; zählt Aufrufe und keine eindeutigen Personen. Backend ausschließlich im Projekt MVA Migration Test. RLS und Rollenrechte geprüft; SQL-Test für Erhöhung und aggregierte Ratenbegrenzung (60 pro Minute) erfolgreich, zurückgerollt und Startwert 0 bestätigt. Datenschutz-Arbeitsfassung technisch ergänzt.
- [x] [GitHub-Pages-Deployment](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50780028681) erfolgreich. Live-Chrome-Test: echter Aufruf = 1, Sprachwechsel DE/EN/FR unverändert, Neuladen = 2, Rückwechsel nach Deutsch unverändert; Datenbank-Read-back exakt 2. Footer auf Desktop visuell geprüft. Separater lokaler JS-Test: Mehrfachinitialisierung verhindert, Sprachwechsel und Netzwerkfehler ohne erfundene Zahl korrekt.
- [x] Betreiber hat das kompakte grüne Kästchen mit weißer Schrift und festem Datum „seit 21.12.2026“ am 21.12.2026 für Produktion freigegeben. Gezielte Übernahme in die produktive Infoseite (Commit `1f276cb`), eigene Produktionsmigration und Edge Function; [Pages-Deployment](https://github.com/AdventureVapor/vaping-adventure/actions/runs/50783233093) erfolgreich. Live-Chrome: 1 → 2 beim Neuladen, DE/EN/FR ohne Zuwachs, korrektes Startdatum und zentriertes 200-px-Kästchen; Read-back Produktion 2, Preview 12. Keine Übernahme der Preview-Aufrufe, keine Änderungen an bestehenden Tagebuch- oder Kontodaten. Öffentlich aufrufbare Counter bieten keinen vollständigen Botschutz; technische Anbieterprotokolle und Datenschutzprüfung bleiben offen.
- [x] Preview-App-Übersicht: eigener Aufrufzähler im 200-px-Kästchen mit weißer Schrift, kleinem festen Startdatum, allen zehn App-Designs und DE/EN/FR. Ein Zählversuch pro geladenem App-Dokument beim ersten Öffnen der Übersicht, kein Mehrfachzählen durch Design-, Sprach- oder interne Ansichtswechsel. Separater Zähler im Projekt MVA Migration Test; RLS/Rollenrechte, SQL-Erhöhung und Ratenlimit (60/Minute) per Rollback geprüft, Startwert 0 bestätigt. Datenschutz-Arbeitsfassung ergänzt. Keine Produktionsänderungen.
- [x] [App-Counter-Browser-CI](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50796355265) erfolgreich: zehn kontrastreiche Designfarben, zentriertes 200-px-Kästchen, DE/EN/FR, mobile Ansicht, kein Mehrfachzählen und Fehleranzeige. [Pages-Deploy](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50796354120) erfolgreich, Live-Chrome: „Seitenaufrufe: 1 · seit 21.12.2026“, weiß auf Originalgrün, 200 px, Datenbank-Read-back App 1, Info 13. Keine Produktionsänderungen.
- [x] Betreiberwunsch: App-Counter ganz unten im Footer unter den rechtlichen Links platziert; weiterhin nur auf der Übersicht, mittig, kompakt, designabhängig und unveränderte Zählweise. Mobile Fußleistenabstände bleiben erhalten.
- [ ] Später geschützte Betreiberstatistik (heute/gesamt und Tages-/Wochen-/Monats-/Jahresübersichten).

## Kontrolliert Vapen – Schritt 9: Belastungen erkennen (21.12.2026)
- [x] Inhalt und Arbeitsblatt nach bereitgestellter Vorlage programmiert: 9.1 Freitext, 9.2 sieben Lebensbereiche mit freiwilliger fünfstufiger Einzelbewertung und Freitext, Beschreibung der größten Belastung, fünf mögliche Ursachen, vier Empfehlungen. DE/EN/FR, responsive, Druck-/PDF-Ansicht.
- [x] Separate Ablage unter `controlledVaping.step9Stressors` im bestehenden privaten Spielstand; vorhandene Schritte und Speicherschnittstelle unverändert. Lokale JavaScript-Syntax- und Modell-/Renderprüfungen erfolgreich (keine realen Konten oder Daten). Kein Datenbankschema- oder Produktionszugriff.
- [x] Browser-Integrationstest und gesamte [Cloud-/App-Regression](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50714981214) erfolgreich: sieben optionale Skalen, sichere Textdarstellung, Speichern/Neuladen, unveränderte andere Schritte, Sprachwechsel DE/EN/FR, Druckbericht und 390/768/1365 px ohne Überlauf. [Echte isolierte Auth-/Cloud-/Community-Regression](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50714981205) ebenfalls erfolgreich.
- [x] PR #215 in Preview gemergt (`bc362f8`); [GitHub-Pages-Deployment](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50715264667) erfolgreich. Kein produktiver Datenbankzugriff, keine Änderung der Hauptversion.
- [ ] Praktische Abnahme durch Betreiber, insbesondere reale Geräte-/Safari-Darstellung und tatsächlicher Druck/PDF-Export; Cloud-Speichern von Schritt 9 in dediziertem Testkonto separat prüfen, keine privaten Angaben in Testkonten verwenden.

## Community – Kontakte, Nachrichten und späterer Chat (20.12.2026)

**Verbindliche Betreiberanforderung (22.12.2026) – ein zentraler Nickname:**
- [x] 22.12.2026: Vorbereitung für gemeinsamen Kontodaten-Anmeldetest nach der Arbeit: zusätzliche Regression mit ausstehender Profilbild-RPC von Konto Alpha, Abmeldung und Anmeldung von Beta; verspätete Antwort wird abgewiesen, Beta-Nickname und Bildbereich bleiben unverändert. **18 simulierte Kontomodellprüfungen + 4 isolierte Avatar-Editor-Tests bestanden**, beide JS-Dateien syntaktisch geprüft. [Regression](https://github.com/AdventureVapor/vaping-adventure-preview/commit/c1fba348ab3b90bd388ff8decb1d1292fef4d604). Versionsparameter der isolierten `avatar.js` auf v2 erhöht, um alte Cache-Version beim Browser-Praxistest zu vermeiden ([Commit](https://github.com/AdventureVapor/vaping-adventure-preview/commit/63fc29d7a803237d5bd9621c5cb9aa810ae4ba09)). Noch kein bestätigtes Live-Deployment oder echter Login; keine Auth-, Datenbank-, Tagebuch- oder Produktionsänderungen. Nächster gemeinsamer Schritt: Alpha/Beta-Anmeldung, Nickname, Profilbestätigung, künstliches Bild, Sichtbarkeit, erneute Anmeldung, Löschen und Kontotrennung.

- [x] 22.12.2026: Profilbild-Editor in isolierter Account-Staging-Seite und Entwurfs-PR #216 gegen unbestätigte Serverantworten abgesichert: Laden ohne gültige Antwort sperrt Änderungen (erneutes Laden möglich); Speichern bestätigt nur identische Bilddaten und Sichtbarkeit, Löschen nur bestätigten leeren Zustand; fehlgeschlagene Antworten behalten die letzte bestätigte Datenbasis; Bildquelle beim Verlassen/Kontowechsel ausdrücklich entfernt. Acht neue simulierte Editor-Tests (je vier pro Implementierung) plus 15 vorhandene Staging-Modellprüfungen lokal erfolgreich; JS-Syntax geprüft. [Staging-Fix](https://github.com/AdventureVapor/vaping-adventure-preview/commit/519777987cb316d04bc92f155e54b8960c5014dc), [Entwurfs-Fix](https://github.com/AdventureVapor/vaping-adventure-preview/commit/a3a400d790f5246681c66cbc5f336e75324e629d). Noch keine echte Anmeldung, kein Browser-Bildtest oder bestätigtes Pages-Deployment dieser Änderung. Keine Datenbank- oder Produktionsänderung; Live-Schalter bleibt aus.
- [ ] 22.12.2026: Eigenständige geschützte Kontodaten-Testseite `account-stage/` im Preview-Hauptbranch angelegt (Commit `036fb66`): DE/EN/FR, separate Account-Staging-Anmeldung, Nickname aus Auth-Kontodaten mit bestätigtem serverseitigem Abgleich, Privatsphäre, freiwilliger Bildeditor nach Profilbestätigung, sitzungsgebundene RPCs, Abmeldung und Kontowechsel, keine lokale Speicherung. CSP ausschließlich isoliertes Supabase-Projekt; kein Import der Diary-/Legacy-Community-App. JavaScript-Syntax und **15 simulierte Modellprüfungen** bestanden, Testskript im Repo. Lokaler Chromium nicht startbar (Binärdatei fehlt); gehosteter Aufruf lieferte HTTP 404, kein Pages-Build für den neuen Commit im Connector bestätigt. Deployment, visuelle Prüfung, gezielte synthetische Einladungen und echte Bild-Uploads bleiben offen. Keine neuen Auth-Konten oder Produktionsänderungen durch diese Seite.
- [x] 22.12.2026: Gehostete [Kontodaten-Testseite](https://adventurevapor.github.io/vaping-adventure-preview/account-stage/) im echten Chrome geöffnet: früherer HTTP 404 behoben, Anmeldemaske und Desktop-Layout sichtbar, Sprachwechsel DE → EN → FR → DE erfolgreich. Hinweis auf separate Einladung und fehlende öffentliche Registrierung sichtbar. Nur unauthentifizierte Oberfläche geprüft; keine Anmeldung, keine neuen Auth-Konten und kein Bild-Upload. Nächster Schritt: separate synthetische Account-Staging-Konten gezielt einladen und echten Login sowie Bildeditor prüfen.
- [x] 22.12.2026: Zwei separate künstliche Account-Staging-Auth-Fixtures im isolierten Projekt MVA Migration Test angelegt (Account QA Alpha/Beta, bestätigte E-Mail-Identitäten, individuelle zufällige Testpasswörter). Unabhängige Nachprüfung: sieben Auth-Konten insgesamt (fünf Bestand + zwei neue), exakt zwei Account-Staging-Einladungen, zwei bisherige Community-Einladungen unverändert, null Doppelrollen, zwei reservierte Nicknames, null aktive neue Profile/Bilder. Keine Produktionsänderungen, keine öffentliche Registrierung. Testpasswörter nicht im Repository dokumentiert. Echte HTTPS-Anmeldung, Nickname-Änderung, Profilbild-Upload und Kontowechsel bleiben ausstehend; nach Abnahme Testzugänge widerrufen.
- [ ] 22.12.2026: **Dauerhafte isolierte Account-Staging-Anbindung installiert** (Migration `20261222111127_mva_account_stage_identity_avatar`, ausschließlich MVA Migration Test). Separate private RLS-Tabellen, eindeutig reservierter Nickname, Metadaten-Synchronisation, zwei nur für eigene eingeladene aktive Sitzungen erreichbare RPCs; Legacy-Staging-Endpunkte unverändert. **31 SQL-Assertions vor und nach Installation bestanden**, inkl. echter synthetischer 128×128-JPEG-Datei (884 B), Strukturprüfung, exaktem Read-back, Berechtigungen/Sichtbarkeiten und Widerruf. Rückgerollte Testdaten unabhängig bestätigt: fünf ursprüngliche Auth-Konten; null neue Einladungen/Name/Profile/Bilder; drei geschützte Tabellen, anon-RPC gesperrt. Kein vollständiger JPEG-Decoder oder Browser-/HTTP-Test, Kontaktzustände waren SQL-Fixtures. Security Advisor: beabsichtigtes RLS ohne Policies. [Migration und Testprotokoll in PR #216](https://github.com/AdventureVapor/vaping-adventure-preview/blob/qa/account-profile-session-20261222/docs/community-account-identity-release.md). Separate Kontodaten-Testoberfläche, echte Testkonten und Browser-Upload noch offen; keine Produktion oder Live-App-Aktivierung.
- [ ] 22.12.2026: Datenbank-Machbarkeitsnachweis im isolierten Projekt MVA Migration Test: direkter Auth-Index technisch nicht zulässig; alternative private RLS-geschützte Namensregistrierung mit atomarer Eindeutigkeit und Auth-Metadaten-Trigger nur für markierte künstliche Testkonten. **23 SQL-Assertions bestanden** (Kollision, reservierter Name, Aktivierung, falsche Namens-Payload, alter Setter gesperrt, Sitzungsbindung, Namensänderung, Avatar-Sichtbarkeiten/Kontakte/Blockieren/Löschen). Vollständiger Rollback unabhängig bestätigt: fünf ursprüngliche Konten, null POC-Konten/-Sitzungen, keine temporäre Registry, kein Trigger oder neue RPC, ursprünglicher Dispatcher. [Rollback-Protokoll und Skript im Entwurfs-PR #216](https://github.com/AdventureVapor/vaping-adventure-preview/blob/qa/account-profile-session-20261222/docs/community-account-identity-release.md). Nur synthetischer Bildformatmarker, kein JPEG-Decoding, keine persistente Migration. Dauerhafte isolierte Anbindung, Legacy-Kollisionen/Freigabeverhalten, Live-HTTP-/Browser- und Konkurrenzprüfung ausstehend; keine Produktion berührt.
- [ ] 22.12.2026: Frontend-Entwurf im selben [PR #216](https://github.com/AdventureVapor/vaping-adventure-preview/pull/216) erweitert: kanonischer Nickname in Nachrichten-Privatsphäre nur lesbar, Link zu Kontodaten, keine Namensänderung im Postfach; freiwilliger Profilbild-Editor unter Kontodaten (Upload, Löschen, drei Sichtbarkeiten), Sitzungsschutz und Avatar-Anreicherung für Nachrichten-/Kontaktansichten. App-Live-Schalter aus; bisherige Staging-Oberfläche unverändert. JavaScript-Syntax und 19 simulierte Modellassertions bestanden; Node-Test ergänzt. **Neue serverseitige RPCs, atomare Eindeutigkeit, Forum-Anzeige, vollständige Browser-/Live-Regression und Merge fehlen.** [Schnittstellenvertrag](https://github.com/AdventureVapor/vaping-adventure-preview/blob/qa/account-profile-session-20261222/docs/community-account-identity-release.md). Keine Produktions-/Datenbankänderung.
- [ ] 22.12.2026: Sicherheitsvorbereitung für zentrale Kontodaten auf separatem QA-Branch ([Entwurfs-PR #216](https://github.com/AdventureVapor/vaping-adventure-preview/pull/216)): Kontodaten-GET/PUT und bisheriger Gästebuch-Nickname an ursprüngliche Sitzung binden, Benutzer-ID nach Rückgabe prüfen, veraltete Ansichten abweisen. 15 isolierte synthetische Szenarien / 60 Assertions bestanden, App-Syntax geprüft, reproduzierbarer Node-Test im PR. Vollständige Browser-/Live-Regression und Merge noch offen. Keine Aktivierung der Community oder Änderung an Produktionsdaten. Zentrale serverseitige Nickname-Quelle und Profilbild-Verwaltung sind weiterhin offen.
- [ ] In der fertigen Community/Nachrichten-App ausschließlich den bereits bei der MVA-Registrierung vergebenen bzw. unter Einstellungen → Kontodaten gepflegten Nickname verwenden. Kein separates Nickname-Eingabefeld und keine zweite unabhängige Benutzernamensverwaltung. Das bisherige Feld bleibt ausschließlich ein Hilfsmittel der isolierten Testseite.
- [ ] Nickname kontogebunden aus der autorisierten Profilquelle laden und Änderungen aus den Einstellungen übernehmen; stabile interne Benutzer-ID für Nachrichten, Kontakte und Berechtigungen unverändert nutzen. Keine Anzeige von E-Mail-Adresse oder Klarnamen als automatischer Ersatz. Fehlt bei einem Alt-Konto der Nickname, zur Ergänzung in den Einstellungen führen.
- [ ] Vor Live-Freigabe Registrierung, Änderung in Einstellungen, erneute Anmeldung, Kontowechsel, Namensanzeige in Nachrichten/Kontakten/Forum und Schutz vor unautorisierter Namensänderung prüfen. Noch nicht umgesetzt; keine Produktions- oder Datenbankänderung.

**Releaseziel:** Persönliches Nachrichtenpostfach vor dem Release in Preview integrieren und abnehmen; eigenständiger MVA-Chat erst in einem späteren Release (voraussichtlich 1.6 oder 1.7). Produktion und die bestehende Cloud-Speicherung bleiben unverändert.

- [x] Konzept für Kontakte und klassisches Nachrichtenpostfach (Betreff, Eingang/Ausgang, Kontaktanfragen mit gegenseitiger Bestätigung, Sperren, Meldungen, Privatsphäre, offizielle MVA-Nachrichten) vom Projektverantwortlichen freigegeben.
- [x] Architektur-Vorprüfung: Preview und Hauptversion nutzen dasselbe Supabase-Projekt. Entwicklung und Sicherheitsprüfungen daher zunächst isoliert; Betreiber-Kontaktpostfach strikt getrennt halten.
- [x] [Freigegebenes Funktionskonzept und technische Umsetzungsschritte](docs/community-nachrichten-konzept.md) dokumentiert.
- [x] 20.12.2026: Datenbankgrundlage 0.1 in **MVA Migration Test** angelegt (`20261220153013_mva_community_foundation`): sechs abgeschirmte Tabellen, serverseitige Kontaktzustände, persönliche Postfächer und eigener offizieller Versandweg. 89 SQL-Prüfungen mit synthetischen Konten bestanden; alle Testdaten per Rollback entfernt und anschließend leere Community-Tabellen bestätigt. Kein Zugriff/keine Änderung an Produktionsdaten. [Technische Schnittstelle und Testergebnisse](docs/community-datenbank-stand.md). **Zum damaligen Stand: Live-API-, Parallelitäts- und UI-Abnahme offen.**
- [x] 20.12.2026: Benutzeroberfläche 0.1 in DE/EN/FR vorbereitet: Nachrichten-Navigation, Posteingang/Postausgang, drei Kontaktlisten, Blockierungen, Suche, Privatsphäre, Nachrichten schreiben/antworten, ungelesene Zähler und gekennzeichnete MVA-Mitteilungen. Isolierter interaktiver Demo-Modus (39/39 Modellprüfungen und 34/34 Browserprüfungen bestanden), keine lokalen Postfachdaten, keine Cloud-Anfragen aus der Demo. PR #207 gemergt (a7d1f6f); [vollständige CI erfolgreich](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50646813922). [Frontend-Teststand](docs/community-ui-preview.md).
- [x] 20.12.2026: Auth-/HTTP-Integration mit drei synthetischen Testkonten im getrennten Projekt: **70 bestandene Funktions- und Berechtigungsprüfungen**, einschließlich paralleler identischer Sendeversuche und Fremdzugriffsschutz. Lauf nach 49 Prüfungen unterbrochen und mit geprüftem Zwischenstand erfolgreich fortgesetzt. Drei Testkonten, Sitzungen und alle sechs Community-Tabellen nach Bereinigung nachweislich leer; bereits vorhandenes Testprojekt-Konto blieb erhalten. [Testprotokoll und reproduzierbares Skript](docs/community-http-test.md).
- [x] 20.12.2026: Serverseitige Community-Sitzungsbindung im isolierten Testprojekt (Migration `20261220182055_mva_community_active_session`): aktives, dem Auth-Benutzer zugehöriges und nicht abgelaufenes Session-ID-Claim; 100/100 SQL-Assertions inkl. 11 neuer Negativ-/Positivtests bestanden. Echter gezielter HTTP-Test (6/6): alter Token nach lokalem Auth-Logout unmittelbar HTTP 403, andere Sitzung desselben Testkontos bleibt gültig. **Vollständige HTTP-Regression 75/75 bestanden**: globaler Auth-Logout, erneuter Login, alter Token bleibt gesperrt. Alle drei synthetischen Testkonten, Sitzungen und Community-Testdaten nachweislich entfernt. [Sitzungsbindung und Testprotokoll](docs/community-session-security.md). Kein produktiver Datenbankzugriff.
- [x] 20.12.2026: App-Abmeldung bei künftig aktivierter Community an tatsächlichen Supabase-Logout mit `scope=local` gebunden, nach bestätigter Cloud-Speicherung bzw. geprüftem lokalen Spielstand; UI- und Sitzungswechsel-Schutz, alte Postfachansicht/Badge sofort leeren, eindeutige Rückmeldung bei unbestätigter Abmeldung (nur nach Bestätigung lokal abmelden). **23/23 App-Logikprüfungen, 9/9 Browser-Mock-Prüfungen, 6/6 echte App-Adapter-/Auth-Prüfungen mit zwei isolierten Testkonten** bestanden. Bestehende CI vollständig grün, PR #208 gemergt (3958120); beide Testkonten und alle Testdaten nachweislich entfernt. [App-Logout-Testprotokoll](docs/community-app-logout.md).
- [ ] **Freigabesperre End-to-End:** App-Adapter mit echtem Auth und Browser mit simuliertem Auth getrennt abgenommen; vollständige Browser-Abnahme mit echten synthetischen Testkonten und verschlüsselter Diary-Cloud-Speicherung, Offline-/Timeout- und Kontowechsel-Szenarien gemeinsam in isoliertem Setup prüfen. Der Live-Schalter bleibt aus; keine gemeinsame Produktionsdatenbank verändern.
- [ ] Echte Registrierungswahl, Nickname-/Forum-Kontoverknüpfung und angemeldete Nutzung nach Freigabe und Live-API-/Browser-Abnahme aktivieren. Der Live-Schalter bleibt bis zur behobenen Freigabesperre und Browser-Integration aus.
- [x] 21.12.2026: Betreiberpostfach 0.1 in geschützter Staging-Preview programmiert, getestet und veröffentlicht (PR #214, 1762bb1). Separate Betreiberberechtigung, explizite Empfängervorschau und bestätigter Versand ausschließlich an eingeladene Testkonten, optionale Einzelantwort, Versandhistorie sowie Bearbeitung offizieller Antworten und expliziter Meldungen. **23/23 echte lokale Auth-/REST-Prüfungen und Browser-Mock erfolgreich**, beide Regressionen grün. Staging-only-Migration im isolierten Projekt MVA Migration Test installiert; Tabellenrechte und RLS verifiziert. [CI](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50708241867) · [Pages-Deployment](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50708518983) · [Live-Anmeldeseite](https://adventurevapor.github.io/vaping-adventure-preview/operator-staging/) sichtbar geprüft. [Konzept und Prüfprotokoll](docs/community-operator-staging.md). Kein Betreiber-Testkonto freigeschaltet, echte Betreiberanmeldung, Versand und Meldungsbearbeitung im gehosteten Praxistest noch offen. Keine Produktionsänderungen; öffentlicher Community-Schalter bleibt aus.
- [x] 21.12.2026: Separates bestätigtes synthetisches Betreiber-Testkonto im isolierten Projekt gezielt autorisiert. Read-only-Nachprüfung: exakt ein vorgesehenes Betreiberkonto, zwei normale eingeladene Community-Konten, keine Doppelrolle. Keine Produktion berührt.
- [x] 21.12.2026: Nach gehosteter Zugriffsverweigerung auf der persönlichen Testseite (Rollentrennung korrekt) und wiederholten Auth-Fehlern `invalid_credentials` wurde auf Betreiberwunsch die Betreiberrolle auf ein neu bestätigtes synthetisches Konto übertragen. Nachprüfung: genau ein vorgesehenes Betreiberkonto, bisheriges Konto erhalten (Rolle entzogen), zwei normale Einladungen unverändert, null Doppelrollen. Kein Produktionszugriff.
- [x] 21.12.2026: Praktische Anmeldung am gehosteten Betreiberpostfach mit dem neuen separaten Testkonto vom Betreiber positiv bestätigt. Read-only-Nachprüfung: vorgesehenes Konto weiterhin autorisiert, eine aktive Auth-Sitzung, frischer erfolgreicher Login. Keine Inhalte gelesen oder verändert.
- [x] 21.12.2026: Betreiber bestätigt Versand der ersten offiziellen Einzelmitteilung aus der gehosteten Betreiberoberfläche. Read-only-Abgleich: ein bestätigter System-Versandbatch mit genau einem Empfänger (Test-A), Antwortrecht aktiv, genau eine offizielle Nachricht erzeugt. Keine Inhalte gelesen; Empfang und Antwort noch praktisch zu prüfen.
- [x] 21.12.2026: Empfang und offizielle Antwort aus Test-A sowie Anzeige im Betreiberpostfach durch Betreiber-Screenshot bestätigt. Read-only-Abgleich: genau eine `official_reply` mit korrektem Bezug zur versandten Einzelmitteilung und vom vorgesehenen Empfänger; zunächst offen, keine Statusänderung. Keine Nachrichtentexte aus der Datenbank gelesen.
- [x] 21.12.2026: Praktische Antwort-Statusverwaltung positiv bestätigt. Read-only-Abgleich: zwei revisionsfähige Statusereignisse `pending → reviewed → closed` für die korrekte Antwort und den autorisierten Betreiber; keine Inhalte gelesen oder gelöscht.
- [x] 21.12.2026: Rundmitteilungs-Praxistest für alle eingeladenen Testbenutzer positiv bestätigt. Read-only-Abgleich: ein Education-Batch im Modus `all`, ausschließlich Test-A und Test-B, zwei offizielle Nachrichten, keine Antwortfreigabe. Keine Produktionssendung; Sichtprüfung in beiden persönlichen Postfächern noch offen.
- [x] 21.12.2026: Empfang der Education-Rundmitteilung und deaktivierte Antwortfunktion in beiden persönlichen Testpostfächern praktisch positiv bestätigt. Read-only-Abgleich: beide zugeordneten Nachrichten gelesen, beide ohne Antwortrecht, exakt A/B. Keine Nachrichtentexte gelesen.
- [x] 21.12.2026: Praktischer Versand im Modus „Ausgewählte Benutzer“ bestätigt. Read-only-Abgleich: ein Adventure-Batch, exakt Test-A/B als die beiden ausgewählten Empfänger, zwei offizielle Nachrichten ohne Antwortrecht. Keine Produktionssendung.
- [ ] Geschützte Betreiberverwaltung 0.1 praktisch abnehmen: Einzel-/Gruppen-/Alle-Testmitteilungen, optionale Einzelantwort, Verlauf und Meldungsstatus prüfen. Empfang offizieller MVA-Mitteilungen trotz deaktivierter Kontaktanfragen bereits separat praktisch bestätigt. Keine echten Rundsendungen im Test.
- [ ] Lesebestätigung optional, E-Mail-Benachrichtigungen freiwillig (Standard aus), Löschung/Blockierung/Meldungen, Ratenlimits, Datenschutz und Aufbewahrung abschließend prüfen. Dateianhänge erst später.
- [x] 20.12.2026: Vollständiger Chromium-Integrationstest auf kurzlebigem lokalem Supabase-Stack im GitHub-Runner (echte Auth-/REST-/Postgres-Aufrufe, keine Mocks; freigeschalteter Community-Code nur im Testbrowser). **19/19 Prüfungen bestanden**: verschlüsselter Altspielstand und sieben Datengruppen mit Revision/Read-back, Fremdzugriffsschutz, Opt-out, Anfrage/Annahme, Nachrichten beidseitig, MVA-Mitteilung trotz Opt-out, echter Logout mit gesperrtem altem JWT, Kontowechsel, erneutes Laden, Lokalmode und IndexedDB nach Reload. Wegwerf-Stack nach Test gestoppt und ohne Backup verworfen; bestehende Regressionen ebenfalls grün. PR #209 gemergt (9cadbc7). [CI-Lauf](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50665426160) · [Testprotokoll](docs/community-auth-storage-e2e.md). Weder die öffentlich ausgelieferte Preview noch die Produktionsdatenbank wurden freigeschaltet.
- [x] 20.12.2026: Forum- und Mobil-Praxistest plus kontrollierte Verbindungsabbrüche im echten isolierten Chromium/Supabase-Stack: **44/44 Prüfungen bestanden**. Neuer SQL-Entwurf `20261220185500_mva_community_forum_author` löst ausschließlich veröffentlichte Themen/Antworten über deren tatsächlichen Autor auf (auch nach Nickname-Änderung); unveröffentlichte Beiträge, blockierte Benutzer, eigene Beiträge und ungültige/abgemeldete Sitzungen erlauben keine Kontaktanfrage. Mobil (390 px) Kartenansicht, 44-px-Touchziele, Kontakt-/Nachrichtenfluss bestätigt. Voller Ausfall vor bestätigter Speicherung bricht Abmeldung ab; Ausfall beim Logout sperrt Postfach, erhält Tagebuch/lokale Kopie und verlangt explizite Entscheidung. Dialog-Ebenenfolge der Registrierung korrigiert. **Beide finalen CI-Läufe grün, PR #210 gemergt (8f2b4f2).** [Integration 50666966875](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50666966875) · [Regressionen 50666966950](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50666966950) · [Testprotokoll](docs/community-forum-mobile-offline.md). Wegwerf-Stack verworfen; neue SQL-Migration nur CI-getestet, nicht im entfernten Supabase-Projekt angewendet. Live-Schalter unverändert aus.
- [x] 20.12.2026: Serverseitiger Forum-Identitätsschutz (PR #211, d69db41): neue Beiträge erhalten ausschließlich den bestätigten Community-Nickname; Autor, Identität, Zeitpunkt und Themenzuordnung unveränderlich, Zugriff für Gäste ohne Autor-UUID; Moderationsrecht bei Änderungen auch aktuell serverseitig kontrolliert. **59/59 echte Browser-/Auth-/REST-Integrationstests**, bestehende Regressionen grün. [CI](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50668093899).
- [x] 20.12.2026: Geschützte Testdatenbank (PR #212, e5cf850): separate Einladung über serververwaltete Account-Metadaten und gültige Sitzung, restriktive Regeln für Forum, beide Tagebuchspeicher und Community-RPC. **59/59 Integration + 13/13 Staging-Prüfungen** und Regressionen grün. [CI](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50668635621). Forum- und Community-Entwürfe einschließlich Identitätsschutz und Staging-Sperre im Projekt **MVA Migration Test** installiert. **11/11 zusätzliche gehostete API-Prüfungen** mit eingeladenem und nicht eingeladenem synthetischem Konto bestanden (inklusive sofortigem Entzug bei gültigem JWT). Beide Konten und Testdaten nachweislich entfernt; bestehendes Testkonto, drei Sitzungen und Kontaktpostfach unverändert. [Prüfprotokoll und Rückfallplan](docs/community-forum-identity-staging.md). Kein produktiver Datenbankzugriff; öffentlicher Live-Schalter weiterhin aus.
- [x] 21.12.2026: Separate [Community-Postfach-Testseite](https://adventurevapor.github.io/vaping-adventure-preview/community-staging/) programmiert und veröffentlicht (PR #213, 73f8faf); nur isoliertes Testprojekt, serverseitige Einladung, flüchtige Sitzungen, DE/EN/FR, kein Tagebuch/Storage-Zugriff. [Browser-Isolationstest](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50702139861) und [App-Regressionen](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50702139805) erfolgreich; [Pages-Deployment](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50702306977) erfolgreich und Live-Anmeldeseite sichtbar geprüft. [Konzept, Prüfplan und Grenzen](docs/community-staging-page.md). Echte Anmeldung, Nachrichtenaustausch und Safari-Abnahme noch offen; öffentliche Community bleibt deaktiviert.
- [x] 21.12.2026: Zwei synthetische, bestätigte Community-Testkonten im getrennten Projekt angelegt und gezielt serverseitig eingeladen. Nachprüfung: exakt zwei Einladungen, keine weiteren Konten freigeschaltet. Praktische Login-/Postfach-Abnahme steht aus. Keine Produktionsdaten verändert.
- [x] 21.12.2026: Betreiber bestätigt den praktischen Test von Kontaktanfrage und Nachrichtenversand über die gehostete Testseite. Read-only-Abgleich im isolierten Projekt: zwei Profile, ein bestätigter Kontakt, eine Nachricht B→A; zu diesem Zeitpunkt ungelesen. Keine Nachrichtentexte gelesen. Login und erster Versand erfolgreich.
- [x] 21.12.2026: Betreiber bestätigt Öffnen, Antworten und Nachrichtenverkehr in beide Richtungen. Read-only-Abgleich: je eine Nachricht A→B und B→A, beide mit gesetztem serverseitigen Lesedatum. Kein Nachrichteninhalt gelesen. Privatsphären-/Blockierprüfung und Safari-Abnahme noch offen.
- [x] 21.12.2026: Betreiber bestätigt Abmelden und erneutes Anmelden beider Testkonten mit erhaltenen Kontakten sowie eigenen Ein- und Ausgangsnachrichten. Read-only-Abgleich: zwei Profile, eine bestätigte Kontaktbeziehung, je eine Nachricht in beide Richtungen mit Lesedatum, beide Konten mit aktiver Sitzung. Keine Inhalte gelesen oder Daten verändert.
- [x] 21.12.2026: Betreiber bestätigt praktische Blockierprüfung A blockiert B: neuer Versand verhindert, beide bisherigen Nachrichten sichtbar. Read-only-Abgleich: Blockierung vorhanden, kein bestätigter Kontakt mehr, weiterhin genau zwei Nachrichten und beide Postfachkopien erhalten. Keine Nachrichteninhalte gelesen. Weitere Privatsphäre-/Moderations- und Safari-Abnahme stehen noch aus.
- [x] 21.12.2026: Blockierung aufgehoben; erneute Kontaktanfrage während der vorgesehenen 24-Stunden-Wartefrist vom System abgelehnt (Nutzer bestätigt Meldung). Read-only-Abgleich: keine Blockierung, keine bestätigte Beziehung (Status removed), weiterhin zwei Nachrichten. Schutzmechanismus arbeitet wie vorgesehen; kein Umgehen der Wartezeit.
- [x] 21.12.2026: Bei Test-A deaktivierte Kontaktanfragen in der Testdatenbank bestätigt; autorisierte offizielle System-Testnachricht mit optionaler Antwort ausschließlich an Test-A gesendet. Read-back genau eine korrekte Zustellung, null weitere Empfänger. Sichtprüfung und Antwort im Folgetest bestätigt. Keine echte Rundsendung.
- [x] 21.12.2026: Live-Folgetest offizielle Nachricht: eine gelesene offizielle Mitteilung, eine korrekte zugeordnete Antwort von Test-A, Kontaktanfragen weiterhin deaktiviert; keine Nachrichtentexte gelesen. Reale Betreiber-Verwaltungsoberfläche, weitere Moderationsprüfung und iPhone-/Safari-Abnahme bleiben offen.
- [x] 21.12.2026: Betreiber bestätigt PC mit Google Chrome als Umgebung der bisherigen manuellen Postfach-Praxistests. 
- [x] 21.12.2026: Betreiber bestätigt anschließenden iPhone-/Safari-Praxistest (Anmeldung, Postein-/ausgang, Darstellung/Bedienung, Nachricht öffnen, Abmeldung). Nutzerbestätigung, kein eigenständiger Geräte-Test durch Entwicklungsassistenten; kompletter mobiler Nachrichtenaustausch, Moderation und Betreiber-Verwaltungsoberfläche noch separat offen.
- [ ] Separat geschützte gehostete Testoberfläche an ausschließlich MVA Migration Test anbinden, Testregistrierung/Einladung und Zugriff auf private Medien kontrollieren; echte iPhone-/Safari-Abnahme mit unabhängigen Testkonten sowie Privatsphären-/Moderationsprüfung. Historische Forum-Identitäten vor Produktionsmigration prüfen, Warnungen im Testprojekt bewerten. Erst nach überprüftem Rückfallplan und ausdrücklicher Betreiberfreigabe Live-Aktivierung; keine Aktivierung im gemeinsamen Produktionsprojekt ohne Freigabe.
- [ ] **MVA Chat (1.6/1.7):** eigener Chat für registrierte MVA-Benutzer in der App, getrennt vom asynchronen Postfach. Eigenes Konzept für Echtzeit, private Chats und ggf. Community-Räume, Berechtigungen, Moderation und Datenschutz vor Umsetzung abstimmen.


## Education – Meine Kurse und Zertifikate (18.12.2026)
- [x] Zertifikatsbereich DE/EN/FR: Ausgabe aus erstem bestandenen versionsgebundenen Versuch; bestätigter Name, unveränderlicher Datenstand, eindeutige ID, Kursquelle, Datum und Ergebnis; keine Mehrfachausstellung pro Version (Commit 83ee593).
- [x] DIN-A4-Druckansicht (Querformat), PDF über Browser-Druckdialog; fünf isolierte Ausstellungslogiktests bestanden. App-interne, nicht extern verifizierte Lernnachweise.
- [x] Freigegebenes Education-Wappen als weboptimierte Datei (200 × 150 px, WebP) nach Bilder/mva-education-logo.webp hochgeladen, Git-Blob verifiziert; Hauptlogo links kleiner, Education rechts größer; beide Logos in Druckansicht berücksichtigt (Commit 952fbe0).
- [ ] Hochauflösende Original-PNG für hochwertigen Druck ergänzen; mobile Druck/PDF- und Cloud-/Lokal-Abnahme noch offen.
- [x] Versionsgebundene Prüfungsversuche (Datum, Uhrzeit, Version, Sprache, Quelle, Ergebnis, Bestehensgrenze), Prüfungshistorie unter Meine Kurse; alle vorhandenen Testpfade vereinheitlicht (Commit 649414c).
- [x] Erste Kursquellen als unveränderliche Git-Revision dd90e5d85a83c631353d9beee054acec0d9b6a46 referenziert; Link in Meine Kurse. Bestehende XP/Coins-Regel pro Kurs beibehalten, Altresultate ohne Version nicht rückwirkend zertifizieren.
- [x] Fünf isolierte Logiktests bestanden (Nichtbestehen, Erstbestehen, neue Version ohne Doppelbelohnung, doppelte Versuch-ID, Altresultat).
- [ ] Vollständige historische Kurswiedergabe in der App, versionsspezifische Freigabekontrolle und serverseitige Prüfung/Belohnungen offen; aktuelle Prüfungen sind clientseitig und nicht manipulationssicher.
- [x] Konzept für kostenlose Buchung, Lernplanung, versionsgebundene Prüfungen, Zertifikate und Adventure-Belohnungen.
- [x] Preview: Kursangebot / Meine Kurse, Buchung pro Kurs-ID und Version, optionales Lernziel und Prüfungstermin mit Uhrzeit, frei wählbarer Lernstatus, DE/EN/FR-Bedienoberfläche (Commit 7edf688).
- [x] Initiale Katalog-Versionskennzeichnung 0.1; persönliche Planungsdaten in bestehender game-Datengruppe, keine neue Datenbanktabelle.
- [ ] Browser- und Speicher-Abnahme im Lokal- und Cloud-Testkonto; Kontentrennung und JSON-Backup prüfen.
- [ ] Unveränderliche veröffentlichte Kursfassungen und Versionshistorie (inkl. Prüfungsfragen); Altversionen verfügbar halten; Versionsänderungen erzwingen.
- [ ] Versionsgebundene Prüfungshistorie, Bestehensgrenze, Zertifikat mit Name, Kursinhalt, Prüfungsdatum und eindeutiger ID; PDF/Druck.
- [ ] XP/Coins einmalig nach bestandener Prüfung; alte Ergebnisse nicht rückwirkend versionieren; zusätzliche Education-Auszeichnungen.
- [ ] Erinnerungen, Lernfortschritt und abschließende Tests vor Preview-Release. Keine Produktionsübernahme vor Abnahme.

## Kontaktbereich – praktische Sicherheitsprüfung (17.12.2026)
- [x] Betreiber bestätigt: privates Browserfenster zeigt ausschließlich Anmeldung; falsches Passwort abgelehnt; korrektes Betreiberkonto funktioniert.
- [x] Direkter GET auf Admin-API ohne Authentifizierung: UNAUTHORIZED_NO_AUTH_HEADER; direkter GET auf Kontakt-API: forbidden (kein isolierter Methodentest).
- [x] POST mit ungültigem Turnstile-Token: HTTP 400 captcha_invalid-input-response; ohne Token: HTTP 400 invalid.
- [x] Betreiber bestätigt leeres Postfach nach beiden abgelehnten Anfragen.
- [x] Normales Produktionsbenutzerkonto ohne Betreiberrechte: Zugriff auf Postfach verweigert.
- [x] Quota-Funktion read-only geprüft: global 20 pro Stundenfenster; fünf simulierte Zählerstände 0, 1, 19, 20, 21 entsprechen der Grenzlogik. Keine tatsächlichen Quota-Aufrufe oder Lasttests; keine Produktionsdaten verändert.
- [ ] Praktischer Quota-End-to-End-Test in isolierter Testumgebung, weitere Fehlerfälle und erster tatsächlicher Cron-Lauf offen.
- [ ] Globales Limit bei wachsender Nutzung erneut bewerten (Risiko der Ausschöpfung durch einzelne Nutzer); keine vollständige Sicherheitsgarantie.

## Kontaktpostfach – Datenschutz und Löschroutine (17.12.2026)
- [x] Produktionsdatenbank: RLS aktiv, keine direkten Tabellenrechte für anon/authenticated; Quota-RPC nur für service_role ausführbar. Betreiberprüfung im Admin-Servercode bestätigt.
- [x] Primäre Datenbankregionen bestätigt: Produktion eu-west-1 (Irland), Test eu-north-1 (Stockholm).
- [x] Betreiber hat pg_cron 1.6.4 aktiviert und Job 1 (mva-contact-retention-cleanup, täglich 03:00 UTC vorgesehen) eingerichtet; aktiv laut SQL-Ergebnis.
- [x] Sechs synthetische Löschbedingungen erfolgreich simuliert: nur seit über 90 Tagen abgeschlossene Nachrichten ohne Aufbewahrungssperre sind löschbar; keine echten Nachrichten im Simulationstest gelöscht.
- [x] Datenschutzerklärung und Datensicherheitsblatt in Main und Preview aktualisiert.
- [ ] Ersten tatsächlichen Cron-Lauf und dessen Status prüfen; Backupfristen, Auftragsverarbeitung, Drittlandgarantien und verbleibende Schnittstellentests offen.

## Rechtstexte – Kontaktintegration (17.12.2026)
- [x] Impressum, AGB, Datenschutz und Datensicherheitsblatt in Main und Preview an Produktionskontakt angepasst; E-Mail bleibt erhalten.
- [x] Info-Seiten aktualisiert; Preview-Info verweist auf eigenständiges Produktionsformular.
- [ ] Rechtliche Abschlussprüfung, Übersetzungen, erster Cron-Lauf, Verträge und verbleibende Sicherheitstests offen; Löschroutine eingerichtet und primäre Datenbankregionen bestätigt.

## Kontaktbereich – Produktionsintegration und Betreiber-Abnahme (17.12.2026)
- [x] Produktionspostfach mit Passwortanmeldung bereitgestellt; Betreiberfreigabe und Nachrichtenannahme über getrennte Edge-Function-Secrets aktiviert.
- [x] Bestehendes integriertes Preview-Kontaktformular an Produktionspostfach angebunden (DE/EN/FR-Versandtexte, Themenauswahl, Turnstile, Versandstatus); Commit d08e026.
- [x] Eigenständiges Kontaktformular in Production erstellt und auf Info-Seite sowie Haupt-App verlinkt; beide Kontaktwege nutzen dasselbe Produktionspostfach.
- [x] Betreiber bestätigt erfolgreichen Versand und Empfang je einer Testnachricht aus Preview-App und eigenständiger Info-Kontaktseite, einschließlich Cloudflare-Sicherheitsprüfung.
- [x] Betreiber bestätigt alle Verwaltungstests in Production: gelesen/ungelesen, erledigt/wieder öffnen, Aufbewahrung aktivieren/aufheben, E-Mail-Antwort öffnen, Testnachrichten löschen, abmelden und erneut anmelden.
- [x] Test- und Produktionspostfach getrennt; keine Änderungen an Tagebuchdaten oder Cloud-Speicherlogik bei der Kontaktintegration.
- [ ] Abschließende technische Sicherheitsprüfung: grundlegende Negativtests und Quota-Simulation bestanden; isolierter Quota-End-to-End-Test, weitere Fehlerfälle und Datenschutz-/Löschkonzept noch abschließend verifizieren.
- [ ] Eigenständige Kontaktseite visuell und mobil prüfen, DE/EN/FR vervollständigen; bei Preview-Übernahme Produktionskontaktseite und Postfach erhalten.
- [ ] Info-Seite finalisieren; danach Cloud-Speicherung Alpha 1.4.1 weiterführen.

## Infoseite – Aktualisierung (16.12.2026)
- [x] Impressum, AGB, Datenschutz und Datensicherheitsblatt zentral verlinkt; AGB in Fußzeile; Rechtshinweise DE/EN/FR aktualisiert.
- [x] Neuigkeiten DE/EN/FR auf Stand 16.12.2026 gebracht; erfolgreicher Postfachtest und weiterhin bestehender E-Mail-Kontakt beschrieben.
- [ ] Mobile Darstellung und Links live prüfen; separate Produktionsübernahme vorbereiten. Postfach, Cloud und Produktionsversion bleiben unverändert. Kein zusätzliches Supabase-Projekt vorgesehen.


## Kontaktpostfach – erfolgreiche Browser- und Datenbanktests (16.12.2026)
- [x] Cloudflare Turnstile eingerichtet, Site Key im Frontend, Secret ausschließlich in Supabase; nach Korrektur des Secrets bestätigte die Datenbank zwei erfolgreiche Systemtest-Nachrichten.
- [x] Betreiber bestätigte Anzeige der drei Testnachrichten, Gelesen/Ungelesen, Löschen, Abmelden, erneutes Anmelden und neues Passwort. Datenbank-Verwaltungstest mit Rollback bestanden.
- [x] Vollständiges Kontaktformular DE/EN/FR in Preview für synthetische Nachrichten bereitgestellt; Betreiber bestätigte erfolgreichen Versand, anschließendes Löschen und Wiederanmeldung. Testdatenbank anschließend leer.
- [x] Datenschutzerklärung, Impressum, AGB-Anbieterreferenz und Datensicherheitsblatt als Arbeitsentwürfe aktualisiert. Testdatenbankregion eu-north-1 bestätigt; Datenschutzquellen aktualisiert.
- [ ] Echtbetrieb: getrennte Datenhaltung ohne Änderung des Tagebuchprojekts festlegen; Auftragsverarbeitung, Drittlandgarantien und Löschkonzept dokumentieren; reale Nachrichten erst danach freigeben. Negativtests und Freigabe der direkten Kontaktmöglichkeit abschließen.
- [ ] Info-Seite samt geprüften rechtlichen Inhalten und Kontaktformular separat in Production übernehmen; keine Preview-Tagebuchfunktionen oder Testdaten übertragen.

## Kontaktpostfach – isolierter Teststand (15.12.2026)
- [x] Statt externer Mailzustellung internes Supabase-Postfach vorbereitet; vorhandene Nachrichtentabelle mit RLS, ohne direkte Leserechte für anon/authenticated, geprüft. Eine künstliche Testnachricht gespeichert.
- [x] Preview: Passwortanmeldung, Magic Link und Passwort-Wiederherstellung implementiert (`e7f0169`, `7961c39`); Serverprotokoll bestätigt einen erfolgreichen Postfachzugriff. E-Mail-Versandlimit blockierte weitere Tests; verständlichere Fehlermeldungen ergänzt (`ee51f4d`, `5b6dc65`).
- [x] Öffentliche Postfach-Demo mit ausschließlich flüchtigen Beispieldaten erstellt (`c118ed2`).
- [x] Kontaktformular auf Branch contact-form-preparation vom Tagebuch-Cloudprojekt getrennt (`0af4800`, `79ef603`); Serverfunktion mva-contact-inbox v1 im isolierten Testprojekt bereitgestellt, echte Annahme hart gesperrt.
- [ ] Turnstile-Widget konfigurieren; öffentlichen Sitekey im Kontaktformular, geheimen Schlüssel ausschließlich als Edge-Function-Secret hinterlegen. Öffentlichen Formular-Endpunkt mit serverseitiger CAPTCHA-Prüfung, Quota und negativen Sicherheitstests absichern.
- [ ] Echten Formularversand mit synthetischer Nachricht, geschützte Anzeige, Gelesen-Status, Löschen und Wiederanmeldung testen; Datenschutztext an tatsächliche Verarbeitung anpassen.
- [ ] Separate Info-Freigabe in Production erst nach erfolgreicher Prüfung. Keine Änderung an Tagebuchdaten oder Produktionsprojekt.
 
## Infoseite – separate Produktionsfreigabe (13.12.2026)
- [x] Betreiber bestätigt: keine zugeteilte USt-IdNr./W-IdNr.; redaktionelle Verantwortung beim Betreiber; direktes Kontaktformular ohne private Telefonnummer gewünscht.
- [x] Impressumsentwurf entsprechend aktualisiert (Commit `fc78aca`); Entwurfsstatus bleibt bis zur technischen und rechtlichen Prüfung bestehen.
- [ ] Direktes Kontaktformular mit serverseitigem Versand, Validierung, Rate-Limit/Spamschutz und datensparsamer Verarbeitung einrichten; keine Geheimnisse im Browser. Versanddienst konfigurieren und Zustellung testen.
- [ ] Datenschutzerklärung, Datensicherheitsblatt, AGB, Leitbild, Projektbeschreibung und Kontakt/Unterstützung finalisieren; DE/EN/FR abgleichen.
- [ ] Nur Infoseite und zugehörige geprüfte Assets in Production übernehmen; Cloud- und Tagebuchcode unverändert lassen.

## Cloud-Speicherung – Offline-Fehlerbehandlung (13.12.2026)
- [x] Nutzer meldete „Load failed“ bei Datengruppe Einträge während getrennter Internetverbindung; nach Wiederherstellung bestätigte er erfolgreiches Speichern.
- [x] Preview: Safari-Lesefehler als vorübergehenden Verbindungsfehler erkennen, ursprüngliche Fehlerursache erhalten, vorhandene vier Versuche mit 1/3/8 Sekunden Wartezeit nutzen und nach Ausschöpfung verständlich auf nicht bestätigte Speicherung hinweisen. Revisions- und Konfliktschutz unverändert.
- [ ] Ergänzte isolierte Regressionstests (kurzer und anhaltender Lesefehler, genau ein bestätigter Schreibvorgang nach Rückkehr der Verbindung) ausführen; anschließend Browser-/Mobiltest in Preview mit Testkonto.
- [ ] Separat verschlüsselte lokale Sicherung bereits vor dem ersten Netzwerkzugriff konzipieren und automatische Synchronisierung nach längerer Trennung mit Konto-, Konflikt- und Wiederanmeldetests absichern. Bestehende Recovery-Prüfung benötigt aktuell einen Cloud-Lesezugriff. Keine Freigabe für Production aus diesem Schritt.

## Gästebuch – Nickname aus Einstellungen (13.12.2026)
- [x] Vorhandenen Nickname aus den Cloud-Kontodaten als Gästebuchnamen verwenden; das Eingabefeld erscheint nur, wenn keiner gespeichert ist.
- [x] Bei der ersten Einreichung mit Fallback-Nickname diesen in `mva_registration.nickname` der Einstellungen speichern.
- [ ] Preview mit Bestandskonto und Konto ohne gespeicherten Nickname live prüfen.
- [x] 13.12.2026: Willkommensgruß live geprüft; Eintrag ist freigegeben. Dabei fiel auf, dass gespeicherte Zeilenumbrüche in der öffentlichen Anzeige zusammenfallen und `**` als Text erscheint.
- [x] PR #198 gemergt; Pages-Deploy erfolgreich. 13.12.2026 live geprüft: Absätze werden getrennt angezeigt, der Datenschutzhinweis ist lesbar. Production unverändert.

## Education – DHV-Footer im Kleingedruckten (13.12.2026)
- [x] Beim Neurendern der Cannabis-Tafeln und des Tests den gemeinsamen DHV-Support-Footer erhalten.
- [x] Preview live geprüft: DHV-Logo bleibt nach dem Wechsel auf mehrere Kurstafeln sichtbar; Quellenzeile zeigt Hanfmarkt und Datum ohne Personennamen. Wissenstest-Footer wird zusätzlich durch CI und denselben Renderpfad abgedeckt.

## Education – Originalfolien als Download (13.12.2026)
- [x] Original-PDF (19 Seiten) in der Education-Kursansicht als Download eingebunden; die Quellenangabe nennt Oberkircher Hanfmarkt und Ausstellungsdatum ohne Personennamen.
- [x] PDF-Autor-Metadatum aus der ausgelieferten Kopie entfernt; Folieninhalt und 19 Seiten bleiben erhalten.
- [x] Preview live geprüft: Download aus dem Kurs ausgelöst und erfolgreich abgeschlossen. Production unverändert.


## Kontrolliert Vapen – Schritt 6 (13.12.2026)
- [x] Mehrsprachige Checkliste Risikosituationen (DE/EN/FR) mit Auswahlfeldern in vier Gruppen, vier Freitextfeldern sowie drei Hauptrisikosituationen und drei Gegenstrategien in Preview implementiert (`be10577`). Stabile sprachunabhängige Auswahl-IDs; Speicherung über `db.controlledVaping.step6Risks` und vorhandenes `put()`; Druck-/PDF-Ansicht der aktuellen Eingaben.
- [x] Nutzer bestätigte die Sichtbarkeit auf dem Handy. Live-Prüfung in lokalem Preview-Modus: Auswahl und Freitext speichern, nach Neuladen wiederherstellen und anschließend vollständig bereinigen; Sprache DE→EN→FR→DE wechselt die Checklisteninhalte. Kein Tagebuch- oder Cloud-Datensatz verändert.
- [x] Live-Prüfung entdeckte noch deutsche Abschnitts- und Schrittüberschriften in EN/FR; Korrektur der Überschriften und Seitennavigation in PR zur Preview vorbereitet.
- [ ] Nach Deployment EN/FR-Überschriften prüfen; Druck/PDF sowie verschlüsselte Cloud-Rundreise mit angemeldetem Testkonto separat prüfen. Production unverändert.

## Strain Collection – CSV (08.12.2026)
- [x] Zusätzliches CSV-Kästchen direkt nach CSV-Tagebuch unter Speicher & Backup; gemeinsame Import-/Exportfunktionen, unveränderter Speicherweg (`9d02003`). Live- und Mobiltest offen.
- [x] CSV-Export und ergänzender CSV-Import in Preview implementiert (`fbeff9e`); Kategorie, Name, Hersteller, Notizen; Duplikatprüfung, Importbestätigung, bestehende Datensätze bleiben erhalten. Standard-Speicherfunktion `put()` wird genutzt; kein neuer Cloud-Schreibweg.
- [ ] Browser-/Mobiltest, CSV-Rundreise, Duplikate und Cloud-Synchronisierung mit Testkonto prüfen; Production unverändert.

## Benutzersystem – Registrierung (Ziel Alpha 1.4.1, aktualisiert 11.12.2026)

**Releaseplanung:** Auf Wunsch des Projektverantwortlichen Fertigstellung möglichst bereits für 1.4.1 vorsehen; Cloud-Speicherung bleibt vorrangig. Falls die Sicherheits- und Datenschutzprüfungen nicht rechtzeitig bestanden sind, Registrierung auf 1.4.2 verschieben.
- [x] 11.12.2026: Quellcode des Registrierungsprototyps erneut geprüft: DE/EN/FR, Pflichtfeldprüfung, Mindestalter 18, Passwort mindestens acht Zeichen und Passwortbestätigung vorhanden. Keine echte Kontoerstellung über den Prototyp; Live-Darstellung nicht erneut verifiziert.
- [ ] Neues Formular mit Supabase Auth verbinden, E-Mail-Bestätigung und Fehlerfälle testen; bestehende Anmeldung, Konten, Recovery und verschlüsselte Cloud-Speicherung unverändert funktionsfähig halten.
- [ ] Abschlussprüfung auf Desktop und Smartphone mit dedizierten Testkonten; Pflichtfelder, Altersgrenze, Einwilligungen, Newsletter-Abmeldung und bestehende Konten prüfen. Erst danach Freigabe erteilen.
- [x] Mehrsprachiger Registrierungsprototyp in Preview: Nickname, Vorname, Nachname, Geburtsdatum, E-Mail, Passwort und Bestätigung; Anschrift, Telefon, Website freiwillig; Pflichtbestätigungen AGB/Datenschutz/Datensicherheit und freiwilliger Newsletter. Alters- und Formularprüfung, keine Übertragung oder Speicherung (`a660f84`). Bestehende Registrierung bleibt verfügbar.
- [x] 12.12.2026: Im Registrierungsprototyp den Button für bestehende Konten korrigiert: Er schließt den Entwurf und setzt den Fokus auf den vorhandenen Cloud-Login; er startet keine neue Registrierung. Live in Preview geprüft; Pages-Build [619](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/49027967606) erfolgreich.
- [x] Preview-Registrierung mit Supabase Auth verbunden: Profilfelder und Einwilligungsangaben werden nur beim Absenden in `user_metadata.mva_registration` übertragen; kein Tagebuch- oder Mediendaten-Schreibzugriff.
- [ ] Registrierung mit der bereitgestellten Testadresse und fiktiven Profildaten live durchführen; E-Mail-Bestätigung und Fehlerfälle prüfen. Die Bestätigung von AGB/Datenschutz bleibt ein echter Nutzerschritt.
- [ ] Vor Release AGB-Version veröffentlichen; Alters-/Nicknamenprüfung und Einwilligungsnachweis serverseitig absichern. Newsletter-Auslieferung ist noch nicht eingerichtet.
- [ ] Browser- und Mobiltests mit fiktiven Daten; AGB veröffentlichen und verlinken; Erforderlichkeit der Pflichtdaten prüfen.
- [ ] Serverseitige Validierung, eindeutige Nicknames, private Profildaten mit RLS, versionierte AGB-Bestätigung, E-Mail-Verifizierung und getrennte Newsletter-Einwilligung mit Double-opt-in und Widerruf umsetzen. Bestehende Konten erhalten; Cloud-Freigabe 1.4.1 bleibt vorrangig.

## Benutzersystem – Externe Anmeldung (OAuth, geplant 11.12.2026)
- [ ] Google und Facebook als optionale Anmeldewege prüfen und zunächst in Preview erproben; Apple optional als weiterer Anbieter evaluieren. E-Mail/Passwort bleibt erhalten.
- [ ] Supabase-Anbieter konfigurieren, OAuth Authorization Code mit PKCE und erlaubte Redirect-URLs prüfen; Client-Secrets niemals im öffentlichen Repository oder Browsercode hinterlegen.
- [ ] Erstregistrierung mit fehlenden Pflichtangaben, Altersprüfung, Rechtstexten und separatem freiwilligem Newsletter verbinden; Datenminimierung und Datenschutzinformationen zu Anbietern prüfen.
- [ ] Separates clientseitiges Entsperr- und Recovery-Konzept für verschlüsselte Cloud-Daten entwickeln; OAuth-Token nicht als Datenschlüssel verwenden. Bestehende Konten und Identitätsverknüpfungen gegen Doppelkonten, Datenverlust und unbefugten Zugriff absichern.
- [ ] Desktop-/Mobiltests einschließlich Abbruch, Logout, Kontowechsel, Verknüpfung und Recovery; erst nach Sicherheitsprüfung aktivieren. Ziel 1.4.2, optional früher nur bei bestandenen Prüfungen; Cloud-Freigabe 1.4.1 bleibt vorrangig.

## Cloud-Speicherung – Fortschrittsprotokoll (08.12.2026)

**Priorität Alpha 1.4.1: Dokumentationskonto sicher freigeben.** Production bleibt unverändert; die allgemeine Freigabe ist weiterhin blockiert.

### Erledigt und nachgewiesen
- [x] 08.12.2026: SQL-Testblock-Begrenzer auf Preview-main und PR #184 korrigiert (`8adb770`, `c2c4b6d`). CI-Lauf [275](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/47953247326) vollständig erfolgreich. PR #184 anschließend gemergt (`46efc9b`); enthält isolierte WebCrypto-AES-GCM-Rückführungstests mit synthetischen Testdaten. Keine Live-Supabase-Schreibzugriffe oder Production-Freigabe.
- [x] PR [#183](https://github.com/AdventureVapor/vaping-adventure-preview/pull/183) gemergt (Merge-Commit `573def6`): Abmelden vom ausdrücklichen lokalen Speicherwechsel getrennt; Cloud-Änderungen werden vor der Abmeldung bestätigt, der lokale Spielstand wird wiederhergestellt, die dauerhafte Erfolgsmeldung mit sieben Datengruppen entfällt. Sicherheitswarnungen bleiben erhalten.
- [x] Automatisierter Cloud-Regressionstest nach Anpassung der veralteten Erwartung an die Login-Meldung bestanden: [GitHub Actions 47714162764](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/47714162764).
- [x] Testkonto 2: Erstellen, Bearbeiten und Löschen eines Testeintrags durch Nutzer bestätigt; Abruf in einem privaten Browserfenster ohne vorherigen lokalen Bestand erfolgreich.
- [x] Testkonto 2: Nur-Lese-Abgleich zeigte 9 Legacy- und 10 getrennte Einträge, alle 9 ursprünglichen IDs erhalten, keine doppelten IDs oder abweichenden Felder bei gemeinsamen IDs; 3 statt 2 Sorten, 46 statt 40 XP, zusätzliche Kategorieeinstellung. Neuere Gruppen nicht durch Legacy überschreiben. 1/1 Medien bytegenau bestätigt.
- [x] Smartphone und PC zeigten denselben Bestand; ein weiterer Testeintrag wurde geräteübergreifend bestätigt (11 Einträge).
- [x] Nutzer bestätigte praktischen Abmeldetest nach PR #183 und Kontowechsel zwischen Testkonten 1 und 2; 11 Einträge in Testkonto 2 weiterhin vorhanden. Pages-Deploy-Protokoll zu #183 nicht unabhängig bestätigt.
- [x] Dokumentationskonto: Hauptversion zeigte 87 Einträge, 21 Geräte, 5 Sorten, 4 Fotos. JSON-Backup heruntergeladen (Nutzerbestätigung; Dateiinhalt nicht unabhängig geprüft).
- [x] Dokumentationskonto: Preview-Nur-Lese-Abgleich 7/7 Datengruppen vollständig identisch; 7/7 Mediendateien bytegenau bestätigt (2 PDF-Anleitungen, 1 Gerätebild, 4 Galerie-Fotos), keine fehlenden/abweichenden Referenzen und keine Schreibzugriffe.
- [x] Auth-Kontometadaten im Supabase-Dashboard geprüft: beide Freigabekennzeichen `mva_preview_runtime` und `mva_legacy_writes_blocked` fehlen. Automatisches Laden ohne Auswahlfenster allein gilt daher nicht als technischer Freigabenachweis.
- [x] Supabase-Leseprüfungen: RLS auf `public.mva_saves` aktiviert; eigene Lese-/Insert-/Update-Richtlinien vorhanden; keine benutzerdefinierten Trigger gefunden.
- [x] Nutzer führte Entzug der direkten TRUNCATE-/TRIGGER-Rechte für `anon` und `authenticated` auf `public.mva_saves` aus; anschließende Abfrage ergab keine entsprechenden direkten Grants. Effektive Rechte über Rollenvererbung und tatsächliche Schreibsperre separat prüfen.

- [x] SQL-Regressionsdatei für Legacy-Schreibschutz statisch überprüft; zwei fehlerhafte Dollar-Quote-Begrenzungen korrigiert (Commit `e7256ba`). Erneuter CI-Lauf noch nicht bestätigt; keine Änderung an Supabase.

### Prüfschritte – erledigt und offen, in Reihenfolge
- [x] SQL-Migration `202612030001_guard_mva_legacy_writes.sql` wird im CI-Lauf [282](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/47973966278) auf einer kurzlebigen PostgreSQL-Datenbank tatsächlich angewendet und getestet: gesperrtes/unmarkiertes Konto, INSERT/UPDATE/DELETE, bestehende Leserechte, veraltete JWT-Metadaten, separater RPC-Schreibweg, Entsperrung und Kontolöschung.
- [x] PR [#188](https://github.com/AdventureVapor/vaping-adventure-preview/pull/188) ergänzt den atomaren Rückschreibweg ins alte `mva_saves`-Format: Sperren aller sieben Datengruppen, exakte Revisions- und Legacy-Baseline-Prüfung, verschlüsselter v1/v2-Spielstand, serverseitige Markerrückstellung und Schutz vor veralteten Preview-Sitzungen. SQL- und Browser-Regressionen in kurzlebiger CI-Datenbank bestanden: [Run 292](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/47978800416). Nur synthetische Daten; keine Supabase-Liveänderung und keine Production-Änderung.
- [x] PR [#188](https://github.com/AdventureVapor/vaping-adventure-preview/pull/188): atomic rollback migration plus isolated SQL tests for revision guards, legacy baseline conflicts, marker reset, stale Preview sessions and legacy app write-back; all CI checks passed in [run 292](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/47978800416).
- [x] PR [#187](https://github.com/AdventureVapor/vaping-adventure-preview/pull/187) korrigiert die Abweichung zwischen CI-SQL-Test und `cloud-setup.md`: `settings` steht nun in Constraint und Schreib-RPC; der Test legt alle sieben Datengruppen an. CI [286](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/47976293924) erfolgreich. Kein Supabase-Livezugriff.
- [x] Preview v1-/v2-Spielstände erfolgreich mit den tatsächlichen `decryptCloud`-Funktionen der aktuellen Produktionsversion kreuzweise entschlüsselt; synthetische Daten, kein Live-Konto. CI [283](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/47974837057) erfolgreich. Der sichere Live-Rückführungsweg bleibt separat offen.
- [x] Dokumentationskonto am 09.12.2026 erneut nur lesend abgeglichen: 7/7 Datengruppen stimmen vollständig mit dem bisherigen Cloud-Spielstand überein; 7 Mediendateien bytegenau bestätigt; keine Schreibzugriffe.
- [x] Nutzer bestätigt am 09.12.2026 den aktuellen JSON-Backup-Download für das Dokumentationskonto.
- [x] 09.12.2026: Wiederherstellungscode des Dokumentationskontos mit dem Nur-Lese-Prüfer in Preview bestätigt (Kandidat 1). Passwort und Cloud-Spielstand unverändert; PR #189, CI und Pages-Deploy erfolgreich.
- [ ] Freigabekennzeichen gezielt und kontrolliert setzen; neuen Adapter sowie serverseitigen Schutz bestätigen. Ersten eindeutig markierten Eintrag speichern, in frischer Sitzung und auf zweitem Gerät zurücklesen.
- [x] PR [#185](https://github.com/AdventureVapor/vaping-adventure-preview/pull/185) gemergt: tatsächliche `encryptCloud`/`decryptCloud`-Funktionen aus `app.js`, v1/v2-Formate, Preview-Passwort-Hülle und `MVAEncryptedMedia` AES-GCM mit synthetischen Testdaten und In-Memory-Storage geprüft. GitHub Actions [282](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/47973966278) erfolgreich; keine Live-Supabase-Schreibzugriffe.
- [ ] Bereits vor #183 versehentlich lokal kopierte Cloud-Daten gesondert absichern; keine automatische Löschung. Bewussten lokalen Export und Fehlerfälle auf Mobilgerät weiter prüfen.
- [ ] Allgemeine Release-Freigabe und Production-Übernahme erst nach bestandenen Abschlussprüfungen und ausdrücklicher Freigabe.

## Weitere Preview-Erweiterungen (07.12.2026)

### Infoseite – Projektvorstellung
- [x] Funktionsübersicht auf zehn Kacheln erweitert, Projektgeschichte, Technik und Sprachen ergänzt (DE/EN/FR); Preview-Funktionen als solche gekennzeichnet. Leitbild bleibt unverändert.
- [ ] Live-Darstellung, Sprachwechsel und Links prüfen. Production unverändert; Cloud-Freigabe bleibt vorrangig.

### Leitbild und gesellschaftliche Werte
- [x] Bestehendes Leitbild um Gleichberechtigung und Teilhabe, Solidarität und Zusammenhalt, Schutz und Antidiskriminierung ergänzt; Selbstbestimmung vertieft. Deutsche, englische und französische Texte in der Infoseite umgesetzt.
- [ ] Live-Darstellung und Sprachwechsel prüfen; Werte bei Community-Regeln, Moderation und barrierearmer Gestaltung berücksichtigen. Production unverändert.

### Freiwillige Projektunterstützung – PayPal
- [x] PayPal-Geschäftskonto und offizieller Zahlungslink eingerichtet (Nutzerbestätigung).
- [x] Externen Zahlungslink in App-Einstellungen und Infoseite integriert (DE/EN/FR; Commits 87807c0, 6ac9f34, 6b4bd71, 74f0100); kein Zahlungs-SDK.
- [x] Zahlungsseite mit frei wählbarem Betrag, PayPal, Apple Pay sowie Debit-/Kreditkarten per Nutzerscreenshot bestätigt; erste Testzahlung über 0,01 EUR am 07.12.2026 in den Geschäftsaktivitäten sichtbar. Endgültiger Status, Gebühren und einzelne Zahlungsarten nicht separat geprüft.
- [x] Datenschutz-Arbeitsentwurf und Datensicherheitsblatt um externe Zahlungsabwicklung ergänzt.
- [ ] Live-Links und mobile Darstellung in Preview prüfen; endgültigen Zahlungsstatus und Gebühren kontrollieren.
- [ ] PayPal schriftlich um Bestätigung bitten, dass freiwillige Unterstützung der kostenlosen Informations- und Tagebuch-App mit Vaping-/Cannabisbezug zulässig ist; kein Warenverkauf. Nutzungsrichtlinie und Bedingungen der alternativen Zahlungsarten beachten. Vor öffentlicher Bewerbung klären.
- [ ] Steuerliche Einordnung und Aufbewahrungsfristen klären; Einnahmen, Gebühren und Ausgaben dokumentieren; Geschäftskonto mit Mehrfaktor-Authentifizierung absichern.
- [ ] Rechtstexte final prüfen und erst nach ausdrücklicher Freigabe in Production übernehmen.


### Kontrolliert Vapen – Schritt 5
- [x] Strategieliste A–M mit auswählbaren Kästchen, Freitextfeldern für B–H und vier eigenen Strategiefeldern bei M ergänzt; Auswahl und Texte werden im Spielstand gespeichert (DE/EN/FR).
- [ ] Darstellung, Speichern, Neuladen und Cloud-/Lokal-Regression im Browser prüfen.

### Kontrolliert Vapen – Schritt 4
- [x] Abschnitt „Konsumregeln“ mit sechs mehrzeiligen Eingabefeldern und großem Notizfeld am Ende des bestehenden Kapitels ergänzt; DE/EN/FR; Speichern über die vorhandene Datengruppe controlledVaping (Commit `4a13b5a`, Cache-Version `6f6c0d4`).
- [ ] Darstellung, Speichern, Neuladen und Cloud-/Lokal-Regression im Browser prüfen.

### Datenschutz und Datensicherheit – vor allgemeiner Veröffentlichung
- [x] [Datenschutzerklärung](datenschutz.html) als gekennzeichneten Arbeitsentwurf erstellt (Commit `48bdff8`): Verantwortlicher, Datenarten, Rechtsgrundlagen, lokale Speicherung, Cloud, sensible Angaben, Empfänger, Betroffenenrechte und Löschung.
- [x] [Datensicherheitsblatt](datensicherheit.html) erstellt (Commit `924c964`): Verschlüsselung, Schlüsselableitung, sieben Datengruppen, Wiederherstellung, Sicherheitsgrenzen und offene Prüfungen.
- [x] Beide Dokumente in App, Infoseite und Impressum verlinkt (Commits `acfca01`, `7d0461e`, `38f2134`).
- [ ] Live-Veröffentlichung, Links, mobile Darstellung und Navigation prüfen; englische und französische Fassungen ergänzen.
- [ ] Rechtsprüfung und tatsächliche Umsetzung der ausdrücklichen Einwilligung samt Widerruf für sensible Cloud-Daten; Hostingregion, Auftragsverarbeitung, Unterauftragnehmer und Drittlandtransfers klären.
- [ ] Lösch- und Aufbewahrungskonzept einschließlich Konto, Medien und Backups verifizieren; Endgerätezugriffe, externe Ressourcen, Tracking sowie Erfordernis einer Datenschutz-Folgenabschätzung und eines Datenschutzbeauftragten prüfen.
- [ ] Unabhängige Sicherheitsprüfung und organisatorische Maßnahmen dokumentieren; Nutzungsbedingungen und übrige Rechtstexte abschließen.
- [ ] Erst nach Klärung der relevanten offenen Datenschutz- und Sicherheitsfragen allgemeine Freigabe erteilen.

Die Dokumente sind keine Bestätigung der DSGVO-Konformität. Cloud-Speicherung 1.4.1 bleibt vorrangig; Production unverändert.

## Cloud-Speicherung – historischer Stand (06.12.2026)
- [x] PR #159 am 01.12.2026 gemergt (Merge-Commit `dece1cef`); der fehlende `await` bei der asynchronen Medienprüfung ist behoben. CI und Pages-Deploy dieses PRs bestanden in Run 47566675563 (Commit `708d365`).
- [x] Zuletzt erfolgreich veröffentlichte Preview-App: Commit `5acc2e9`; Pages-Deploy bestanden (GitHub Actions Run 47695544205, 06.12.2026).
- [x] PR #169 und PR #173 gemergt. PR #173 stoppt Anmeldung, Passwortwechsel und Wiederherstellung, wenn ein Konto für alte Schreibzugriffe gesperrt ist, aber der aktuelle Client den Preview-Speicher nicht unterstützt.
- [x] Isolierter Browserlauf zu Schreibsperre, Passwort-Recovery und lokaler Rücksicherung eines neueren Eintrags samt verschlüsseltem Foto bestanden; Medien wurden bytegenau zurückgelesen. PR #173 hat keine Supabase-Kontodaten geändert.
- [x] 09.12.2026: Nutzer führte eine Nur-Lese-Katalogabfrage aus. Ergebnis: 5 erwartete Objekte vorhanden — Trigger `mva_guard_data_runtime` und `mva_guard_legacy_save` sowie drei `SECURITY DEFINER`-Funktionen einschließlich `mva_restore_legacy_save`. Keine Daten geschrieben.
- [ ] Schutz- und Rollback-Verhalten mit dediziertem Preview-Testkonto prüfen; Dokumentationskonto bleibt bis dahin unverändert.
- [x] Älteres Preview-Testkonto: 9 Einträge, 22 Geräte, 2 Sorten, 1 Foto; 7/7 Gruppen Revision 1 vorhanden.
- [x] Vollständiger Nur-Lese-Inhaltsvergleich inklusive bytegenauer Medienreferenz durch Nutzer bestätigt: 7/7 identisch, 1/1 Medien, keine Schreibzugriffe (Commit 5f6e02e).
- [x] Reguläres Laden und Speichern in der Preview mit dem Adapter verbunden. Freigabe über serverseitige Supabase-Kontometadaten (`app_metadata.mva_preview_runtime: true`) für bereits migrierte, dedizierte Testkonten mit 7/7 gültigen Gruppen. Ohne Kennzeichnung bleibt der bisherige Pfad aktiv.
- [x] Revisionsgebundenes Speichern mit atomarem Batch, vollständigem Read-back und Kontowechsel-Schutz. Vor geänderten Gruppen wird eine neue AES-GCM-verschlüsselte Kopie von Ausgangs- und Zielstand lokal gespeichert und per SHA-256 zurückgelesen. Der Adapter schreibt ausschließlich in die getrennten Gruppen. Bestehende Medienreferenzen bleiben erhalten. Neue Fotos und PDFs bleiben im Pilotbetrieb eingebettet.
- [x] 7/7 Adapter-Simulationen und Chromium-Integrationstest mit simuliertem Supabase bestanden. Geprüft wurden Kontofreigabe, fehlende Gruppe, Speichern, entschlüsselbare Recovery-Kopie, Neuanmeldung und Versionskonflikt.
- [x] Älteres, bereits migriertes Testkonto serverseitig für den Preview-Speicher freigeschaltet. Die Anmeldung mit dem neuen Speicherweg wurde am PC und am Handy bestätigt.
- [x] Live-Test im Preview-Testkonto bestanden (Nutzerbestätigung). Ein neuer Tagebucheintrag war nach Ab- und Wiederanmeldung weiterhin vorhanden. Änderungen am selben Eintrag wurden nach Neuanmeldung in beiden Richtungen bestätigt (Handy → PC und PC → Handy).
- [x] Live-Test für gleichzeitiges Bearbeiten im älteren Preview-Testkonto bestanden (Nutzerbestätigung). Der PC speicherte zuerst. Beim anschließenden Speichern des veralteten Stands meldete das Handy einen Versionskonflikt. Nach Neuanmeldung am Handy war die gespeicherte PC-Änderung weiterhin vorhanden.
- [x] Aktueller Nur-Lese-Abgleich des Haupt-Testkontos abgeschlossen: 89 Einträge, 21 Geräte, 1 Sorte und 2 Fotos. Alle 7/7 Datengruppen stimmen mit dem bisherigen Spielstand überein; 2/2 Fotos bytegenau bestätigt. 0 Schreibzugriffe, 0 RPC-Aufrufe, 0 Änderungen.
- [x] Haupt-Testkonto für den neuen Preview-Speicher freigeschaltet und live geprüft: reguläre Anmeldung lud alle sieben Gruppen mit 89 Tagebucheinträgen. Beide vorhandenen Cloud-Fotos wurden in der Galerie erfolgreich entschlüsselt und angezeigt. Ein markierter technischer Testeintrag wurde gespeichert und nach erneutem Laden der Seite und Neuanmeldung im Tagebuch bestätigt (90 Einträge).
- [x] Passwortwechsel mit bekanntem Passwort für Preview-Testkonten mit Schlüsselumschlag umgesetzt. Vorhandener Datenschlüssel bleibt erhalten. Supabase Auth erhält neues Passwort und neu verschlüsselten Schlüssel gemeinsam. Browser-Simulation prüft einen abgewiesenen Versuch, den regulären Wechsel, Antwortverlust nach dem Speichern, Neuanmeldung mit neuem Passwort und Zugriff auf die frühere Recovery-Kopie.
- [x] Direkten Passwortwechsel mit bekanntem Passwort im Preview-Haupttestkonto live geprüft. Nutzerbestätigung: Anmeldung mit dem neuen Passwort in einer getrennten Sitzung erfolgreich; Cloud-Spielstand weiterhin vorhanden mit 90 Einträgen, 21 Geräten, 1 Sorte und 2 Fotos.
- [x] Wiederherstellungsdialog als dauerhaft sichtbares Formular umgesetzt; für freigegebene Preview-Konten werden Passwort und Schlüsselumschlag gemeinsam aktualisiert, ohne den alten Spielstand zu schreiben. Synthetischer Browser-Test bestätigt: falscher Code lässt das Formular offen, gültiger Code ermöglicht die Neuanmeldung und lädt die Datengruppen.
- [x] Passwort-Wiederherstellung mit einem Preview-Testkonto live geprüft; Nutzer bestätigt, dass die Anmeldung wieder funktioniert.
- [x] Neue Wiederherstellungscodes für angemeldete Preview-Testkonten umgesetzt: aktuelles Passwort bestätigen, Schlüssel mit dem vorhandenen Ciphertext validieren, neuen Recovery-Umschlag separat in Supabase-Auth-Kontometadaten speichern und zurücklesen; kein Schreibzugriff auf Tagebuch, Medien, Legacy-Spielstand oder sieben Datengruppen.
- [x] Wiederherstellungsablauf liest bei Preview-Konten den erneuerten Umschlag aus den Kontometadaten und nutzt für noch nicht erneuerte Konten den bisherigen Umschlag.
- [x] Chromium-CI: Codeerneuerung, Ablehnung des bisherigen Codes, Wiederherstellung mit dem neuen Code und erneute Anmeldung mit erhaltenen Datengruppen (GitHub Actions 47348732023).
- [x] Nutzer bestätigt: Wiederherstellungscode für Preview-Testkonto 2 erfolgreich erneuert und gesichert (04.12.2026).
- [ ] Zwei weitere Preview-Testkonten mit verlorenem Code prüfen; Nutzer prüft deren Zugang selbst.
- [ ] Ältere App-Versionen und Rückweg vor breiter Freigabe absichern.
- [x] PR #175 in Preview-`main` gemergt: beim ausdrücklichen Speicherwechsel (seit PR #183 von Abmelden getrennt) werden die sieben Cloud-Gruppen nach dem Mediendownload erneut geprüft; IndexedDB-Sicherung und bytegleicher Read-back laufen in einer Transaktion. Ändert sich der aktive Spielstand während des Schreibens, wird die Transaktion abgebrochen und die bisherige lokale Sicherung bleibt erhalten.
- [x] GitHub Actions Run 47680481057 bestanden: SQL, Browser-, Preview-Cloud-, Education- und Mobile-Liquidläufe grün.
- [x] Pages-Deploy des PR #175 erfolgreich (GitHub Actions Run 47680643621).
- [x] Manuellen Wechsel von Cloud zu lokal auf diesem PC mit Testkonto 2 erfolgreich bestätigt (Nutzerbestätigung nach JSON-Backup; lokaler Speicher wurde aktiviert).
- [ ] Manuellen Wechsel von Cloud zu lokal auf dem iPhone bestätigen; Production bleibt unverändert.
- [x] Server-Schreibsperre für den bisherigen Spielstand als opt-in SQL-Migration vorbereitet. Ein getrenntes Konto-Kennzeichen steuert die Sperre. Isolierter SQL-Test prüft alte Schreibzugriffe, Lesbarkeit, unveränderte Rechte und den neuen Speicherweg.
- [x] Isolierter Browsertest mit simulierter Schreibsperre deckt Passwortwechsel, Passwort-Wiederherstellung und lokale Sicherung mit bytegenauem Medienabgleich ab. Keine Aktivierung im geteilten Supabase-Projekt.
- [ ] Schreibsperre auf einem isolierten, nicht produktiven Testsystem zusammen mit Auth prüfen. Sichere Rückführung in das bisherige Cloud-Format und die bereits ausgelieferten älteren App-Versionen bleiben offen.
- [ ] Schreibsperre erst nach abgeschlossener Prüfung gezielt aktivieren. Preview und Hauptseite nutzen dasselbe Supabase-Projekt.
- [ ] Freigabe und Übernahme in Alpha 1.4.1 nach bestandenen Abschlusstests.


## Nächstes Ziel: Dokumentationskonto sicher auf den neuen Speicher umstellen
- [x] PR #168 in Preview übernommen; Erneuerung des Wiederherstellungscodes für Testkonto 2 live bestätigt.
- [x] 09.12.2026: Nutzer führte die Migrationen `202612030001_guard_mva_legacy_writes.sql` und `202612080001_mva_restore_legacy_save.sql` im gemeinsamen Supabase-Projekt aus; beide meldeten „Success. No rows returned“. Zu diesem Zeitpunkt waren keine Konto-Freigabemarker gesetzt.
- [x] 12.12.2026: Nur lesend verifiziert, dass `mva_preview_runtime` und `mva_legacy_writes_blocked` für das Dokumentationskonto aktiv sind. Die Marker wurden bei dieser Prüfung nicht verändert.
- [x] 12.12.2026: Markierter technischer Speichertest im Dokumentationskonto gespeichert, nach Neuladen und erneuter Anmeldung im Preview-Cloud-Tagebuch zurückgelesen. Nur die getrennten Datengruppen enthalten den neuen Eintrag; der alte Legacy-Spielstand blieb unverändert. Keine doppelten IDs.
- [x] 12.12.2026: Nur-Lese-Medienabgleich bestätigt 7/7 Dateien bytegenau; der abschließende Datengruppen-Abgleich bestätigte die bestehenden gemeinsamen Einträge und keine Feldabweichungen.
- [ ] Produktionsversion mit geprüftem Cloud-Adapter und kompatibler Schreibsperre vorbereiten; Production bleibt bis dahin unverändert.
- [ ] Dokumentationskonto unmittelbar vor der Produktionsfreigabe erneut nur lesend abgleichen und ein aktuelles JSON-Backup sicherstellen.

## Fehlerkorrektur – asynchrone Medienprüfung der Erstmigration (01.12.2026)
- [x] Ursache des erneuten Sicherheitsstopps gefunden: `MVACloudMigration.audit()` ist asynchron, wurde in der Live-Vorprüfung aber ohne `await` ausgewertet. Dadurch wurde das Promise fälschlich wie ein Audit-Ergebnis behandelt und die Meldung „keine Pfadangabe“ erzeugt.
- [x] Korrektur in isoliertem Preview-Branch: Audit-Ergebnis wird vor der Auswertung vollständig abgewartet; die bestehende Medien-Sicherheitsprüfung bleibt unverändert streng.
- [x] CI und Pages-Deploy der Korrektur abgeschlossen; der Fix ist auf `main` enthalten.
- [x] Read-only-Vorprüfung nach dem Fix wiederholt: Bestand und Medienprüfung bestätigt; danach wurde die Erstmigration separat abgeschlossen und 7/7 Gruppen sowie 1/1 Medienreferenz zurückgelesen.
- [x] Keine Supabase-Schreibzugriffe, keine Änderungen am Legacy-Spielstand, Haupttestkonto oder Production.

## Bestehendes Legacy-Konto – Read-only-Vorprüfung und sichere Erstmigration (30.11.2026)
- [x] Separate Prüfseite `tests/cloud-legacy-account-preflight.html` ergänzt und mit dem älteren Preview-Testkonto ausgeführt.
- [x] Echte Supabase-Anmeldung und Benutzeridentität bestätigt; Legacy-Spielstand erfolgreich entschlüsselt.
- [x] Bestand bestätigt: 9 Einträge, 22 Geräte, 2 Sorten, 1 Foto (29.107 Bytes); keine unbekannten Felder oder ungültigen Medien.
- [x] Alle sieben Datengruppen nur lesend geprüft: 0/7 vorhanden; Aufteilung 7/7 gültig.
- [x] Isolierter Erstmigrations-Simulator mit synthetischen Adaptern: 13/13 Szenarien bestanden.
- [x] Runbook erstellt und über PR #154 in Preview-`main` gemergt.
- [x] Ausdrückliche Nutzerfreigabe für echte Schreibzugriffe auf genau dieses ältere Preview-Testkonto am 30.11.2026 eingeholt.
- [x] Zweistufige Live-Ausführungsseite `tests/cloud-legacy-account-migration.html` ergänzt und über PR #155 in Preview-`main` gemergt.
- [x] Live-Seiten-Smoke-Test ohne Zugangsdaten und ohne Cloud-Schreibzugriffe sowie die vollständige CI-Prüfung bestanden.
- [x] Nutzer führte die echte Migration nach erneuter Read-only-Vorprüfung im Preview-Browser aus.
- [x] Vollständiger Read-back aller sieben Gruppen (Revision 1) und Byteprüfung des Fotos dokumentiert; der aktuelle Laufzeit- und Kontotest ist im oberen Abschlussabschnitt zusammengefasst.

**Historischer Sicherheitsstand (30.11.2026):** Vorbereitung, CI und Smoke-Tests änderten keine Supabase-Daten. Die später ausdrücklich freigegebene Erstmigration wurde abgeschlossen und read-back-geprüft. Haupttestkonto und Production blieben bei dieser Migration unangetastet; Production bleibt unverändert.

**Arbeitsstand:** Preview – Entwicklung 1.4.1/1.4.2 und technische Stabilisierung  
**Aktive Entwicklungsumgebung:** Preview  
**Produktivversion:** bleibt bis zur abgeschlossenen Qualitätssicherung unverändert.

Diese Roadmap dokumentiert umgesetzte und vom Nutzer bestätigte Funktionen sowie noch offene Prüfungen. Ein Häkchen bedeutet, dass die Funktion umgesetzt und – soweit sinnvoll – erfolgreich geprüft wurde.

## Versionsübersicht – Stand 07.12.2026

| Version | Status | Kurzüberblick |
|---|---|---|
| **Alpha 1.3** | Entwicklung und wesentliche Praxistests erledigt; finale Release-/Sicherheitsfreigabe offen | Registrierung, Login, verschlüsselte Cloud, geräteübergreifende Synchronisierung, CSV/JSON-Backup, Geräte und Galerie umgesetzt und weitgehend praktisch bestätigt. Produktion bleibt gesperrt, bis letzte Sicherheitsprüfung und ausdrückliche Freigabe abgeschlossen sind. |
| **1.4.1** | In Preview; Cloud-Speicherung für freigeschaltete Testkonten angebunden, allgemeine Freigabe blockiert | Oberfläche, Inhalte und Community-Funktionen; neue Cloud-Datengruppen nur für markierte Testkonten aktiv. Freigabe erst nach geprüftem Rückweg, Kompatibilität älterer App-Versionen, Speicher-Regression und ausdrücklicher Freigabe. |
| **1.4.2** | In Entwicklung | Kontrolliert Vapen, Vape-Akademie, PWA, weitere Einstellungen sowie sichere Cloud-Datengruppen-/Medienmigration. Umfangreiche Live- und Regressionstests sind offen. |
| **1.5** | Geplant | Google-Anmeldung, erweiterte Benutzerprofile und Kontoverknüpfung. |
| **1.6** | Teilweise in Preview umgesetzt | Forum-Grundlage mit Themen, moderierten Antworten und mehrsprachiger Oberfläche ist vorhanden; Moderation, Sichtbarkeitstests und weitere Community-Funktionen sind offen. |
| **1.7** | Geplant | Erweiterte SEO, öffentliche Projektseiten und mehrsprachige Auffindbarkeit; SEO-Grundausstattung auf 1.4.1 vorgezogen. |

**Wichtig:** „Umgesetzt“ bedeutet nicht automatisch „produktionsreif“. Alle Änderungen bleiben in Preview, bis die jeweilige QA abgeschlossen und die Produktionsübernahme ausdrücklich freigegeben wurde.

## Fotos-Datengruppe – gezielte Nur-Lese-Diagnose (29.11.2026)- [x] Separate Preview-Prüfseite ergänzt: Legacy-Feld `photos` wird entschlüsselt und direkt mit der entschlüsselten Cloud-Datengruppe verglichen.
- [x] Unterschiede werden datensparsam ausschließlich als Feldpfade, Datentypen und Größen ausgegeben; Bilddaten, URLs, Dateinamen und Inhalte bleiben verborgen.
- [x] Ausschließlich Authentifizierung und SELECT-Abfragen; keine Schreib-, RPC-, Upload-, Lösch-, Migrations- oder Reparaturaktionen.
- [ ] Diagnose mit dem Preview-Testkonto ausführen und die gemeldeten Feldpfade auswerten.
- [ ] Erst nach Ursachenklärung und erneuter erfolgreicher Nur-Lese-Prüfung weitere Schritte erwägen. Normale App-Speicherung und Production bleiben unverändert.

## Cloud-Speicherung – atomare Migrationsvorbereitung (28.11.2026)
- [x] Isolierte Live-Prüfseite vorbereitet: echte Supabase-Anmeldung, Legacy-SELECT, sieben `mva_data`-SELECTs und entschlüsselter Vergleich; keine Schreib-/RPC-Aufrufe. Live-Ausführung im Preview-Testkonto steht noch aus.

- [x] Nachweis erbracht: sieben vorhandene Medienreferenzen wurden vom Nutzer bytegenau bestätigt (2 PDF-Anleitungen, 1 Gerätebild, 4 Galerie-Fotos); keine Referenz fehlt oder weicht ab.
- [x] Legacy-Feldalias `Fotos` wird bei der Aufteilung sicher auf `photos` abgebildet; falls beide Felder vorhanden und unterschiedlich sind, stoppt die Migration.
- [x] Bereits vorhandene, bytegenau bestätigte Medienreferenzen können ohne erneuten Upload in eine unveränderte Migrationskopie übernommen werden.
- [x] Migrationsprüfung stoppt bei abweichenden/nicht abrufbaren Medien oder einer gemischten, noch nicht gezielt unterstützten Referenzlage.
- [x] Fehlende Datengruppen werden über einen neuen atomaren Batch-RPC als eine Datenbanktransaktion geschrieben; ein Teilpaket kann nicht unbemerkt stehen bleiben.
- [x] Neue SQL-Funktion `mva_write_data_batch` im Supabase-Projekt eingerichtet; Berechtigungen geprüft: `authenticated` darf ausführen, `anon` nicht; Funktion läuft als Security Invoker.
- [x] Isolierter Supabase-Live-Konflikt-/Rollback-Test im Preview-Testkonto bestanden: absichtlich veraltete Revision löste `MVA_REVISION_CONFLICT` aus; beide Gruppen blieben in Revision und Inhalt unverändert (keine Teilübernahme).
- [x] Supabase-Live-Timeout-Test im Preview-Testkonto bestanden: nach erfolgreichem Batch-Commit wurde ein Antwortabbruch simuliert; die App bestätigte beide Gruppen durch erneutes Lesen/Entschlüsseln (Revision 1 → 2, Inhalte unverändert).
- [x] Live-Migrationsprobe im angemeldeten Preview-Testkonto mit aktuellem JSON-Backup erfolgreich: alle sieben Datengruppen geschrieben, erneut gelesen und entschlüsselt; vollständige Übereinstimmung mit dem bisherigen Cloud-Spielstand bestätigt.
- [x] Legacy-Sicherung blieb bei der Live-Migrationsprobe unverändert.
- [x] Beide im Testkonto eingebetteten Fotos nach der Migration bytegenau bestätigt; keine fehlenden, abweichenden oder nicht abrufbaren Referenzen.
- [x] Tagebuchprüfung: 89 von 89 Einträgen bereits vorhanden; es wurde nichts ergänzt.
- [x] XP-Prüfung: beide Spielstände enthielten bereits 37 XP; es wurde nichts geändert.
- [x] Read-only-Vorprüfung für die spätere reguläre Gruppensynchronisierung ergänzt (`cloud-sync-preflight.js`): vergleicht zuerst alle sieben Gruppen mit dem Legacy-Bestand und bereitet ausschließlich geänderte Gruppen samt erwarteter Revision vor; bei fehlenden oder abweichenden Gruppen wird sicher gestoppt.
- [x] Neue Vorprüfung im isolierten Browser-Test ausgeführt: alle 22 simulierten Tests bestanden; der neue Test bestätigt exakten Legacy-Abgleich, Vorbereitung geänderter Gruppen mit erwarteten Revisionen und sicheren Stopp bei Abweichungen – ohne Schreibzugriff.
- [ ] Als nächsten Schritt die kontrollierte Schreib-/Rückfallkoordination entwickeln; normale App-Speichervorgänge bleiben bis dahin auf dem bisherigen Speicherweg.
- [ ] Normale App-Schreibvorgänge und Synchronisierung über die neue Gruppenstruktur weiterhin separat testen; bis dahin bleibt der bisherige Speicherweg aktiv.

**Grenze:** Diese Änderung verbindet die regulären App-Speichervorgänge noch nicht mit den getrennten Gruppen. Sie verbessert zunächst ausschließlich die Sicherheit der ausdrücklichen Migration. Kein Live-Datenbankzugriff und keine Änderung an Nutzerdaten durch diese Codeänderung.

## Education – Nikotin verstehen

- [x] Deutsch: zwölf bebilderte Lerntafeln mit Fortschrittsanzeige, Navigation und anschließendem Wissenstest mit zehn Fragen. Kurs-ID und bisherige Ergebnisse bleiben erhalten.

## Education – Liquid-Rechenkurs

- [x] Deutsch: 12 Lerntafeln, 15 Wissensfragen und lokaler Prozent-/Verhältnisrechner mit neutralen Übungswerten. Keine Werbung oder Nikotindosierung. Bestehende Kurs-ID, Fortschritte sowie englischer und französischer Kurs bleiben erhalten.
- [x] Der Rechner rechnet bei bereits geladener App auch ohne Verbindung; kein vollständiger Offline-Start der App.

## Neue Education-Erweiterung – Cannabis-Teillegalisierung

- [x] Eingebettete Tafeln zeigen nur die App-Navigation; der Footer der eigenständigen Ausstellung bleibt in den Originaldateien erhalten.
- [x] Das DHV-Logo der App ist eingebettet und benötigt bei geladener App keine Internetverbindung. Keine Änderung an der Offline-Verfügbarkeit der Cloud oder noch nicht geladener Tafeln.

**Ziel:** Die Ausstellung „Das Kleingedruckte der Cannabis-Teillegalisierung“ als eigenständigen 18-teiligen Kurs in My Vaping Education integrieren.

- [x] Originalordner `websitecang` mit Startseite und 18 Originaltafeln in Preview bereitgestellt; Produktion bleibt unverändert
- [x] Eigenständigen Education-Kurs mit 18 Lektionen ergänzt; jede Lektion öffnet die zugehörige Originaltafel vollständig und im unveränderten Wortlaut
- [x] Kurs öffnet direkt im Hauptbereich rechts neben der Navigation – kein separates Fenster oder Modal
- [x] Pro Seite wird genau eine Originaltafel angezeigt; Vor-/Zurück-Navigation und Fortschrittsanzeige integriert
- [x] Originaltexte und Inhalte bleiben erhalten, die Gestaltung nutzt die jeweils in Einstellungen gewählte App-Farbpalette
- [x] Abschlusstest mit 18 Fragen erstellt; Bestehensgrenze 80 % (mindestens 15 richtige Antworten), Ergebnis und Kursfortschritt werden über das bestehende Education-System gespeichert
- [x] Hinweis auf den in der Ausstellung genannten Rechtsstand 03.10.2026 und auf die Notwendigkeit der Prüfung aktueller amtlicher Vorschriften ergänzt
- [x] Fehlerhafte Education-Navigation behoben: Link im linken Menü öffnet den Kurs wieder (PR #114)
- [x] Kursansicht im Hauptbereich integriert; jeweils eine Originaltafel mit Vor-/Zurück-Navigation, Fortschritt und Quiz (PR #115)
- [x] Unterschiedliche HTML-Strukturen der Tafeln 1–4 und 5–18 berücksichtigt; alle Tafeln werden über `article.tafel` oder `section.tafel` erkannt (PR #117)
- [ ] Kurs auf Desktop und iPhone praktisch prüfen: alle 18 Tafeln öffnen, Inhalte/Navigation kontrollieren, Quiz vollständig absolvieren und Ergebnis/Fortschritt prüfen
- [ ] Rechtsstand und alle gesetzlichen Aussagen vor einer späteren Veröffentlichung nochmals anhand amtlicher Quellen überprüfen



## Version 1.6 – My Vaping Adventure Forum

**Ziel:** Das Forum beginnt bewusst klein und wird in überschaubaren Schritten erweitert.

- [x] Erste Forum-Oberfläche in Preview vorbereitet: drei Startbereiche, öffentliche Themenübersicht und Formular für angemeldete Cloud-Mitglieder
- [x] Neue Themen werden mit Status „pending“ eingereicht und erst nach Moderationsfreigabe veröffentlicht
- [x] Deutsch, Englisch und Französisch sowie responsive Grundgestaltung ergänzt
- [x] Supabase-Datenbankschema und Row Level Security mit der SQL-Migration eingerichtet; Ausführung im Supabase SQL Editor vom Nutzer mit „Success. No rows returned“ bestätigt
- [x] Erste Forum-Oberfläche in Preview vom Nutzer aufgerufen und grundsätzlich als funktionierend bestätigt
- [ ] Moderation und Sichtbarkeit nach Freigabe praktisch testen
- [x] Themen-Detailansicht und Antwortfunktion ergänzt; Antworten werden ebenfalls zunächst moderiert
- [ ] Freiwillige Profilbilder und öffentliche Profilangaben anbinden
- [ ] Moderationsoberfläche für Moderatoren ergänzen; bis dahin Freigabe über Supabase-Dashboard
- [ ] Eigene Beiträge bearbeiten/löschen, Suche, Reaktionen, Benachrichtigungen und private Nachrichten erst in späteren Ausbaustufen prüfen

## Releaseplanung Version 1.4

Version 1.4 wird in zwei kleinere Produktionsschritte aufgeteilt. Beide Releases werden ausschließlich in Preview vorbereitet, getestet und erst nach ausdrücklicher Freigabe in Produktion übernommen.

### Version 1.4.1 – Oberfläche, Inhalte, E-Mail-Grundlage und Startanimation

**Release-Blocker – Cloud-Speicherung und Datensicherheit (höchste Priorität)**

Die getrennte Cloud-Speicherung ist in Preview inzwischen an den regulären Lade- und Speicherablauf angebunden, aber ausschließlich für bereits migrierte, dedizierte Testkonten mit serverseitigem Kennzeichen. Andere Konten nutzen weiterhin den bisherigen Speicherweg. Die Produktionsversion ist unverändert. Eine allgemeine Freigabe bleibt blockiert, bis Rückweg, ältere App-Versionen und der gemeinsame Supabase-Rollout abgesichert sind.

- [x] Reguläres Laden und Speichern aller sieben Datengruppen für freigeschaltete Preview-Testkonten verbunden; Konten ohne Kennzeichen bleiben auf dem bisherigen Speicherweg.
- [x] Revisionsgebundenes atomisches Speichern mit Vorprüfung, Kontowechsel-Schutz und vollständigem Read-back umgesetzt.
- [x] Vor jeder geänderten Cloud-Gruppe wird eine lokal gespeicherte und per SHA-256 zurückgelesene AES-GCM-Recovery-Kopie verlangt; ein fehlgeschlagenes Backup stoppt den Schreibvorgang.
- [x] Live-Speicherung und Neuanmeldung auf freigeschalteten Preview-Testkonten bestätigt; Änderungen zwischen PC und Handy wurden nach erneutem Laden wiedergefunden.
- [x] Gleichzeitiges Bearbeiten mit veralteter Revision getestet: Der Versionskonflikt stoppte das zweite Schreiben, der zuerst gespeicherte Stand blieb erhalten.
- [x] Haupt-Testkonto vor der Freischaltung nur lesend abgeglichen: 7/7 Gruppen und beide Fotos stimmten bytegenau; anschließend freigeschaltetes Konto im Preview geladen und ein markierter Testeintrag nach Neuanmeldung bestätigt.
- [x] PR #175 schützt die lokale Rücksicherung beim ausdrücklichen Speicherwechsel (seit PR #183 von Abmelden getrennt) durch erneute Cloud-Prüfung, transaktionales IndexedDB-Schreiben und bytegleichen Read-back.
- [x] SQL- und Browser-Simulationen für Schreibsperre, Passwortwechsel/-wiederherstellung und Recovery bestanden; die SQL-Schreibsperre wurde im gemeinsamen Supabase-Projekt nicht aktiviert.
- [ ] Lokalen Speicherwechsel auf PC und Handy manuell bestätigen.
- [ ] Zugang und Wiederherstellungscodes der zwei weiteren Preview-Testkonten prüfen; Nutzer prüft den Zugang.
- [ ] Ältere App-Versionen und einen sicheren Rückweg mit neueren Einträgen und Medien auf einem isolierten, nicht produktiven System prüfen.
- [ ] Erst nach den isolierten Prüfungen über eine gezielte Schreibsperre entscheiden. Preview und Production verwenden dasselbe Supabase-Projekt.
- [ ] Abschließende Speicher-Regression auf Desktop und iPhone durchführen und Ergebnisse dokumentieren.
- [ ] Produktionsübernahme erst nach vollständiger QA und ausdrücklicher Freigabe.

**Wichtig:** Die neue Speicherung läuft derzeit nur für markierte Preview-Testkonten. Die globale Schreibsperre ist aus; für übrige Konten bleibt der bisherige Speicherweg aktiv. Keine automatische Rückschreibung oder Löschung.

**Ziel:** Die bereits weitgehend umgesetzten Funktionen bündeln, die wichtigsten offenen Praxistests abschließen und einen überschaubaren ersten 1.4-Release veröffentlichungsfähig machen.

- [x] Zehn Designs (Original, Forest & Nature, Ocean Blue, Sunset, Midnight, Sakura, Graphite, Lavender, Desert und Aurora), responsive Oberflächenverbesserungen und französische App-Sprache in Preview umgesetzt
- [x] Gästebuch mit Einreichung und Moderationsablauf in Preview umgesetzt
- [x] Mehrsprachigen festen Willkommenstext für das Gästebuch (Deutsch, Englisch und Französisch) ergänzt und in Preview `main` gemergt (PR #108); vorhandene Gästebucheinträge bleiben unverändert
- [x] Vaporizer-Füllungsart im Tagebuchformular „Eintrag erstellen“ und „Eintrag bearbeiten“ als zweigeteilten Umschalter „Med. Cannabis“ / „Kräuter“ umgesetzt und in Preview `main` gemergt (PR #109); bestehende Material-/Sortenlogik bleibt erhalten
- [ ] Umschalter auf iPhone und Desktop praktisch testen: Auswahl beim Erstellen speichern, beim Bearbeiten korrekt wiederherstellen und zwischen beiden Füllungsarten wechseln
- [x] Kräutervorschläge im Tagebuchformular alphabetisch nach deutschem Pflanzennamen sortieren und dynamische Präfix-Vorschläge direkt unter dem Eingabefeld anzeigen (z. B. „M“ → alle M-Kräuter, „Mi“ → nur Mi-Kräuter, „Min“ → nur Min-Kräuter); Auswahl per Antippen; in Preview `main` gemergt (PR #110)
- [x] Tabellenanzeige „Pflanzen & Kräuter“ nach deutschem Pflanzennamen sortieren (PR #111)
- [x] Quelldaten `plant-catalog.js` selbst alphabetisch nach der ersten Spalte sortieren, damit die Reihenfolge unabhängig von der Anzeige stimmt; in Preview `main` gemergt (PR #112)
- [ ] Kräutervorschläge auf iPhone und Desktop praktisch testen: alphabetische Reihenfolge, Filterung bei mehreren eingegebenen Buchstaben und Übernahme per Antippen
- [x] Lernkurse und mehrsprachige Kursinhalte in Preview ergänzt
- [x] Originalfassung „My Vaping Education – Grundlagen“ mit sieben ausführlichen Lektionen, technischen SVG-Illustrationen, Tabellen und zehn Quizfragen in Preview integriert; bestehende Kurs-ID und gespeicherte Fortschritte bleiben erhalten
- [x] Kontaktbereich und mehrsprachiges Kontaktformular als `mailto:`-Basisversion umgesetzt
- [x] Dunkelgrünes zentrales E-Mail-Design und drei deutsche Supabase-Auth-Vorlagen erstellt
- [x] Alle drei Vorlagen im Supabase-Dashboard eingefügt, Vorschau kontrolliert und gespeichert (Nutzerbestätigung)
- [x] Bereich „Kontrolliert Vapen“ mit Zielsetzung, Erklärung, 12-Schritte-Übersicht und Navigation zu zwölf zunächst bewusst leeren Einzelseiten in Preview umgesetzt; Nutzer hat die Navigation erfolgreich bestätigt
- [ ] Eigenständiges Education-Symbol im Stil des offiziellen App-Logos gestalten: Universität-/Campus-Motiv mit Universitätsmütze, einer vapenden Person und dem Schriftzug „My Vaping Education“; als Symbol für den Education-Bereich in Version 1.4.1 vorbereiten
- [ ] Absendername, Absenderadresse und SMTP-Zustellung für die gestalteten Auth-Mails abschließend konfigurieren bzw. prüfen
- [ ] Registrierung, Passwort-Reset und E-Mail-Änderung mit Testkonten vollständig durchtesten
- [ ] **Social Login:** Anmeldung zusätzlich mit Google-Konto und Facebook-Konto über Supabase Auth ermöglichen; Provider-Zugangsdaten, OAuth-Redirect-URLs und Rückkehr in die App konfigurieren; bestehende E-Mail-/Passwort-Anmeldung beibehalten
- [ ] Google- und Facebook-Anmeldung mit Testkonten auf Desktop und iPhone prüfen; sicherstellen, dass bestehende Benutzerkonten und die benutzergebundene Cloud-Datentrennung erhalten bleiben
- [x] Registrierungs-/Confirm-Mail in der Vorschau geprüft: Gestaltung korrekt, offizielles Logo wird angezeigt (Nutzerbestätigung)
- [ ] E-Mail-Darstellung/Zustellung in Gmail, Apple Mail und Outlook prüfen
- [ ] Kontaktformular auf Windows-PC und iPhone praktisch testen
- [ ] Kurse, Quiz, Fortschrittsspeicherung und Sprachwechsel in DE/EN/FR auf PC und iPhone testen
- [ ] Gästebuch einschließlich Moderations- und Löschablauf abschließend testen
- [ ] Vollständige Sprachprüfung und Regressionstests für die in 1.4.1 enthaltenen Änderungen durchführen
- [ ] Vollständigen automatisierten Secret-Scan des gesamten Git-Verlaufs und Prüfung externer Deployment-Einstellungen durchführen
- [x] Bestehende GIF-Startanimation in Preview eingebunden und an den Login-Ablauf gekoppelt (vollständiger Praxistest noch offen)
- [ ] „The First Puff“ als flüssige, hochwertige Video-/WebM-Animation weiterentwickeln; ursprüngliche Bildfolge, Logo, Landschaft und Dramaturgie unverändert beibehalten – kein neues Design und keine GIF-Ausgabe:
  - [ ] Offizielles Logo wird auf schwarzem Hintergrund eingeblendet
  - [ ] Kamera zoomt in die Landschaft innerhalb des Logos
  - [ ] In der Landschaft sieht man eine Person, die am Vaporizer zieht und sichtbar ausatmet
  - [ ] Der Dampf zieht aus der Logo-Landschaft heraus in den schwarzen Bildschirmbereich
  - [ ] Der Dampf verwirbelt sich und formt den Schriftzug „Your Sessions, Your Devices, Your Adventure“
  - [ ] Der Schriftzug löst sich wieder in Dampf auf; daraus entsteht „My Vaping Adventure“
  - [ ] Übergang von der Animation zur App-Startseite
  - [ ] Bewegungsablauf anhand der eingesendeten Originalanimation abstimmen und die vorhandene Szene flüssiger ausarbeiten; keine abweichenden Stilvarianten erfinden
  - [ ] Für Windows-PC und iPhone optimieren; Animation überspringbar machen
  - [ ] Betriebssystemeinstellung „Bewegung reduzieren“ berücksichtigen und eine reduzierte Alternative anbieten
  - [ ] Logo-Datei mit transparentem Hintergrund/Alpha-Kanal vorbereiten
- [ ] Technische Vorbereitungen für Benutzerprofile in Preview:
  - [ ] Bestehende Supabase-Auth- und Benutzer-ID-Struktur auf Erweiterbarkeit prüfen
  - [ ] Datenmodell für private Kontodaten und später freiwillig öffentliche Profilangaben entwerfen
  - [ ] Profil-Datensatz eindeutig über die Auth-Benutzer-ID zuordnen
  - [ ] RLS-Konzept festlegen, sodass private Profildaten ausschließlich vom jeweiligen Nutzer gelesen und geändert werden können
  - [ ] Trennung zwischen privatem Profil und später öffentlich sichtbarem Profilbereich dokumentieren
  - [ ] Keine öffentlichen Profilfelder oder zusätzlichen personenbezogenen Angaben ohne spätere bewusste Entscheidung aktivieren
  - [ ] Bestehende Konten, Tagebücher und Cloud-Spielstände durch die Vorbereitungen unverändert lassen
- [x] Geräte-Bedienungsanleitungen: pro Gerät eine PDF (max. 3 MB) hinzufügen, austauschen oder entfernen können; anklickbarer PDF-Link direkt unter der jeweiligen Gerätekarte
- [x] PDF-Bedienungsanleitung im integrierten Ansichtsfenster öffnen; PDF.js-Seitenrendering, Scrollbereich sowie „Zurück“-/„Weiter“-Schaltflächen mit Seitenzähler und Pfeiltasten-Navigation umgesetzt und vom Nutzer erfolgreich getestet
- [ ] PDF-Anleitungen in lokalem Spielstand, verschlüsselter Cloud-Synchronisierung sowie JSON-Backup berücksichtigen und Größen-/Speichergrenzen testen
- [ ] Abschließende 1.4.1-Regression: Login, Tagebuch, Geräte, Galerie, Cloud-Synchronisierung, Backups und Sprachwechsel prüfen
- [ ] Produktionsübernahme von 1.4.1 erst nach abgeschlossener QA und ausdrücklicher Freigabe

### Release-Stabilisierung – zuletzt in Preview auf `main` integriert

- [x] Zehn Theme-Optionen einschließlich dynamischer Auswahl und einheitlicher Farb-/Komponentenstile integriert (PR #94); iPhone-/Desktop-Praxistest bleibt offen
- [x] Fehler- und Warnmeldungen bleiben bis zum manuellen Schließen sichtbar; Erfolgsmeldungen schließen weiterhin automatisch (PR #95)
- [x] Diagnose beim Wechsel von Cloud- zu lokalem Speicher um konkrete Fehlerstufe, Browserfehler und – soweit verfügbar – Sicherungsgröße ergänzt (PR #96)
- [ ] Nach Deployment prüfen, dass Preview die aktuellen Änderungen aus `main` lädt und keine veralteten Assets aus dem Cache verwendet
- [ ] Neue Fehlerdiagnose mit dem vorhandenen großen Cloud-Spielstand praktisch prüfen; keine Daten löschen und keinen Speicherwechsel erzwingen
- [ ] Die letzten Änderungen automatisiert und manuell auf iPhone und Desktop regressionsprüfen

### Version 1.4.2 – weitere Funktionen und Ausbau

**Ziel:** Die größeren noch offenen Funktionspakete nach dem 1.4.1-Release fertigstellen.

- [ ] Bereich „Kontrolliertes Vapen“ funktional entwickeln (Wochenziele, Fortschritt, Auswertung, datensparsame Speicherung und Übersetzungen)
  - [x] **Phase 1 – Grundlagen und Programmstruktur:** Zielsetzungskasten und Erklärung „Was ist Kontrolliertes Vapen?“ mit Erläuterungen zu Tages-/Wochenhöchstmenge, vapefreien Tagen und persönlichen Regeln umgesetzt
  - [x] 12-Schritte-Programm mit Grundlagenkarte, zwölf nummerierten Schritten sowie den Bereichen „Nach Ende“ und „Nach Bedarf“ in der Übersicht umgesetzt
  - [x] Für alle zwölf Schritte eigene, verlinkte Seiten angelegt; zunächst jeweils nur Überschrift und Navigation zur Übersicht sowie zum vorherigen/nächsten Schritt
  - [x] Deutsche, englische und französische Texte für Grundlagen, Übersicht und Schritt-Navigation ergänzt
  - [x] Nutzerprüfung der neuen Schrittseiten und Navigation erfolgreich bestätigt
  - [x] Schritt 2 „Pro / Kontra Veränderung“ um eine bearbeitbare Vierfeldertafel ergänzt: Vorteil/Nachteil × Weiterkonsumieren/Konsum ändern; vier Textfelder werden im Spielstand gespeichert und können später geändert und erneut gespeichert werden (DE/EN/FR)
  - [x] Schritt 8 „Freizeit genießen“ um vier frei bearbeitbare eigene Freizeitaktivitäten ergänzt; Eingaben werden gespeichert und beim erneuten Öffnen wieder angezeigt (PR #117)
  - [x] Deutsch, Englisch und Französisch sowie responsive Darstellung ergänzt
- [ ] **Phase 2 – individuelle Wochenziele und Selbstbewertung (Konzept des Nutzers)**
    - [ ] In „Einstellungen → Kontrolliert vapen“ die Konsumkategorien per Checkbox einzeln aktivieren/einblenden oder ausblenden: Vaporizer, E-Zigarette, Tabakheater, Zigarette, Joint und Bong
    - [ ] Für jede aktivierte Kategorie eigene Wochenziele konfigurierbar machen:
      - [ ] Maximale Anzahl Sessions pro Tag (Eingabefeld)
      - [ ] Maximaler Gesamtkonsum pro Woche (Eingabefeld; Einheit passend zu den erfassten Tagebuchdaten festlegen)
      - [ ] Ziel für die Anzahl konsumfreier Tage pro Woche (Eingabefeld)
    - [ ] In der Wochenübersicht je Kategorie eine Tages-Tabelle mit Ist-Werten und Tagesziel anzeigen
    - [ ] Unter der Tages-Tabelle eine Ampel ausgeben: Grün, wenn das tägliche Session-Limit eingehalten wurde; Rot, wenn es überschritten wurde
    - [ ] Wochenziele je Kategorie auswerten:
      - [ ] Anzahl der Tage, an denen das Tageslimit eingehalten wurde, als X/7 anzeigen
      - [ ] Wochen-Gesamtkonsum mit dem festgelegten Maximalziel vergleichen und Zielerreichung mit Ja-/Nein-Symbol (Smiley) darstellen
      - [ ] Tatsächliche Anzahl konsumfreier Tage, das festgelegte Tagesziel und dessen Erreichung (Ja/Nein) anzeigen
    - [ ] Pro Kategorie eine wöchentliche Selbsteinschätzung anbieten: sieben auswählbare Stufen von sehr zufrieden (Smiley 1) bis sehr unzufrieden (Smiley 7)
    - [ ] Ziele und Selbsteinschätzung je Kategorie und Kalenderwoche speichern; beim Wechsel der Woche frühere Werte unverändert wieder anzeigen
    - [ ] Auswertung ausschließlich aus den zugehörigen Tagebucheinträgen berechnen; fehlende oder unvollständige Mengenangaben transparent kennzeichnen und nicht als Nullverbrauch ausgeben
    - [ ] Ausgeblendete Kategorien aus der aktuellen Eingabe/Übersicht ausblenden, aber historische Tagebucheinträge und bisherige Wochenwerte nicht löschen
    - [ ] Einstellungen, Eingabefelder, Ampeln, Wochenziele und Smiley-Skala in Deutsch, Englisch und Französisch übersetzen
    - [ ] Bedienung, Speicherung, Wochenwechsel und Berechnung auf Desktop und iPhone testen
  - [x] Wochen-Navigation in „Woche auswählen“: Pfeil links für Vorwoche und Pfeil rechts für Folgewoche; automatische Aktualisierung der Wochenauswertung in Preview umgesetzt
  - [ ] Pfeilnavigation auf iPhone und Desktop praktisch testen; Wochenwechsel und berechnete Tagebuchwerte gegenprüfen
- [ ] Vape-Akademie mit sieben Lernleveln, Kursquoten, Leveltests und Freischaltlogik umsetzen- [ ] Bestehende Kursfortschritte bei Einführung der Akademie erhalten und sicher migrieren
- [ ] Akademie-Fortschritt und Freischaltlogik mit mehreren Testkonten und geräteübergreifender Synchronisierung prüfen
- [x] Zentrales Einstellungsmenü in Preview als eigene Seite sowie über Desktop-Navigation und „Mehr“ erreichbar umgesetzt
  - [x] Vaping-Konfiguration mit sechs Kategorien: Vaporizer, E-Zigarette, Tabakheater, Zigarette, Joint und Bong
  - [x] Deaktivierte Kategorien aus neuen Tagebucheinträgen und der Kontrolliert-Vapen-Auswertung ausblenden; bestehende und historische Einträge bleiben erhalten
  - [x] Sprache Deutsch/Englisch/Französisch direkt in den Einstellungen auswählbar
  - [x] Design-Auswahl über den vorhandenen Theme-Picker zentral erreichbar
  - [x] Startanimation per Einstellung ein- und ausschaltbar; Betriebssystem-Einstellung „Bewegung reduzieren“ wird zusätzlich berücksichtigt
  - [x] Anmeldung/Konto und Profil-/Datenübersicht mit Status, E-Mail-Adresse, Datensatzanzahlen und direktem Weg zu „Speicher & Backup“
  - [x] Vaping-Kategorie-Einstellungen werden als kleine Konfiguration im Spielstand gespeichert und mit dem verschlüsselten Cloud-Spielstand synchronisiert
  - [ ] Desktop-/iPhone-Praxistest für alle Einstellungen, Neuladen, Sprachwechsel und Cloud-Synchronisierung
  - [ ] Profil: Nickname/Anzeigename bearbeiten und E-Mail-Änderung mit sicherem Bestätigungsablauf direkt im Einstellungsbereich ermöglichen; bestehende Kontoverwaltung ist derzeit über „Speicher & Backup“ erreichbar
  - [ ] Prüfen, ob Sprache, Design und Animationspräferenz optional geräteübergreifend synchronisiert werden sollen; derzeit sind diese Anzeigepräferenzen lokal auf dem jeweiligen Gerät gespeichert
- [ ] Tagebuch-Kategorien um „Zigarette“ erweitern – zusätzlich zu Vaporizer, E-Zigarette und Tabakerhitzer
  - [ ] Kategorie „Zigarette“ ausschließlich Nutzern anzeigen, die das Zigarettenrauchen in den Einstellungen ausdrücklich aktiviert haben
  - [ ] Wenn „Zigaretten rauchen“ in den Einstellungen nicht aktiviert ist, darf „☠️ Zigarette“ weder in der Kategorienauswahl noch an anderen Stellen der Tagebuch-Erfassung auftauchen
  - [ ] In den Einstellungen einen eigenen Bereich „Konsumarten“ vorsehen: Nutzer können angeben, ob sie vapen und/oder Zigaretten rauchen
  - [ ] Bei aktiviertem Vaping auswählen können, welche Arten genutzt werden (Vaporizer, E-Zigarette und/oder Tabakerhitzer)
  - [ ] Das Rauchen von Zigaretten unabhängig von den Vaping-Arten separat aktivieren/deaktivieren können
  - [ ] Bei Aktivierung des Zigarettenrauchens die Kategorie „☠️ Zigarette“ in der Tagebuchauswahl einblenden; bei Deaktivierung ausblenden
  - [ ] Hilfebibliothek erweitern: erklären, wo die Konsumarten eingestellt werden, wie „Zigaretten rauchen“ aktiviert/deaktiviert wird und wann die Kategorie „☠️ Zigarette“ in der Tagebuchauswahl erscheint
  - [ ] Hilfetext klarstellen: Das Ausblenden der Kategorie löscht keine bereits gespeicherten Zigaretten-Tagebucheinträge; historische Einträge bleiben sichtbar und bearbeitbar
  - [ ] Beim Deaktivieren einer Konsumart vorhandene Tagebucheinträge nicht löschen; historische Einträge weiterhin anzeigen und bearbeiten können
  - [ ] Neue Einstellungen, bedingte Kategorienanzeige und Hilfetexte in DE/EN/FR übersetzen und auf Desktop sowie iPhone testen
- [ ] Englische und französische E-Mail-Vorlagen ergänzen und sprachabhängige Zustellung technisch klären
- [ ] Impressum und erforderliche rechtliche Anbieterinformationen vor Veröffentlichung vollständig klären und einbauen
- [ ] Verbliebene ältere Textfragment-Übersetzungen auf das zentrale Übersetzungssystem umstellen
- [ ] Vollständige Sprachprüfung DE/EN/FR nach Abschluss der neuen Funktionen wiederholen
- [ ] Installierbare PWA für Windows-PC und iPhone umsetzen und auf beiden Plattformen testen

### Intelligente Cloud-Synchronisierung – 1.4.2 (in Entwicklung)
- [x] Fehlerdiagnose für den Nur-Lese-Datengruppenabgleich: Lese- und Entschlüsselungsfehler werden je Datengruppe benannt; Fehler beim Entschlüsseln des bisherigen Spielstands werden separat ausgewiesen. Keine Schreib- oder Migrationsaktion.
- [x] Cache-Busting für `app.js` und `cloud-data.js` ergänzt, damit die Preview die aktualisierte Fehlerdiagnose sicher lädt.


**Ziel:** Nur tatsächlich neue oder geänderte Daten übertragen. Unveränderte Datengruppen und identische große Dateien sollen nicht erneut hochgeladen werden. Bestehende Daten bleiben während Entwicklung und Migration unangetastet.

- [x] Konzept festgelegt: vor dem Speichern lokalen und entschlüsselten Cloud-Stand vergleichen; nur Unterschiede übertragen
- [x] PR #100 angelegt: vollständigen verschlüsselten Spielstand vor Upload vergleichen und identische Stände ohne erneuten Upload überspringen
- [x] PR #100 ergänzt: Medienmodul kann eine bestehende Medienreferenz bytegenau vergleichen und bei Gleichheit wiederverwenden
- [x] Getrenntes Datengruppen-Modul um `sync(type, value)` erweitert: zuerst entschlüsselt lesen und vergleichen, bei identischem Inhalt keine neue Revision schreiben
- [x] Isolierten Browser-Test um Fälle „unverändert“ (kein Schreibaufruf) und „geändert“ (neue Revision) ergänzt
- [x] Cache-Versionen für `app.js`, `cloud-data.js` und `cloud-media.js` in `index.html` aktualisiert, damit Preview nicht versehentlich alte Module lädt
- [x] Browser-Testseite `tests/cloud-data-test.html` in GitHub Actions mit Chromium erfolgreich ausgeführt (inkl. Altbestand-Roundtrip mit Einstellungen)
- [x] Medienvergleich mit simulierten identischen und geänderten Dateien getestet; Upload-Zähler und Byte-Prüfung im Browser-Test erfolgreich
- [x] PostgreSQL-RPC-, CAS-, RLS- und Timeout-nach-Commit-Tests im isolierten CI-Testprojekt erfolgreich ausgeführt
- [x] Lesende Medienbestandsprüfung in „Speicher & Backup“ integriert: bei Cloud-Anmeldung wird der zuletzt gespeicherte Cloud-Stand direkt abgerufen und mit dem angezeigten Stand verglichen; Inline-Dateien, Größen, SHA-256-Duplikate, vorhandene Cloud-Referenzen und ungültige Medien werden angezeigt; keine Uploads/Änderungen/Löschungen
- [ ] Bestehenden vollständigen Cloud-Spielstand eines echten Kontos zunächst nur lesend analysieren; keine automatische Migration und kein Löschen
- [ ] Medien- und Datengruppen-Synchronisierung in Galerie, Geräte, PDF-Anleitungen und Tagebuch schrittweise integrieren
- [ ] Rückwärtskompatibilität für bestehende Data-URLs und bisherige `mva_saves`-Spielstände sicherstellen
- [ ] JSON-Backup/Import einschließlich aller Medien bytegenau testen
- [ ] Zwei-Konten-Isolation sowie Synchronisierung zwischen iPhone und Desktop prüfen
- [ ] Erst nach erfolgreicher QA und ausdrücklicher Freigabe den neuen Speicherweg aktivieren

**Sicherheitsregel:** Ein fehlgeschlagener Cloud-Lesevorgang darf niemals als „keine Daten vorhanden“ behandelt werden. Bei unklarem Cloud-Stand wird abgebrochen statt überschrieben. Die neue Datengruppen-API ist weiterhin nicht mit dem App-Speicherablauf verbunden; die bestehende Speicherung bleibt aktiv.

### Datenmenge und Cloud-Speicherung – 1.4.2
- [x] Datenmodell geprüft: Eine gemeinsame Material-Sammlung mit Kategorie statt sechs getrennten Sammlungen verwenden
- [x] Tagebucheinträge um eine kompakte Material-ID-Referenz ergänzen; der Materialname bleibt als kleine historische Momentaufnahme erhalten
- [x] Vorhandene Einträge ohne Material-ID beim Start nur dann verknüpfen, wenn ein passender Eintrag in der bestehenden Sammlung existiert; keine Materialdatensätze automatisch vervielfachen
- [x] Ursache für große Cloud-Nutzlast eingegrenzt: Der aktuelle Speicherweg verschlüsselt und überträgt weiterhin den vollständigen Spielstand; eingebettete Fotos, Gerätebilder und PDF-Anleitungen vergrößern diesen Datensatz
- [ ] Tatsächliche Größen von Tagebuchdaten, Fotos, Gerätebildern und PDF-Anleitungen mit einem realen Testkonto messen
- [ ] Supabase-Timeout anhand der konkreten Logs untersuchen; Payload-Größe nicht ohne Messung als alleinige Ursache annehmen
- [ ] Private Storage-Bucket-/RLS-Einrichtung zunächst in einem separaten Testprojekt prüfen
- [ ] Vorhandene Module für clientseitig verschlüsselte Einzelmedien mit Galerie, Gerätebildern und PDF-Viewer verbinden; erst nach Upload-/Download-, Kontentrennungs- und Backup-Tests aktivieren
- [ ] Alte Data-URL-Medien rückwärtskompatibel weiter unterstützen und eine sichere, freiwillige Einzelmigration vorsehen
- [ ] Prüfen, ob strukturierte Datengruppen über die vorbereitete mva_data-Architektur schrittweise statt als vollständiger Gesamtdatensatz gespeichert werden können; Backend-Migration und Versionskonflikte zuerst in Preview testen
- [ ] JSON-Backup muss weiterhin alle Medien portabel enthalten oder vollständig und überprüfbar referenzieren
- [ ] PC-/iPhone-Synchronisierung, zwei getrennte Benutzerkonten und Wiederherstellung nach Medienmigration vollständig testen

### Kommunikations- und Sichtbarkeitsstrategie – 1.4.2 (Konzept, noch keine Konten angelegt)
- [x] Produktpositionierung festgelegt: My Vaping Adventure ist ein persönliches Konsumtagebuch mit Geräteverwaltung, Statistiken und eigenen Zielen für Erwachsene, die bestehenden Konsum dokumentieren und ihre Gewohnheiten auswerten möchten.
- [x] Entwurf für den Startbereich erstellt: „Dein persönliches Konsumtagebuch“. Begleittext: „Halte deinen Konsum fest, behalte deine Gewohnheiten im Blick und setze dir eigene Ziele.“ Hauptaktion: „Tagebuch öffnen“. Der Entwurf ist als Arbeitsstand für die Prüfung dokumentiert.
- [x] Sichtprüfung des Preview-Codes für die Außendarstellung: Das aktuelle Logo enthält eine Konsumszene und ein Cannabisblatt. Die Navigationsmotive zeigen unter anderem ein Gerät und Cannabisblätter. Der Footer verlinkt auf den Deutschen Hanfverband. Diese Elemente sowie geplante Screenshots, Texte und externe Links zur Prüfung vorlegen.
- [ ] Vor öffentlicher Bewerbung rechtlich prüfen lassen, ob und in welcher Form die App-Kommunikation wegen des Themenfelds E-Zigaretten/Tabak unter das Werbeverbot des TabakerzG (§§ 19–21) und wegen der Cannabis-Funktionen unter das Werbeverbot des KCanG (§ 6) fallen könnte
- [ ] Plattformregeln von Instagram/Facebook prüfen: Werbeanzeigen für Tabak-/Nikotinprodukte und Vaping-Geräte sind untersagt; Inhalte, die deren Nutzung fördern, können von Empfehlungen ausgeschlossen werden
- [ ] Organische Social-Media-Strategie nur nach Rechts- und Plattformprüfung festlegen; keine bezahlten Anzeigen, Produktwerbung, Rabatt-/Affiliate-Angebote, Konsumdarstellungen oder bezahlten Markenkooperationen ohne ausdrückliche rechtliche Freigabe
- [ ] Neutrale Themenfelder prüfen: App-Funktionen und Bedienoberfläche, Datenschutz/Verschlüsselung, Tagebuch- und Backup-Funktionen, technische Entwicklung, Updates und sachliche Gerätepflege
- [ ] Zielgruppe, Altersansprache, Moderationsregeln, Impressum/Datenschutz, Kommentarregeln und Umgang mit gesundheitsbezogenen Aussagen festlegen
- [ ] Instagram- und Facebook-Profil als mögliche Kanäle vergleichen; Reichweiten- und Empfehlungsbeschränkungen für Vaping-Inhalte berücksichtigen
- [ ] Redaktionsplan und wiederverwendbare Bild-/Textvorlagen für einen rechtlich geprüften, sachlichen App-Entwicklungsbericht entwerfen
- [ ] Erst nach abgeschlossener Prüfung entscheiden, ob ein offizieller Account angelegt wird

- [ ] Abschließende Gesamt-QA für 1.4.2 und ausdrückliche Produktionsfreigabe einholen

**Release-Regel:** Ein erledigter Entwicklungspunkt ist nicht automatisch produktionsreif. Jede Version erhält eine eigene QA-Runde, einen geprüften Preview-Stand und eine separate ausdrückliche Freigabe. Die Produktion bleibt bis dahin unverändert.

## Alpha 1.3 – umgesetzt und geprüft

### Konten und Anmeldung
- [x] Registrierung mit echter E-Mail-Adresse
- [x] E-Mail-Bestätigung und SMTP-Versand eingerichtet
- [x] Anmeldung und Abmeldung
- [x] Passwort-Zurücksetzen per E-Mail
- [x] Unterstützung des bisherigen Benutzernamens `PlatinVapor`
- [x] Zwei-Konten-Test: Konten sehen ausschließlich ihre eigenen Daten

### Verschlüsselte Cloud und Datenspeicherung
- [x] Supabase Auth und `mva_saves` eingerichtet
- [x] Tabellenstruktur von `mva_saves` geprüft: `user_id` (`uuid`), `payload` (`jsonb`) und `updated_at` (`timestamptz`)- [x] Fremdschlüssel von `mva_saves.user_id` auf `auth.users.id` geprüft; `ON DELETE CASCADE` ist aktiv (beim Löschen eines Auth-Benutzerkontos wird auch dessen Cloud-Spielstand gelöscht)
  - [x] Vier vorhandene Datensätze geprüft; keiner verweist auf ein nicht existentes Auth-Benutzerkonto
- [x] Row Level Security (RLS) aktiviert und Policies in Supabase geprüft
  - [x] SELECT: `auth.uid() = user_id` – Nutzer können nur ihren eigenen Spielstand lesen
  - [x] INSERT: `auth.uid() = user_id` – Nutzer können nur einen Spielstand mit ihrer eigenen Benutzer-ID anlegen
  - [x] UPDATE: `auth.uid() = user_id` in `USING` und `WITH CHECK` – Nutzer können nur ihren eigenen Spielstand ändern und die Benutzerzuordnung nicht auf eine fremde ID ändern
  - [x] Alle drei Policies gelten für die Rolle `authenticated`
  - [x] Nutzer hat die Aktivierung von RLS (Anzeige „Disable RLS“) und die SQL-Bedingungen aller drei Policies in der Supabase-Oberfläche bestätigt
- [x] Verschlüsselte Cloud-Speicherung (AES-GCM)
- [x] Lokalen und Cloud-Spielstand auswählen
- [x] Cloud-Spielstand laden und nach erneutem Login wiederherstellen
- [x] Lokalen Spielstand verwenden
- [x] Cloud-Speicherung von Tagebucheinträgen und Geräten
- [x] Galerie-Fotos werden im Cloud-Spielstand gespeichert
- [x] Fehler bei großen Base64-Daten behoben; Foto-Upload und erneutes Laden geprüft
- [x] Nutzer bestätigt: Auf dem iPhone erstellter Tagebuch-Testeintrag blieb nach Abmeldung, erneutem Login und erneutem Laden des Cloud-Spielstands erhalten
- [x] Nutzer bestätigt: iPhone-Testeintrag und zugehöriges Foto waren nach Anmeldung am PC und Laden des Cloud-Spielstands ebenfalls vorhanden
- [x] Nutzer bestätigt: Am PC erstellter Tagebuch-Testeintrag war nach erneutem Laden des Cloud-Spielstands auf dem iPhone vorhanden

### Datenimport und Backups
- [x] CSV-Import
- [x] CSV-Export
- [x] JSON-Backup und Wiederherstellung
- [x] Import älterer CSV-Daten getestet

### Galerie und Geräte
- [x] Galerie-Kacheln zeigen Bilder vollständig und ohne Beschnitt
- [x] Großbildansicht (Lightbox)
- [x] Vor- und Zurück-Navigation in der Lightbox
- [x] Gerätebilder passen sich dem Bildrahmen an
- [x] Gerätebilder behalten ihr Seitenverhältnis und werden nicht beschnitten
- [x] Gerätebild-Darstellung an die Galerie angepasst (4:3-Fläche, `object-fit: contain`)
- [x] Gerätebild-Anpassung vom Nutzer in Preview bestätigt

### Oberfläche und Bedienung
- [x] Aktive-Speicher-Anzeige für lokalen und Cloud-Spielstand
- [x] Profilmenü für angemeldete Nutzer
- [x] Gastansicht mit Anmelde- und Registrierungsoptionen
- [x] Wiederherstellungscode-Dialog mit Kopierfunktion implementiert und in Preview erfolgreich getestet
- [x] Deutsch-/Englisch-Umschalter
- [x] Hilfebibliothek öffnet sich und funktioniert im Praxistest
- [x] Übersetzungen in allen linken Navigationsbereichen vom Nutzer auf Deutsch und Englisch geprüft
- [x] Speicher-/Datensicherungsseite auf fehlende englische Übersetzung geprüft und Satz ergänzt
- [x] Nutzer bestätigt: Bei der abschließenden Durchsicht der Bereiche wurden keine weiteren Übersetzungsfehler gefunden

## Noch offen – Alpha 1.3

### Qualitätssicherung
- [x] Doppelte Deklarationen von Hilfsfunktionen in app.js entfernt.
- [x] Fehlende cloud-setup.md ergänzt und im README verlinkt; Supabase-/RLS-Einrichtung dokumentiert.
- [x] Hilfebibliothek im Gast- und angemeldeten Modus geprüft
  - [x] Gastmodus: Hilfebibliothek öffnen und englische Suche testen
  - [x] Angemeldeter Modus: Hilfebibliothek öffnen und englische Suche testen
  - [x] Nutzer bestätigt, dass die Suche in beiden Modi funktioniert
- [x] Kopierfunktion des Wiederherstellungscode-Dialogs mit einem separaten Testkonto geprüft; Kopieren des Feldinhalts funktioniert
- [x] Sprachumschaltung und sichtbare Übersetzungen in allen linken Bereichen geprüft
- [x] Synchronisierungstest zwischen iPhone und PC in beide Richtungen erfolgreich
  - [x] iPhone → PC: Testeintrag und Foto nach Anmeldung am PC und Laden des Cloud-Spielstands vorhanden
  - [x] PC → iPhone: PC-Testeintrag nach erneutem Laden des Cloud-Spielstands auf dem iPhone vorhanden
  - [x] iPhone: Testeintrag nach Abmeldung, erneutem Login und erneutem Laden des Cloud-Spielstands wiedergefunden
- [x] Abschließende QA-Runde: Anmeldung mit Testkonto 2 erfolgreich
- [x] Abschließende QA-Runde: Tagebucheintrag angelegt, gespeichert und erneut geöffnet; Nutzer bestätigt korrekte Anzeige
- [x] Abschließende QA-Runde: Tagebucheintrag bearbeitet und Änderung gespeichert; Nutzer bestätigt korrekte Anzeige
- [x] Abschließende QA-Runde: Tagebucheintrag gelöscht; Nutzer bestätigt, dass er korrekt aus der Liste verschwindet
- [x] Abschließende QA-Runde: Foto hinzugefügt; Nutzer bestätigt, dass es in der Galerie erscheint (nicht direkt im Tagebucheintrag)
- [x] Abschließende QA-Runde: Nach vollständigem Neuladen erneute Anmeldung erforderlich; Foto war anschließend weiterhin in der Galerie vorhanden (Nutzerbestätigung)
- [x] Abschließende QA-Runde: CSV-Export und CSV-Import vom Nutzer erfolgreich bestätigt
- [x] Abschließende QA-Runde: Vollständiges JSON-Backup heruntergeladen und wieder eingelesen; Nutzer bestätigt erfolgreichen Ablauf
- [x] Abschließende QA-Runde: Nach Abmeldung und erneutem Login Tagebucheinträge, Geräte und Galeriefotos weiterhin vorhanden (Nutzerbestätigung)
- [x] Abschließende QA-Runde: Passwortwechsel-Formular und Cloud-Anmeldebeschriftung in englischer Sprache korrigiert; Nutzer bestätigt die Anzeige nach erneutem Laden
- [x] Abschließende QA-Runde: Neues Gerät mit Foto angelegt und gespeichert; Nutzer bestätigt erfolgreichen Ablauf
- [x] Abschließende QA-Runde: Gerät gelöscht; Nutzer bestätigt erfolgreichen Ablauf
- [x] Abschließende QA-Runde: Galerie-Foto in der Großbildansicht geöffnet, Vor-/Zurück-Navigation und Schließen erfolgreich geprüft (Nutzerbestätigung)
- [x] Abschließende QA-Runde: Galerie und Geräteverwaltung nach Sprachwechsel auf Englisch geprüft; sichtbare Beschriftungen wechseln korrekt (Nutzerbestätigung)
- [x] Abschließende QA-Runde: Hilfebibliothek geöffnet und Suche nach „backup“ erfolgreich getestet (Nutzerbestätigung)
- [x] Abschließende QA-Runde: Nach Abmeldung und erneutem Login Geräte, Tagebucheinträge und Galerie-Fotos weiterhin vorhanden (Nutzerbestätigung)
- [x] Gesamten zentralen Ablauf (Registrierung, Bestätigung und erfolgreiche Anmeldung) mit Testkonto 2 erfolgreich durchlaufen
  - [x] Mit Testkonto abmelden und erneut anmelden
  - [x] Nach erneutem Login: Tagebucheinträge, Geräte und Galerie-Fotos weiterhin vorhanden
  - [x] Registrierung und E-Mail-Bestätigung in einem vollständigen Durchlauf mit Testkonto 2 geprüft
  - [x] Testkonto 2 erfolgreich registriert; Wiederherstellungscode wurde ausgegeben (Nutzerbestätigung)
  - [x] Bestätigungs-E-Mail erhalten und Bestätigungslink erfolgreich angeklickt; Registrierung abgeschlossen (Nutzerbestätigung)
- [x] Fehler aus der abschließenden Testrunde behoben; die gemeldeten englischen Beschriftungen wurden ergänzt und vom Nutzer erneut geprüft
- [x] CSV-Import-Duplikaterkennung nach Korrektur erneut praktisch getestet; Nutzer bestätigt: funktioniert
  - [x] Ursache gefunden: CSV-Export-Überschrift „Gerät“ wurde nach Normalisierung als `gerat` eingelesen, der Import suchte aber nur `geraet`; dadurch blieb das Gerätefeld leer und Duplikate wurden nicht erkannt
  - [x] Import-Mapping für `gerat` ergänzt und Duplikaterkennung auf alle exportierten Tagebuchfelder erweitert
  - [x] Cache-Version der Preview aktualisiert
  - [x] Durch den fehlerhaften Testimport entstandene Duplikate betreffen ausschließlich das Testkonto; keine Bereinigung erforderlich

### Sicherheit und Wiederherstellung
- [x] Direkten Passwortwechsel im angemeldeten Cloud-Konto in Preview getestet; Nutzer bestätigt, dass er funktioniert
- [x] Passwort-Zurücksetzen über „Passwort vergessen“ in Preview erneut getestet; Nutzer bestätigt, dass es funktioniert
- [x] Zusammenspiel von Passwortänderung, Passwort-Zurücksetzen und Wiederherstellungscode abschließend geprüft
  - [x] Wiederherstellungscode extern aufbewahrt und Wiederherstellungsablauf mit Testkonto 2 praktisch getestet
  - [x] Nach Passwort-Reset neues Passwort gesetzt und Zugriff auf den zuvor gespeicherten verschlüsselten Cloud-Spielstand erfolgreich wiederhergestellt (Nutzerbestätigung)
- [x] Umgang mit älteren Cloud-Spielständen ohne Wiederherstellungsumschlag als bekannte Einschränkung dokumentiert; für Alpha 1.3 nicht erforderlich, vor einer späteren Migration erneut bewerten
- [x] Weitere Sicherheits- und Konfigurationspunkte geprüft
  - [x] RLS-Policies und Tabellenstruktur von `mva_saves` geprüft
  - [x] Fremdschlüssel `mva_saves.user_id` → `auth.users.id` einschließlich `ON DELETE CASCADE` geprüft; vier vorhandene Datensätze ohne verwaiste Benutzerzuordnung
  - [x] Browser-Konfiguration `cloud-config.js` geprüft: verwendet einen `sb_publishable_`-Schlüssel und die richtige Supabase-Projektadresse  - [x] App-Dateien `app.js`, `index.html`, `help.js`, `i18n.js`, `cloud-config.js` und `README.md` auf typische Muster geheimer Supabase-/Datenbank-Schlüssel geprüft; keine entsprechenden Treffer in ausführbarem App-Code oder Konfiguration gefunden
  - [ ] Vor Produktionsfreigabe vollständigen automatisierten Secret-Scan des gesamten Git-Verlaufs und Prüfung externer Deployment-Einstellungen durchführen (bisher nur gezielte Quelltextprüfung)

### Veröffentlichung
- [x] Hilfetexte und Einrichtungsanleitung finalisiert
  - [x] README auf Alpha 1.3 aktualisiert: Einstieg, Speicherarten, Cloud-Sicherheit, Backups und Preview-/Produktionsablauf
  - [x] Hilfebibliothek und bestehende Hilfethemen geprüft
- [x] Versionsnummer und Änderungsübersicht geprüft
  - [x] README und Roadmap führen Alpha 1.3
  - [x] CHANGELOG.md für Alpha 1.3 Release Candidate ergänzt
  - [x] App-Skript verwendet den aktualisierten Cache-Parameter für den CSV-Fix; Release bleibt ausdrücklich RC bis zur finalen Freigabe
- [ ] Alpha-1.3-Qualitätssicherung abschließen – letzte Release-Prüfungen und Sicherheitsprüfung stehen noch aus
- [x] Nach Merge der QA-Vorbereitung in Preview-main: Anmeldung erfolgreich geprüft
- [x] Nach Merge: vorhandene Tagebucheinträge sichtbar
- [x] Nach Merge: Geräte und gespeicherte Fotos vorhanden
- [x] Nach Merge: Galerie zeigt gespeicherte Bilder; Bilder lassen sich öffnen
- [x] Nach Merge: Sprachwechsel Deutsch/Englisch und sichtbare Beschriftungen geprüft
- [x] Nach Merge: „Speicher & Backup“ zeigt Cloud-Konto und Sicherungsfunktionen
- [x] Nach Merge: JSON-Backup-Download erfolgreich gestartet und Datei heruntergeladen (Nutzerbestätigung)
- [x] Nach Merge: CSV-Export und CSV-Import vom Nutzer erfolgreich bestätigt
- [x] Nach Merge: nach Abmeldung und erneutem Login Tagebucheinträge, Geräte und Galeriefotos weiterhin vorhanden (Nutzerbestätigung)
- [ ] Nach Merge: weitere noch offene Regressionstests und vollständige Sicherheitsprüfung
- [ ] Produktionsübernahme vorbereiten – erst nach Abschluss der Release-Prüfungen
- [ ] Produktionsübernahme erst nach QA und ausdrücklicher Freigabe

## Version 1.4 – Detailstatus der aufgeteilten Releases

- [x] Verbindliche visuelle Master-Vorlage für alle ausgehenden E-Mails festgelegt: Dunkelgrün passend zur App
- [x] Kopfbereich verbindlich auf das offizielle Logo allein festgelegt (kein zusätzlicher Schriftzug)
- [x] Wiederverwendbares HTML-Masterlayout mit responsivem Tabellenaufbau, Aktionsbutton, Fallback-Link und Footer erstellt
- [x] Designregeln, Platzhalter, technische E-Mail-Grundsätze und Supabase-Übernahme dokumentiert
- [x] Deutsche Supabase-HTML-Vorlage für Registrierungsbestätigung erstellt (`email-templates/supabase/signup-confirmation.html`)
- [x] Deutsche Supabase-HTML-Vorlage für Passwort-Zurücksetzen erstellt (`email-templates/supabase/password-reset.html`)
- [x] Deutsche Supabase-HTML-Vorlage für Änderung der E-Mail-Adresse erstellt (`email-templates/supabase/email-change.html`)
- [x] Passende Nur-Text-Fassungen für alle drei Auth-Anlässe ergänzt
- [x] Supabase-Platzhalter `{{ .ConfirmationURL }}` in den HTML- und Textvorlagen für Aktionslinks vorgesehen
- [x] Betreffvorschläge und konkrete Übernahmeschritte in `email-templates/README.md` dokumentiert
- [x] Vorlage „Confirm sign up“ im Supabase-Dashboard mit Betreff und dunkelgrüner HTML-Gestaltung eingefügt und vom Nutzer als gespeichert bestätigt
- [x] Vorlage „Reset Password“ mit Betreff und dunkelgrüner HTML-Gestaltung in den Supabase-Editor eingefügt, Vorschau kontrolliert und im Supabase-Dashboard gespeichert (Nutzerbestätigung)
- [x] Vorlage „Change Email Address“ mit Betreff und dunkelgrüner HTML-Gestaltung in den Supabase-Editor eingefügt, Vorschau kontrolliert und im Supabase-Dashboard gespeichert (Nutzerbestätigung)
- [ ] Absendername, tatsächliche Absenderadresse, SMTP-Zustellung und Betreffzeilen final festlegen
- [ ] Englische und französische Fassungen erstellen; sprachabhängige Zustellung technisch klären
- [ ] Registrierung, Passwort-Reset und E-Mail-Änderung mit separaten Testkonten praktisch testen
- [ ] Darstellung und Zustellung in Gmail, Apple Mail und Outlook prüfen

## Version 1.4 – Umsetzung in Preview

- [x] Kontaktbereich mit responsivem Kontaktformular in „Mehr“ integrieren
- [x] Kontaktformular in Deutsch, Englisch und Französisch ergänzen
- [x] Kontaktadresse `myvapingadventure@gmail.com` einbinden; Nachricht wird im Mailprogramm vorbereitet, geprüft und manuell versendet
- [ ] Kontaktformular auf iPhone und Desktop praktisch testen

Die Entwicklung von Version 1.4 erfolgt ausschließlich im Preview-Projekt. Die Produktionsversion 1.3 bleibt bis zum Abschluss der Qualitätssicherung und einer ausdrücklichen Freigabe unverändert.

### 1. Optik und Design-Themen – umgesetzt

- [x] Menü zur Auswahl der Darstellung integriert
- [x] Fünf Designs umgesetzt: Original, Forest & Nature, Ocean Blue, Sunset und Midnight
- [x] Design-Auswahl wird lokal im jeweiligen Browser/Gerät gespeichert
- [x] Typografie, Lesbarkeit und Kontraste überarbeitet
- [x] Responsive Darstellung für Desktop und Mobilgeräte verbessert
- [x] Desktop-Sidebar bündig am linken Bildschirmrand ausgerichtet; vom Nutzer in Preview bestätigt
- [x] Kopfzeile vergrößert und Logo deutlich hervorgehoben
- [x] Doppelte Markenbezeichnung neben dem Logo entfernt; die Kopfzeile zeigt nur noch den passenden Tagebuch-Untertitel
- [x] Untertitel in Deutsch, Englisch und Französisch angepasst

### 2. Gästebuch – umgesetzt

- [x] Öffentlich lesbares Gästebuch
- [x] Neue Einträge können nur von angemeldeten Nutzern eingereicht werden
- [x] Neue Einträge werden zunächst zurückgehalten und müssen moderiert/freigegeben werden
- [x] Moderation und Löschen über das Supabase-Dashboard möglich
- [x] Öffentliche Ansicht und Einreichungsablauf vom Nutzer praktisch geprüft
- [x] Begrüßungs-/Einführungstext oberhalb der Gästebucheinträge ergänzt; Übersetzungen für Deutsch, Englisch und Französisch hinterlegt (PR #108)
- [ ] Neuen Willkommenstext nach Aktualisierung der Preview auf iPhone und Desktop auf Darstellung und Sprachwechsel prüfen

### 3. Französische Sprache – umgesetzt

- [x] Französisch als dritte App-Sprache ergänzt
- [x] Navigation, Menüs und zentrale Oberflächen übersetzt
- [x] Tagebuch, Geräteverwaltung und Galerie übersetzt
- [x] Lernbereiche, Kurse und Gästebuch übersetzt
- [x] Cloud-Speicher, Backups und Kontoverwaltung übersetzt
- [x] Übersetzungsfehler und gemischte Sprachreste in mehreren Korrekturrunden behoben

### 4. Zentrale Übersetzungsarchitektur – umgesetzt; Restmigration in Version 1.4.2

- [x] Einheitliches Key-basiertes Übersetzungssystem eingeführt
- [x] 259 gemeinsame Übersetzungsschlüssel für Deutsch, Englisch und Französisch angelegt
- [x] Dynamische Inhalte und nachträglich eingefügte Oberflächenelemente berücksichtigt
- [x] Platzhalter/Interpolation für dynamische Texte unterstützt
- [x] Prüfung auf fehlende Übersetzungsschlüssel ergänzt
- [ ] Verbliebene ältere Textfragment-Übersetzungen schrittweise durch Übersetzungsschlüssel ersetzen
- [ ] Nach weiteren UI-Änderungen vollständige Sprachprüfung in DE/EN/FR wiederholen

### 5. Desktop- und iPhone-Feinschliff – umgesetzt

- [x] Desktop-Sidebar und Hauptbereich korrekt im Layout verankert
- [x] Kopfzeile und Logo für große und kleine Bildschirme angepasst
- [x] iPhone-Kopfzeile kompakter gestaltet, damit Sprachwahl, Design, Hilfe und Profil Platz finden- [x] Safe-Area-Abstände für iPhone berücksichtigt (untere Navigation, Dialoge, Galerie-Lightbox und Hinweise)
- [x] Abstand zum unteren Navigationsbereich verbessert, damit Inhalte nicht verdeckt werden
- [x] Horizontales Überlaufen reduziert und Umbruchverhalten verbessert
- [x] Bedienflächen und Dialoge für kleinere Displays optimiert
- [x] Redundanten Text neben dem Logo entfernt; nur der lokalisierte Tagebuch-Untertitel bleibt sichtbar
- [ ] Abschließende Sichtprüfung durch den Nutzer auf verschiedenen iPhone-Größen und am Desktop

### 11. Kontaktformular – Basisversion umgesetzt, Praxistest offen

- [x] Kontaktbereich als eigene Funktion in „Mehr“ integrieren
- [x] Formularfelder für Name, Antwort-E-Mail, Thema, Betreff und Nachricht ergänzen
- [x] Kontaktadresse `myvapingadventure@gmail.com` einbinden
- [x] Kontaktformular in Deutsch, Englisch und Französisch anbieten
- [x] Responsive Darstellung für Desktop und iPhone ergänzen
- [x] Versandweg der Basisversion: Das Formular öffnet per `mailto:` das E-Mail-Programm mit vorbereiteter Nachricht; der Nutzer prüft und versendet die E-Mail selbst
- [ ] Formular auf iPhone und Desktop praktisch testen (Öffnen des E-Mail-Programms und korrekt vorausgefüllte Empfänger-/Nachrichtenfelder)
- [ ] Falls später ein direkter Versand ohne Öffnen eines E-Mail-Programms gewünscht ist: externen/serverseitigen E-Mail-Dienst mit sicherer Konfiguration, serverseitiger Validierung und Spam-Schutz prüfen
- [ ] Datenschutzinformationen und gegebenenfalls Aufbewahrungs-/Löschregeln für eine spätere serverseitige Verarbeitung festlegen

**Hinweis zur aktuellen Umsetzung:** Die Basisversion versendet keine Nachricht automatisch und speichert keine Formulardaten in My Vaping Adventure. Es werden keine E-Mail-Zugangsdaten im Frontend hinterlegt. Der praktische Funktionstest steht noch aus.

### 12. Version 1.4.2: Bereich „Kontrolliertes Vapen“ mit Wochenzielen – Konzept folgt

- [ ] Eigenständigen Bereich „Kontrolliertes Vapen“ konzipieren und in Version 1.4 einplanen
- [ ] Wochenziele und einen nachvollziehbaren Wochenfortschritt als zentrales Element vorsehen
- [ ] Ziele, Ablauf, Auswertung, Erinnerungen und mögliche Anpassungen erst anhand der vom Nutzer angekündigten Informationen konkret festlegen
- [ ] Nutzerbestimmte Ziele und Fortschritte datensparsam und geschützt speichern
- [ ] Keine medizinischen Versprechen oder pauschalen Empfehlungen zur Nikotinmenge bzw. Dosierung geben
- [ ] Gesundheits- und Sicherheitsinformationen ausgewogen darstellen und bei Bedarf auf professionelle Unterstützung verweisen
- [ ] Sprachversionen und Bedienbarkeit auf Desktop und iPhone berücksichtigen

### 7. Version 1.4.2: Vape-Akademie mit sieben Lernleveln – geplant

- [ ] Den bisherigen Lernbereich zu einer fortlaufenden Vape-Akademie mit sieben aufeinander aufbauenden Levels erweitern
- [ ] Lernstufen: Level 1 „Newbie“, Level 2 „Anfänger“, Level 3 „Fortgeschrittener Anfänger“, Level 4 „Fortgeschritten“, Level 5 „Experte“, Level 6 „Profi“ und Level 7 „Master“
- [ ] Level 1 ist von Anfang an frei zugänglich; höhere Levels bleiben bis zum erfolgreichen Aufstieg gesperrt
- [ ] Pro Level mehrere thematisch zusammenhängende Kurse anbieten; Kurse höherer Levels vertiefen und ergänzen das Wissen aus vorherigen Levels
- [ ] Für den Aufstieg mindestens 75 % der Kurse des aktuellen Levels abschließen (auf ganze Kurse aufrunden)
- [ ] Erst nach Erreichen der Kursquote den Level-Abschlusstest freischalten
- [ ] Level-Test mit mindestens 80 % richtigen Antworten bestehen, um das nächste Level freizuschalten
- [ ] Nicht bestandene Tests dürfen wiederholt werden; bereits abgeschlossene Kurse und bestandene Level bleiben dauerhaft freigeschaltet
- [ ] Fortschritt pro Kurs, Kursquote, Testergebnis und erreichtes Level im Benutzerkonto speichern und geräteübergreifend synchronisieren
- [ ] Gesperrte Level und Kurse mit Vorschau anzeigen, damit der Lernpfad und die nächsten Lernziele sichtbar bleiben
- [ ] Level-Abzeichen, Lernfortschritt und bestehendes XP-/Coin-System sinnvoll miteinander verbinden; XP allein darf keine Level freischalten
- [ ] Alle Level, Kurse, Tests und Fortschrittsanzeigen in Deutsch, Englisch und Französisch anbieten
- [ ] Lerninhalte sachlich und sicher gestalten: keine Werbung an Minderjährige oder Nichtraucher, keine individuellen Nikotin-/Dosierungsempfehlungen und klare Hinweise auf Gesundheitsrisiken
- [ ] Kurszuordnung als erster Entwurf:
  - [ ] Level 1 – Newbie: Grundlagen der E-Zigarette, Geräte-Grundlagen und der bestehende Kurs „Vom Rauchen zum Vapen“ (nur für erwachsene Raucher)
  - [ ] Level 2 – Anfänger: Pod-Systeme, MTL/RDL/DL, Gerätetypen und grundlegende Liquidkunde
  - [ ] Level 3 – Fortgeschrittener Anfänger: Coils, Watte, Verdampferpflege und typische Einsteigerfehler
  - [ ] Level 4 – Fortgeschritten: Akkusicherheit, technische Grundlagen und sichere Gerätebedienung
  - [ ] Level 5 – Experte: Liquid-Wissen, Inhaltsstoffe, Nikotin und vertiefte Fehlerdiagnose
  - [ ] Level 6 – Profi: fortgeschrittene Verdampfertechnik, Selbstwickler und systematische Fehlerbehebung
  - [ ] Level 7 – Master: vertiefende Spezialthemen und umfassender Abschlusstest
- [x] Grundlagenkurse vorhanden: Gerätekunde, Akkusicherheit und Reinigung/Pflege (bereits vorhanden) sowie Coil/Watte/Verdampferpflege, Liquid-Wissen, Fehlerbehebung für Einsteiger und Nikotin verstehen (neu ergänzt)
- [ ] Zusätzlich folgende eigenständige Kurse entwickeln und in die passenden Lernlevel integrieren:
  - [x] **Aufbau einer E-Zigarette:** Komponenten, Strom- und Liquidweg, Verdampferkopf, Tank/Pod, Akku und Bedienung – als mehrsprachiger Kurs mit Lektionen und Wissenstest in Preview umgesetzt
  - [x] Kurs „Aufbau einer E-Zigarette“ für 1.4.1 auf sieben aufeinander aufbauende Lektionen und einen Wissenstest mit zehn Fragen erweitert; Inhalte und Quiz vollständig in DE/EN/FR gepflegt, bestehende Kurs-ID `ecig-structure` und gespeicherte Fortschrittsdaten bleiben erhalten
  - [ ] Erweiterten Grundlagenkurs auf Desktop und iPhone prüfen; zehn Fragen, 80-%-Bestehensgrenze, Wiederholungsversuche, Ergebnis-/Fortschrittsspeicherung und Sprachwechsel DE/EN/FR testen
  - [x] **Liquid selber mischen – der Rechenkurs:** Volumen, Mischungsverhältnisse und Prozentrechnung mit neutralen Übungswerten; keine Anleitung zum Umgang mit hochkonzentriertem Nikotin oder riskanten Konzentraten – als mehrsprachiger Kurs mit Wissenstest umgesetzt
  - [x] **Aufbau und Funktion eines Tabakerhitzers:** Heizelement, Tabaksticks, Luftführung, Temperatursteuerung und Unterschiede zur Verbrennungszigarette und E-Zigarette – als mehrsprachiger Kurs mit Wissenstest umgesetzt
    - [x] Erweiterung vom 08.12.2026: 10 Lektionen und 9 Prüfungsfragen in DE/EN/FR, neutrale Gerätekunde am Beispiel glo Hyper Pro, Reinigung, Akkusicherheit, Gesundheitsrisiken und Quellenhinweis. Datenstruktur und Fragen geprüft; Preview-Commits `dc658c6` und `f92de9f`.
    - [x] Kurs in veröffentlichter Preview vom Nutzer angesehen und positiv bestätigt (08.12.2026).
    - [ ] Abschlusstest praktisch prüfen; mobile Darstellung auf weiteren Geräten und eigene Geräteillustrationen offen.
  - [x] **Aufbau und Funktion eines Vaporizers:** Heizkammer, Temperaturregelung, Luftweg, Mundstück und Unterschiede zwischen Konduktion und Konvektion – als mehrsprachiger Kurs mit Wissenstest umgesetzt
  - [x] **Cannabis – Wirkungen und Nebenwirkungen:** sachliche Aufklärung zu möglichen akuten und längerfristigen Wirkungen, Nebenwirkungen, Risiken, Wechselwirkungen, Beeinträchtigung der Fahrtüchtigkeit und Warnzeichen; keine Konsumempfehlung oder individuelle medizinische Beratung – als mehrsprachiger Aufklärungskurs mit Wissenstest umgesetzt
- [ ] Bestehende Kursfortschritte und ältere Spielstände bei Einführung des Levelsystems erhalten und sicher migrieren
- [ ] Freischaltlogik, Grenzfälle bei der 75-%-Berechnung, Wiederholungsversuche, Sprachwechsel und Synchronisierung mit mehreren Testkonten prüfen
- [ ] Darstellung und Bedienung der Akademie auf Desktop und iPhone testen

### 7. Kurs „Vom Rauchen zum Vapen“ – in Preview umgesetzt, QA offen

- [x] Eigenständigen Einsteigerkurs für erwachsene Menschen, die bereits rauchen, in der Education-/Lernsektion ergänzt
- [x] Sechs Lektionen zu den Grundlagen (Verbrennung und Aerosol), Zielgruppe und Risiken, Gerätearten, Liquids/Nikotin, sicherer Bedienung und Unterstützung beim Rauchstopp erstellt
- [x] Sachliche Hinweise integriert: E-Zigaretten sind nicht risikofrei, Nikotin macht abhängig; Nichtraucher und Minderjährige sollen nicht anfangen
- [x] MTL-/DL-Geräte und Pod-Systeme sowie Herstellerhinweise und kompatibles Zubehör behandelt
- [x] Dual Use (paralleles Rauchen und Vapen) und professionelle Rauchstopp-Unterstützung angesprochen
- [x] Wissenstest mit fünf Fragen und Bestehensgrenze von 80 Prozent integriert
- [x] Kursfortschritt, Ergebnis und bestehendes XP-/Coin-Belohnungssystem eingebunden
- [x] Vollständige Kursübersetzung für Deutsch, Englisch und Französisch ergänzt
- [x] Kursansicht für Desktop und Mobilgeräte gestaltet
- [ ] Sicht- und Funktionstest durch den Nutzer in Preview (Desktop und iPhone)
- [ ] Quiz-Erfolg, Nichtbestehen, erneutes Absolvieren und Fortschrittsspeicherung prüfen
- [ ] Sprachwechsel während des Kurses in Deutsch, Englisch und Französisch prüfen
- [ ] Inhalte auf Aktualität, rechtliche Vorgaben und sachliche Ausgewogenheit gegenlesen
- [ ] Optionale Illustrationen und zusätzliche Praxisbeispiele ergänzen

### 6. Individuelle Registrierungs- und Bestätigungsmails – noch offen

- [ ] Absendername individuell festlegen
- [ ] Betreff der Bestätigungs-E-Mail anpassen
- [ ] Nachrichtentext individuell gestalten
- [ ] Logo/Branding und Gestaltung der E-Mail bzw. des Bestätigungsbuttons anpassen
- [ ] Vor Umsetzung die konkreten Möglichkeiten und Grenzen des Supabase-/SMTP-Mailanbieters prüfen

### 10. Version 1.4.2: Impressum und rechtliche Anbieterkennzeichnung – geplant

- [ ] Prüfen, welche Impressumspflichten für My Vaping Adventure als öffentliche Web-App mit Benutzerkonten und Community-Funktionen gelten (insbesondere DDG und Medienstaatsvertrag)
- [ ] Tatsächlichen Betreiber der Website und dessen Rechtsform eindeutig festlegen
- [ ] Erforderliche Betreiberangaben zusammentragen: vollständiger Name, ladungsfähige Anschrift und erreichbare Kontaktmöglichkeit einschließlich E-Mail-Adresse
- [ ] Prüfen, ob zusätzliche Angaben erforderlich sind (z. B. Register-/Umsatzsteuerangaben, Aufsichtsbehörde oder journalistisch-redaktionell verantwortliche Person)
- [ ] Privatsphäre des Betreibers berücksichtigen und vor Veröffentlichung klären, ob eine geeignete alternative ladungsfähige Geschäfts-/Zustellanschrift rechtlich verwendet werden kann; keine erfundene Anschrift und keine ungeprüfte Adresse einer Wohneinrichtung verwenden
- [ ] Impressum als eigene, dauerhaft erreichbare Seite erstellen und im Footer gut sichtbar mit „Impressum“ verlinken- [ ] Impressum klar von der Datenschutzerklärung trennen; beide Seiten gegenseitig sinnvoll erreichbar machen
- [ ] Angaben und rechtliche Einordnung vor Veröffentlichung anhand der tatsächlichen Betreiber- und Angebotsdaten prüfen lassen; keine Platzhalter oder ungeprüften Angaben live schalten
- [ ] Darstellung und Erreichbarkeit des Impressums auf Desktop und iPhone prüfen
- [ ] Sprachversionen für Deutsch, Englisch und Französisch vorsehen; rechtlich maßgebliche Angaben vollständig und konsistent halten

### 9. Version 1.4.1: technische Vorbereitung auf Benutzerprofile und Community – geplant

- [ ] Anforderungen für ein erweitertes Benutzerprofil und das geplante Forum in Version 1.5/1.6 dokumentieren
- [ ] Bestehende Supabase-Authentifizierung, Benutzer-IDs und Cloud-Datenspeicherung auf Erweiterbarkeit prüfen
- [ ] Datenmodell für getrennte private Kontodaten und später öffentlich angezeigte Profilinformationen konzeptionell vorbereiten
- [ ] Rollen- und Berechtigungsmodell für Gäste, angemeldete Cloudbenutzer und Moderation entwerfen
- [ ] Sicherheitskonzept für private und öffentliche Inhalte einschließlich Supabase-RLS vorbereiten
- [ ] Sicherstellen, dass die Erweiterung bestehende Konten, Tagebücher und Cloud-Spielstände nicht beeinträchtigt

### 8. Abschlussprüfung der Releases 1.4.1 und 1.4.2 – noch offen

- [ ] Vollständige Sprachprüfung Deutsch, Englisch und Französisch
- [ ] Neuen Kurs „Vom Rauchen zum Vapen“ in DE/EN/FR, mit Quiz, Fortschrittsspeicherung und auf Desktop/iPhone prüfen
- [ ] Erweiterten Grundlagenkurs „Aufbau einer E-Zigarette“ (sieben Lektionen, zehn Quizfragen) auf Desktop/iPhone, in DE/EN/FR sowie mit Fortschrittsspeicherung und Wiederholungsversuchen prüfen
- [ ] Registrierung, E-Mail-Bestätigung, Anmeldung und Passwort-Zurücksetzen erneut prüfen
- [ ] Tagebuch, Geräte, Fotos und Galerie prüfen
- [ ] Gästebuch einschließlich Moderationsablauf prüfen
- [ ] Cloud-Speicherung und Synchronisierung zwischen Geräten prüfen
- [ ] CSV-Import/-Export sowie JSON-Backup und Wiederherstellung prüfen
- [ ] Responsive Darstellung auf Desktop und iPhone abschließend prüfen
- [ ] Regressionstests und Sicherheitsprüfung abschließen
- [ ] Produktionsübernahme erst nach abgeschlossener QA und ausdrücklicher Freigabe

## Version 1.5 – Benutzersystem

### Vorbereitung Veröffentlichung und Kommunikation – Grundlagen
- [ ] Ziel und Positionierung von My Vaping Adventure als Tagebuch-, Geräteverwaltungs- und sachliche Lern-/Informationsplattform klar beschreiben; keine Bewerbung des Konsums oder einzelner Nikotin-/Tabakprodukte
- [ ] Zielgruppen und Altersabgrenzung für die Kommunikation festlegen; keine Ansprache Minderjähriger, Nichtraucher oder besonders schutzbedürftiger Gruppen
- [ ] Kommunikationsleitlinien für Website, Social Media, Presse-/Projektvorstellung und mögliche Anzeigen erstellen; gesundheitsbezogene Aussagen nur sachlich, belegbar und ohne Heil- oder Erfolgsversprechen
- [ ] Rechtliche Prüfung der geplanten Öffentlichkeitsarbeit und Werbeformen in Deutschland/EU vorbereiten, insbesondere Tabak-/E-Zigarettenwerbung, Jugendschutz, Datenschutz und Plattformrichtlinien
- [ ] Zulässige Kanäle und Formate für eine reine Software-/Projektvorstellung identifizieren; bezahlte Werbung erst nach dokumentierter rechtlicher Prüfung einsetzen
- [ ] Einheitliche Presse-/Projektbeschreibung, Kurzbeschreibung, Logo-Verwendung und Kontaktmöglichkeit vorbereiten
- [ ] Datenschutzfreundliches Konzept für Reichweitenmessung und Erfolgskontrolle festlegen; keine nicht erforderlichen Tracking- oder Werbe-Cookies ohne wirksame Einwilligung
- [ ] Veröffentlichungsanforderungen und offene Freigaben in einer zentralen Launch-Checkliste sammeln



### Google-Anmeldung – geplant

- [ ] Anmeldung und Registrierung mit Google-Konto als zusätzliche Option integrieren
- [ ] Bestehende E-Mail-/Passwort-Anmeldung weiterhin anbieten
- [ ] Sichere Kontoverknüpfung und Verhalten bei bereits vorhandenen Konten testen
- [ ] OAuth-Weiterleitungsadressen für Preview und später Produktion konfigurieren
- [ ] Anmeldung, Abmeldung, Passwort-/Kontowiederherstellung und Cloud-Datenerhalt mit Google-Testkonten prüfen

### Erweiterte Benutzerprofile – geplant

- [ ] Bestehende Supabase-Authentifizierung um ein eigenes Benutzerprofil je Cloudkonto erweitern
- [ ] Nickname als öffentliche Kennung festlegen; Eindeutigkeit und Änderbarkeit definieren
- [ ] Profilfelder vorsehen: Vorname, Nachname, Geburtsdatum, E-Mail-Adresse und Avatar/Profilbild
- [ ] Optionale Homepage/Website-Adresse im Profil unterstützen
- [ ] Optionale WhatsApp-Nummer als private Kontoinformation unterstützen
- [ ] Für Homepage und WhatsApp-Nummer getrennte, freiwillige Sichtbarkeitseinstellungen vorsehen; standardmäßig privat
- [ ] E-Mail-Adresse und Geburtsdatum als private Kontodaten behandeln; keine öffentliche Anzeige
- [ ] Profilbild sicher speichern und Größen-/Dateitypgrenzen festlegen
- [ ] Profilbearbeitung und Anzeige der eigenen Kontodaten vorsehen
- [ ] Rollen und Berechtigungen als Grundlage für das spätere Forum vorbereiten
- [ ] Google-Anmeldung über Supabase Auth (OAuth) vorbereiten und die Google-Cloud-OAuth-Konfiguration einrichten
- [ ] E-Mail-/Passwort-Anmeldung als alternative Anmeldemethode beibehalten
- [ ] Sicheres Verhalten bei bestehenden Konten, identischen E-Mail-Adressen und Kontoverknüpfung festlegen
- [ ] Datenschutz, Einwilligung, Löschung und Aufbewahrung personenbezogener Daten prüfen
- [ ] Bestehende Konten und bisherige Cloud-Daten bei der Erweiterung unverändert erhalten
- [ ] Profil- und Berechtigungsstruktur in Preview mit mehreren Testkonten prüfen

## Version 1.6 – My Vaping Adventure Forum

### Veröffentlichungsvorbereitung und Kommunikationskampagne
- [ ] Veröffentlichungsumfang und Starttermin erst nach abgeschlossener Produkt-, Sicherheits- und Rechtsprüfung festlegen
- [ ] Öffentliche Website-/Landingpage mit verständlicher Beschreibung der App, Funktionen, Systemvoraussetzungen, Kontakt, Impressum und Datenschutzerklärung vorbereiten
- [ ] Öffentliche Inhalte von privaten Tagebüchern, Benutzerprofilen und geschützten Forenbeiträgen technisch und für Suchmaschinen eindeutig trennen
- [ ] Kommunikationspaket vorbereiten: Projektvorstellung, Screenshots, Logo-/Bildmaterial, FAQ, kurze Ankündigungstexte und Presse-/Community-Information
- [ ] Redaktions- und Veröffentlichungsplan für Website und geeignete Social-Media-Kanäle erstellen
- [ ] Werbe-/Anzeigenmotive ausschließlich als sachliche Vorstellung der Software und ihrer Funktionen konzipieren; keine Produktwerbung für E-Zigaretten, Tabakerzeugnisse, Liquids oder Nikotin
- [ ] Vor jeder bezahlten oder organischen Werbemaßnahme rechtliche Zulässigkeit und Plattformregeln prüfen lassen; bei Unsicherheit auf die Maßnahme verzichten
- [ ] Altersgerechte Ausrichtung sicherstellen; keine Minderjährigen ansprechen und keine Konsumanreize, Verharmlosung oder gesundheitlichen Erfolgsversprechen verwenden
- [ ] Datenschutz, Bild-/Musik-/Markenrechte, Einwilligungen und Impressums-/Kennzeichnungspflichten für alle Veröffentlichungsmaterialien prüfen
- [ ] Ablauf für Veröffentlichung, Support-Anfragen, Fehlerberichte und Rückmeldungen nach dem Start festlegen
- [ ] Launch-Checkliste mit Verantwortlichkeiten, Freigabepunkten, Rückfallplan und Kommunikationsablauf abschließen
- [ ] Öffentliche Freigabe und Start einer möglichen Kampagne nur nach ausdrücklicher Betreiberentscheidung



### Community-Forum – geplant

- [ ] Eigenständigen Forum-Bereich in My Vaping Adventure integrieren
- [ ] Forum-Beiträge und Antworten für alle Besucher lesbar machen
- [ ] Erstellen von Beiträgen und Antworten ausschließlich angemeldeten Cloudbenutzern erlauben
- [ ] Vor dem Speichern jedes Beitrags eine gut sichtbare Sichtbarkeitsauswahl anbieten:
  - [ ] „Für angemeldete Benutzer sichtbar“ – nur eingeloggte Cloudbenutzer können den Beitrag sehen
  - [ ] „Öffentlich sichtbar“ – der Beitrag ist auch ohne Anmeldung sichtbar
- [ ] Sichtbarkeit nach dem Speichern zuverlässig durch Datenbankregeln (RLS) absichern; private Beiträge dürfen nicht über direkte Datenbankabfragen oder APIs öffentlich abrufbar sein
- [ ] Beiträge im Forum mit Nickname und freiwillig gewähltem Avatar/Profilbild des Verfassers anzeigen
- [ ] E-Mail-Adresse, Geburtsdatum und weitere private Kontodaten niemals in Beiträgen oder öffentlichen Profilansichten offenlegen
- [ ] Forum-Kategorien, Themenübersicht, Beitragsansicht und Antwortfunktion planen und umsetzen
- [ ] Bearbeiten und Löschen eigener Beiträge sowie Moderationsmöglichkeiten festlegen- [ ] Spam-Schutz, Meldefunktion und angemessene Moderationsregeln prüfen
- [ ] Berechtigungen und Sichtbarkeit mit Gastzugriff sowie mehreren angemeldeten Testkonten umfassend testen
- [ ] Forum auf Desktop und iPhone responsiv gestalten

## Version 1.4.1 / 1.7 – Suchmaschinenoptimierung (SEO) und Auffindbarkeit

Grundausstattung für 1.4.1 vorgezogen; vertiefte Optimierung und laufende Messung in 1.7.

**Ziel:** Die öffentlich zugänglichen Informationen zu My Vaping Adventure technisch und inhaltlich so aufbereiten, dass Suchmaschinen das Projekt korrekt verstehen und interessierte Erwachsene die App über sachliche Suchanfragen finden können. Private Konten und persönliche Daten bleiben vollständig ausgeschlossen.

### Technische Suchmaschinenoptimierung
- [ ] SEO-Bestandsaufnahme der öffentlichen Website und ihrer indexierbaren Seiten durchführen
- [ ] Suchmaschinenfreundliche, stabile URLs und eine klare Seitenhierarchie für öffentliche Informationsseiten festlegen
- [ ] Aussagekräftige, individuelle Seitentitel und Meta-Descriptions in Deutsch, Englisch und Französisch erstellen
- [ ] Canonical-URLs definieren und doppelte bzw. technisch konkurrierende Seiten vermeiden
- [ ] Sprachversionen mit korrekten hreflang-Verweisen und passenden Sprach-/Ländercodes verbinden
- [ ] XML-Sitemap für ausschließlich öffentliche, indexierbare Seiten erstellen und aktuell halten
- [ ] robots.txt korrekt konfigurieren; Login, Kontobereiche, private Tagebücher, persönliche Geräte-/Galeriedaten und nicht öffentliche Forenbereiche von der Indexierung ausschließen
- [ ] Sicherstellen, dass private Inhalte nicht nur per robots.txt verborgen, sondern serverseitig durch Authentifizierung und Berechtigungen geschützt sind
- [ ] Strukturierte Daten (Schema.org) nur dort ergänzen, wo sie zum tatsächlichen öffentlichen Seiteninhalt passen
- [ ] Open-Graph- und Social-Sharing-Metadaten für öffentliche Projektseiten ergänzen
- [ ] Ladezeiten, mobile Darstellung, Core Web Vitals, Bildgrößen, Alt-Texte und barrierearme Struktur optimieren
- [ ] Weiterleitungen, Fehlerseiten, HTTPS, Crawling und Indexierbarkeit technisch prüfen
- [ ] PWA- und JavaScript-Inhalte auf korrekte Auffindbarkeit durch Suchmaschinen testen

### Inhalte und redaktionelle SEO
- [ ] Relevante Suchbegriffe für Tagebuch, Geräteverwaltung, Vaporizer-/E-Zigaretten-Aufklärung und App-Funktionen recherchieren, ohne Konsum oder Nikotinprodukte zu bewerben
- [ ] Keyword- und Themenstruktur für öffentliche Seiten in DE/EN/FR erstellen
- [ ] Öffentliche Start-/Landingpage mit klarer, sachlicher Nutzenbeschreibung und eindeutigen Funktionsinformationen optimieren
- [ ] Hilfeseiten und öffentlich zugängliche Lerninhalte mit verständlichen Überschriften, präzisen Texten und internen Verlinkungen strukturieren
- [ ] Inhalte fachlich gegenprüfen, Quellen bei Gesundheits- und Sicherheitsthemen nennen und keine medizinischen Wirkversprechen oder individuellen Konsumempfehlungen veröffentlichen
- [ ] Nur tatsächlich öffentliche und freigegebene Inhalte für Suchmaschinen bereitstellen; private Forenbeiträge und personenbezogene Informationen niemals indexieren
- [ ] Regelmäßige Aktualisierung und redaktionelle Qualitätskontrolle der öffentlichen Inhalte festlegen

### Messung, Qualitätssicherung und Veröffentlichung
- [ ] Geeignete Suchmaschinen-Dienste (z. B. Google Search Console und Bing Webmaster Tools) für die öffentliche Domain einrichten
- [ ] Domain-Inhaberschaft verifizieren und Sitemap einreichen
- [ ] Datenschutzfreundliche Reichweitenmessung und Cookie-/Einwilligungsanforderungen rechtlich prüfen
- [ ] Indexierungsstatus, Suchanfragen, Klicks, Darstellungsfehler und technische SEO-Probleme regelmäßig kontrollieren
- [ ] Backlinks und Kooperationen nur seriös, transparent und thematisch passend aufbauen; keine gekauften Links oder manipulativen SEO-Maßnahmen
- [ ] SEO-Prüfung für Desktop, iPhone sowie alle drei Sprachversionen durchführen
- [ ] Abschließende rechtliche Prüfung von Inhalten, Metadaten und Werbeaussagen durchführen
- [ ] SEO-Änderungen zunächst in Preview testen; produktive Veröffentlichung erst nach QA und ausdrücklicher Freigabe

## Technischer Stand

- **Preview-Repository:** `AdventureVapor/vaping-adventure-preview`
- **Preview-Branch:** `main`; QA-Vorbereitungsbranch `release-1.3-qa-prep` wurde per PR #1 in `main` übernommen
- **Produktions-Repository:** `AdventureVapor/vaping-adventure`
- **Produktionsbranch:** `main` – bleibt bis zur ausdrücklichen Freigabe unangetastet.
- **Release-Kandidat:** QA-Vorbereitungsänderungen sind in Preview `main` enthalten (Merge-Commit `491971abdf6afbcacfb3e8f72b9959886203e0bc`).
- **Pull Request:** Preview-PR #1 wurde gemergt; Produktions-Repository und Produktionsbranch wurden nicht verändert.

---

*Die Roadmap wird während der Entwicklung fortgeschrieben. Bereits bestätigte Funktionen werden nicht erneut als offen geführt; noch nicht abschließend geprüfte Funktionen bleiben als QA-Punkte markiert.*

### 13. Version 1.4.2: installierbare PWA für Windows-PC und iPhone – geplant

- [ ] My Vaping Adventure als Progressive Web App (PWA) installierbar machen
- [ ] Web-App-Manifest mit App-Name „My Vaping Adventure“, Kurzname, Beschreibung, Start-URL, passendem Theme-/Hintergrundfarbwert und eigenständigem Darstellungsmodus („standalone“) ergänzen
- [ ] Eigenständige App-Symbole aus dem offiziellen My-Vaping-Adventure-Logo in geeigneten Größen und Formaten bereitstellen; zusätzlich iOS-taugliches Apple-Touch-Icon vorsehen
- [ ] Windows-Installation über einen unterstützten Browser ermöglichen; die installierte App soll in einem eigenen Fenster ohne gewöhnliche Browserleisten starten
- [ ] iPhone-Installation über Safari („Zum Home-Bildschirm“) unterstützen; iOS-spezifische Metadaten, Touch-Icon, Statusleisten-Darstellung und sichere Safe-Area-Abstände berücksichtigen
- [ ] Service Worker und sinnvolle Cache-Strategie ergänzen, damit die App-Oberfläche zuverlässig lädt; private Tagebuch-, Profil- und Cloud-Daten niemals ungeschützt oder geräteübergreifend im öffentlichen Cache speichern
- [ ] Offline-Verhalten klar definieren: statische App-Oberfläche gegebenenfalls offline bereitstellen, Cloud-Funktionen und Synchronisation bei fehlender Verbindung verständlich kennzeichnen und Änderungen erst nach erfolgreicher Synchronisation als gesichert anzeigen
- [ ] Updates der installierten App zuverlässig ausrollen und Versionswechsel ohne Datenverlust ermöglichen
- [ ] Installation und Start auf Windows-PC (mindestens aktuelle Browser mit PWA-Unterstützung) sowie iPhone/Safari prüfen; zusätzlich Anmeldung, Abmeldung, Cloud-Synchronisation, Tagebuch, Fotos, Navigation und Darstellung in beiden Umgebungen testen
- [ ] Installationshinweise innerhalb der App bereitstellen, die je nach Gerät und Browser die passenden Schritte erklären
- [ ] PWA-Funktion in Deutsch, Englisch und Französisch anbieten und auf Desktop sowie iPhone responsiv prüfen



### PDF-Bedienungsanleitungen – Seitennavigation (Preview)
- [x] PDF-Seiten einzeln im integrierten Viewer rendern
- [x] Schaltflächen „Zurück“ und „Weiter“ mit Seitenzähler ergänzen
- [x] Tastatur-Navigation mit Pfeiltasten links/rechts ergänzen
- [x] PDF-Ansicht und Seitennavigation mit echten Anleitungen erfolgreich vom Nutzer getestet


### PDF-Bedienungsanleitungen – Zoomsteuerung (Preview)
- [x] Vergrößern und Verkleinern im integrierten PDF-Viewer ergänzen
- [x] Zoomstufen von 50 % bis 300 % mit Rücksetzen auf 100 % anbieten
- [x] Zoomsteuerung responsiv und mehrsprachig (DE/EN/FR) gestalten
- [x] Zoom und Seitennavigation vom Nutzer erfolgreich getestet


### Cloud-Speicherung – Zuverlässigkeit nach CSV-Import (Preview)
- [x] Cloud-Schreibvorgänge serialisieren und gleichzeitige Uploads zusammenführen, damit keine älteren Datenstände neuere Änderungen überschreiben
- [x] Änderungen während eines laufenden Uploads erkennen und den neuesten Spielstand anschließend automatisch nachspeichern
- [x] Fehlgeschlagene Cloud-Uploads mit begrenzten Wiederholungen (1, 3 und 8 Sekunden) erneut versuchen
- [x] Fehlerantworten der Cloud robuster auswerten, auch wenn der Server keine gültige JSON-Antwort liefert
- [x] Letzten Upload-Stand zusätzlich als lokal gespeicherte, clientseitig verschlüsselte Wiederherstellungskopie ablegen
- [x] CSV-Import meldet die Übernahme getrennt von der noch laufenden Cloud-Synchronisierung
- [ ] Praxistest: CSV-Import mit mehreren Einträgen, Cloud-Status und erneutes Laden nach erfolgreicher Synchronisierung prüfen
- [ ] Praxistest: Cloud-Speicherung bei kurzzeitig unterbrochener Verbindung und automatischen Wiederholungen prüfen
- [ ] Prüfen, dass lokale verschlüsselte Wiederherstellungskopie bei knappem Gerätespeicher keine Datenänderung verhindert

## Version 1.4.1 – Kontrolliertes Vapen

### Phase 1: Bestandsaufnahme – in Preview umgesetzt, Praxistest offen
- [x] Eigenen Bereich „Kontrolliertes Vapen“ in der Navigation freigeschaltet- [x] Phase 1 als reine Bestandsaufnahme angelegt – ohne vorgegebene Reduktionsziele
- [x] Wochenübersicht nach Montag bis Sonntag und vier Zeitfenstern (0–6, 6–12, 12–18, 18–24 Uhr) umgesetzt
- [x] Sessions automatisch aus den vorhandenen Tagebucheinträgen ermittelt (ein Tagebucheintrag = eine Session)
- [x] Kategorien Vaporizer, E-Zigarette und Tabakheater getrennt ausgewiesen
- [x] Tageswerte, Wochensummen, durchschnittliche Sessions pro Kalendertag und konsumfreie Tage automatisch berechnet
- [x] Startdatum der Bestandsaufnahme speicherbar; 30-Tage-Zeitraum mit Fortschrittsanzeige
- [x] Einträge ohne Uhrzeit werden in Tages- und Wochensummen berücksichtigt und separat ausgewiesen
- [ ] Preview-Praxistest: Woche mit Tagebucheinträgen, Kategorien, Zeitfenstern und konsumfreien Tagen gegenrechnen
- [ ] Startdatum speichern, Neuladen und Synchronisierung zwischen Geräten prüfen
- [ ] Darstellung und Bedienung auf iPhone und Desktop prüfen

### Phase 2: Zielsetzung – noch nicht Bestandteil von 1.4.1
- [ ] Nach etwa einem Monat Bestandsaufnahme die Daten auswerten
- [ ] Individuelle und realistische Ziele gemeinsam festlegen
- [ ] Zielverlauf und Fortschritt auf Grundlage der dokumentierten Sessions abbilden

### Login-Startanimation – in Preview umgesetzt, Praxistest offen
- [x] Die Startanimation `Bilder/vaanimat.gif` aus dem Projekt-Repository auch im Preview-Repository bereitstellen
- [x] Nach erfolgreicher Cloud-Anmeldung ein eigenes bildschirmfüllendes Startfenster über der App öffnen
- [x] GIF automatisch abspielen und die Gesamtdauer anhand der Bildframe-Zeiten ermitteln
- [x] Startfenster nach dem vollständigen Animationsdurchlauf automatisch schließen
- [x] Animation auch nach der erstmaligen Kontoanmeldung nach dem Bestätigen des Wiederherstellungscodes anzeigen
- [x] Animation nicht bei gewöhnlichen Seitenwechseln oder beim Neuladen einer bereits angemeldeten Sitzung erneut starten
- [ ] Anmeldung mit vorhandenem Cloud-Konto und Auswahl des Cloud-Spielstands testen
- [ ] Erstmalige Kontoanmeldung einschließlich Wiederherstellungscode testen
- [ ] Vollständigen Animationsdurchlauf und automatisches Schließen auf iPhone und Desktop prüfen
- [ ] Prüfen, dass die App nach dem Schließen bedienbar bleibt und die Anmeldung/Cloud-Synchronisierung unverändert funktionieren


## Technische Stabilisierung – Datensicherheit, Fehlerbereinigung und Wartbarkeit (Preview)

**Ziel:** Bestehende Daten und Konten schützen, reproduzierbare Fehler vor neuen Funktionen beheben und die Anwendung schrittweise robuster sowie leichter wartbar machen. Alle Änderungen erfolgen zunächst ausschließlich in Preview. Bestehende Cloud-Daten, lokale Daten und Produktionsbetrieb bleiben unangetastet, soweit ein ausdrücklich getesteter Migrationsschritt nichts anderes erfordert.

### Phase 1 – Kritische Speicher- und Kontenabläufe

- [x] Codeprüfung von Cloud-Speicherung, Abmeldung, Speicherwechsel, JSON-/CSV-Import und lokaler Wiederherstellung durchführen
- [x] Fehler gefunden: Beim Wechsel vom Cloud- zum lokalen Modus wurde nach erfolgreicher Cloud-Speicherung der alte lokale Spielstand (localDb) wieder eingesetzt; die aktuell geladenen Cloud-Daten konnten dadurch im aktiven Bildschirm verschwinden
- [x] Fehlerbehebung in Preview umgesetzt: aktuellen Cloud-Spielstand vor dem Wechsel in den lokalen Modus in localStorage übernehmen; bei fehlgeschlagener lokaler Sicherung angemeldet bleiben und den Cloud-Modus nicht verlassen (Praxistest noch offen)
- [ ] Cloud-Schreibwarteschlange und Revisionszähler auf parallele Änderungen, laufende Uploads, Wiederholungen und Fehlerzustände prüfen und gegebenenfalls vereinfachen
- [ ] Speichern, Abmelden, Wechsel Cloud → lokal und erneutes Anmelden mit Testkonten reproduzierbar testen
- [ ] Kurzzeitige Netzwerkunterbrechung, Token-Erneuerung, mehrfaches Speichern und erneute Synchronisierung testen
- [ ] Sicherstellen, dass ein fehlgeschlagener Upload niemals als „Cloud gespeichert“ angezeigt wird und die letzte bestätigte Wiederherstellungskopie erhalten bleibt
- [ ] Lokale Wiederherstellungskopie und Speicherplatzfehler verständlich behandeln; keine Daten stillschweigend verwerfen

### Phase 2 – Datenintegrität und Backups

- [ ] JSON-Import vor dem Ersetzen vollständig validieren (Schema, Pflichtfelder, Datentypen und Größen); ungültige Backups dürfen den vorhandenen Spielstand nicht verändern
- [ ] Vor jeder Wiederherstellung eine Sicherung des aktuellen Datenbestands erstellen und den Wiederherstellungsvorgang erst nach erfolgreicher Prüfung übernehmen
- [ ] CSV-Import mit leeren Feldern, Umlauten, Anführungszeichen, Zeilenumbrüchen, verschiedenen Trennzeichen und Duplikaten testen
- [ ] Datenmodell für Einträge, Geräte, Fotos, PDFs und Lernfortschritt dokumentieren; ältere Datenformate rückwärtskompatibel behandeln
- [ ] Automatische Integritätsprüfung für fehlende IDs, ungültige Datumswerte, unbekannte Kategorien und unvollständige Datensätze konzipieren
- [ ] Sicherstellen, dass Import, Export, Cloud-Sync und Wiederherstellung dieselben Datenfelder erhalten

### Phase 3 – Speicher- und Medienoptimierung

- [ ] Speicherverbrauch von Tagebuchdaten, Gerätebildern, Galerie-Fotos und PDF-Anleitungen messen
- [ ] Foto- und PDF-Daten von häufig synchronisierten Tagebuch-Metadaten konzeptionell trennen
- [ ] Bildgrößen, Formate und Komprimierung optimieren, ohne Originale ungefragt zu überschreiben
- [ ] Grenzen für Dateigröße, Gesamtgröße und Upload-Zeit definieren; verständliche Rückmeldungen bei Überschreitung bereitstellen
- [ ] Prüfen, ob große Medien schrittweise bzw. separat synchronisiert werden können, ohne bestehende verschlüsselte Cloud-Daten zu gefährden
- [ ] JSON-Backup so gestalten, dass alle zugehörigen Medien entweder vollständig enthalten oder klar und überprüfbar referenziert sind

### Phase 4 – Fehlerdiagnose, Übersetzungen und Dokumentation

- [ ] Einheitliche Fehlerbehandlung für Netzwerk, Authentifizierung, Speicherplatz, Dateiverarbeitung und Import/Export einführen
- [ ] Technische Diagnoseinformationen ohne Passwörter, Wiederherstellungscodes, Tokens oder Tagebuchinhalte erfassen
- [ ] Nutzerfreundliche Fehlermeldungen in Deutsch, Englisch und Französisch sicherstellen
- [ ] Veraltete oder fest in der Oberfläche hinterlegte Texte finden und schrittweise in das zentrale Übersetzungssystem überführen
- [ ] Hilfebibliothek mit den aktuellen Funktionen, Einstellungen, Cloud-Abläufen und Wiederherstellungswegen abgleichen
- [ ] README, Versionshinweise und Roadmap mit dem tatsächlichen Preview- und Produktionsstand synchronisieren

### Phase 5 – Wartbarkeit und automatisierte Qualitätssicherung

- [ ] Bestehende Programmstruktur und Abhängigkeiten vollständig erfassen, bevor Dateien aufgeteilt werden
- [ ] app.js schrittweise und ohne Funktionsänderung in klar abgegrenzte Module (Speicher, Tagebuch, Geräte, Galerie, Backups, Einstellungen, Education) aufteilen
- [ ] Automatisierte Tests für Datenmodell, Import/Export, Speicherwarteschlange und Authentifizierungsabläufe ergänzen
- [ ] Regressionstest-Suite für PC und iPhone aufbauen; bestehende Funktionen nach jeder Änderung prüfen
- [ ] Sicherheitsprüfung von Authentifizierung, RLS, Verschlüsselung, lokaler Speicherung, Deployment-Konfiguration und Git-Verlauf wiederholen
- [ ] Jede Phase separat in Preview prüfen; Produktionsübernahme ausschließlich nach vollständiger QA und ausdrücklicher Freigabe

**Arbeitsreihenfolge:** Zuerst den bestätigten Fehler beim Cloud-zu-lokal-Wechsel beheben. Danach Cloud-Speicherwarteschlange und Abmeldeablauf testen. Erst anschließend Import/Backups, Medienoptimierung und größere Strukturänderungen angehen.


## Ergänzung: JSON-Backup-Import absichern (Preview)

- [x] Backup-Datei vor dem Ersetzen der vorhandenen Daten strukturell prüfen.
- [x] Beschädigte oder unvollständige Dateien ablehnen, ohne den aktuellen Datenbestand zu ersetzen.
- [x] Fehlende optionale Bereiche älterer Backups (strains, photos, game) mit sicheren Standardwerten ergänzen.
- [x] Legacy-Geräte-Textwerte beim Import in das aktuelle Geräteformat überführen.
- [ ] Praxistest mit gültigem Backup, älterem Backup, absichtlich beschädigter JSON-Datei und großem Foto-Backup.
- [ ] Cloud-Synchronisierung nach Wiederherstellung auf Erfolg prüfen; Fehlermeldungen und lokale Wiederherstellungskopie kontrollieren.

Die Änderung schützt vor allem vor einem unvollständigen oder fehlerhaften Import, der bisher den laufenden Datenbestand überschreiben konnte. Ein erfolgreicher Import ist noch kein Beleg dafür, dass die Cloud-Synchronisierung abgeschlossen ist; das muss separat getestet werden.


## Cloud-Verbindungsstabilität: Zeitlimits für Anfragen (Preview)

- [x] Cloud-Anfragen erhalten ein Zeitlimit von 20 Sekunden, damit eine ausbleibende Serverantwort nicht unbegrenzt auf Speichern oder Abmelden warten lässt.
- [x] Zeitüberschreitungen werden als verständliche Fehlermeldung ausgegeben; die vorhandenen Wiederholungsversuche der Cloud-Speicherung bleiben aktiv.
- [x] Auch der Token-Aktualisierungsaufruf nutzt dasselbe Zeitlimit.- [ ] Praxistest mit absichtlich langsamer/unterbrochener Verbindung auf PC und iPhone.
- [ ] Prüfen, ob der konkrete bisherige Cloud-Fehler dadurch verschwindet oder ob die angezeigte Serverfehlermeldung weitere Anpassungen erfordert.

Hinweis: Das Zeitlimit verhindert endlos wartende Netzwerkanfragen. Es ersetzt keinen Test gegen das konfigurierte Cloud-Backend und beweist nicht, dass jeder Speicherfehler behoben ist.


## Datumsfehler: Lokales Kalenderdatum verwenden (Preview)

- [x] Datums-Hilfsfunktion auf lokale Kalenderwerte umgestellt, statt das UTC-Datum aus `toISOString()` zu verwenden.
- [x] Verhindert, dass neue Tagebucheinträge rund um Mitternacht in Zeitzonen östlich von UTC versehentlich dem Vortag zugeordnet werden.
- [ ] Praxistest auf PC und iPhone nahe Mitternacht sowie nach Zeitzonenwechsel.


## JSON-Backup-Import: Datensätze einzeln absichern (Preview)

- [x] Geräteobjekte ohne gültigen Namen vor dem Import ablehnen, damit sie die Geräteansicht und Namensvergleiche nicht zum Absturz bringen.
- [x] Sorteneinträge ohne Namen und Fotoeinträge ohne Bildquelle ablehnen.
- [x] Unbekannte Geräte-Kategorien beim Import auf eine gültige Standardkategorie zurücksetzen.
- [ ] Praxistest mit absichtlich fehlerhaften Geräte-, Sorten- und Fotodatensätzen sowie mit älteren gültigen Backups.


## Speicher- und Medienübersicht (Preview)

- [x] In „Speicher & Backup“ die geschätzte Gesamtgröße des aktiven Spielstands anzeigen.
- [x] Größe der eingebetteten Fotos und PDF-Bedienungsanleitungen sowie Anzahl der Mediendateien separat ausweisen.
- [x] Hinweise in Deutsch, Englisch und Französisch ergänzen.
- [ ] Mit realen Spielständen auf PC und iPhone gegen Dateigröße des JSON-Backups vergleichen.
- [ ] Große Foto- und PDF-Sammlungen sowie Cloud-Synchronisierung mit größeren Datenmengen praktisch testen.

Hinweis: Die Anzeige ist eine Näherung anhand der serialisierten Daten und eingebetteten Base64-Medien. Sie misst nicht den tatsächlich belegten Browser- oder Cloud-Speicher.


## Foto-Komprimierung vor der Cloud-Synchronisierung (Preview)

- [x] Foto-Komprimierung auf eine definierte maximale Daten-URL-Größe von 700.000 Zeichen ausrichten.
- [x] Bei größeren Bildern schrittweise Bildabmessungen und JPEG-Qualität reduzieren, statt nur einen einzigen zweiten Komprimierungsschritt auszuführen.
- [x] Wenn ein Bild die Zielgröße auch nach mehreren Schritten nicht erreicht, verständlich abbrechen, ohne einen übergroßen Fotoeintrag hinzuzufügen.
- [x] Fehler beim Lesen, Dekodieren oder Komprimieren mit einer verständlichen Rückmeldung behandeln.
- [ ] Praxistest mit kleinen, großen und sehr detailreichen Fotos auf PC und iPhone.
- [ ] Anschließend tatsächliche Cloud-Synchronisierungsdauer mit mehreren Fotos und PDF-Anleitungen vergleichen.

Die Anpassung begrenzt die Größe neu hinzugefügter Fotos. Bereits gespeicherte Fotos und PDF-Dateien werden nicht verändert. Die Cloud speichert weiterhin den gesamten verschlüsselten Spielstand als eine Nutzlast; eine echte Trennung in Medienobjekte und Tagebuchdaten erfordert eine separate Backend-Änderung und wird nicht vorweggenommen.


## Cloud-Medienübertragung und lokale Notfallkopie (Preview)

- [x] Geschätzte Größe der verschlüsselten Cloud-Nutzlast zusätzlich zur lokalen Datengröße anzeigen.
- [x] Wenn die lokale verschlüsselte Notfallkopie wegen Browser-Speicherlimits nicht geschrieben werden kann, einmalig deutlich warnen und auf ein zusätzliches JSON-Backup hinweisen.
- [x] Warnung nach erfolgreichem Schreiben einer Notfallkopie zurücksetzen.
- [ ] Cloud-Synchronisierung mit großen Foto- und PDF-Beständen auf PC und iPhone praktisch messen.
- [ ] Supabase-Fehler bei großen Nutzlasten mit vollständigem HTTP-Fehlertext und realen Datenmengen untersuchen.

Die verschlüsselte Nutzlastgröße ist eine Näherung aus UTF-8-Datenlänge, AES-GCM-Tag und Base64-/JSON-Overhead. Sie ist keine Messung des tatsächlichen HTTP-Transfers oder einer Supabase-Grenze.


## Architektur: getrennte, clientseitig verschlüsselte Medienablage (Preview)

- [x] Bestehenden Datenfluss analysiert: Fotos, Gerätebilder und PDF-Anleitungen sind aktuell Base64/Data-URLs innerhalb des vollständigen verschlüsselten `db`-JSON in `mva_saves.payload`.
- [x] Architektur für privaten Supabase-Storage-Bucket mit AES-GCM-Verschlüsselung im Browser und zufälligen Objektpfaden dokumentiert.
- [x] RLS-Policy-Vorschlag für benutzergebundene Storage-Objekte dokumentiert; keine öffentlichen URLs und keine Service-Role-Schlüssel.
- [x] Migration, Altformat-Kompatibilität, portable JSON-Backups, Löschreihenfolge und Rollout-Schritte festgelegt.
- [ ] Storage-Bucket und Policies in einem separaten Supabase-Testprojekt einrichten und mit zwei Konten isoliert testen.
- [ ] Upload-/Download-Prototyp mit dem bestehenden Datenverschlüsselungsschlüssel entwickeln und Byte-genau verifizieren.
- [ ] Galerie, Gerätebilder, PDF-Viewer und JSON-Backup auf Medienreferenzen umstellen; Data-URL-Altbestände weiterhin unterstützen.
- [ ] Erst nach erfolgreichem Backup-/Restore- und Mehrkontentest eine optionale Migration vorhandener Medien freigeben.

Die Architektur ist dokumentiert, aber noch nicht aktiviert. Es wurden keine Supabase-Tabellen, Buckets oder Policies verändert und keine bestehenden Nutzerdaten migriert. Die App verwendet weiterhin das bisherige eingebettete Medienformat.


## Tagebucheinträge: Bearbeiten und Speichern absichern (Preview)

- [x] Dialog-Schaltflächen ausdrücklich als Buttons definieren, damit ein umgebendes Formular keinen unbeabsichtigten Submit auslöst.
- [x] Speichern gegen Doppelklick schützen und Fehler im Dialog abfangen, ohne die Cloud-Anmeldung zu beenden.
- [x] Geändertes Datum vor der Übernahme auf ein gültiges Kalenderdatum prüfen.
- [ ] Den konkreten Fehler beim Bearbeiten des Dr.-Dabber-Switch²-Eintrags (24.11. → 23.11.) auf PC und iPhone reproduzieren und erfolgreich speichern.
- [ ] Prüfen, dass die Änderung nach Neuladen und erneutem Anmelden erhalten bleibt und die Cloud-Synchronisierung abgeschlossen ist.

Hinweis: Die Änderung ist eine defensive Absicherung des Dialogs. Sie beweist noch nicht, dass die vom Nutzer beobachtete Abmeldung vollständig behoben ist; dafür ist der beschriebene Praxistest erforderlich.



## Getrennte Medienablage – technische Grundlage (Preview)

- [x] Datenmodell präzisiert: strukturierte Tagebuch-/Geräte-/Sorten-/Fortschrittsdaten bleiben gemeinsam verschlüsselt; große Fotos und PDFs werden später separat als einzelne Objekte gespeichert.
- [x] Isoliertes Modul `cloud-media.js` mit clientseitiger AES-GCM-Verschlüsselung, frischem IV pro Datei und zufälligen benutzergebundenen Objektpfaden ergänzt.
- [x] Download entschlüsselt erst im Browser; Löschen/Download akzeptieren nur Referenzen aus dem eigenen Benutzerordner.
- [x] Modul in Preview eingebunden, aber noch nicht aktiviert und noch nicht mit bestehenden Formularen verbunden.
- [ ] Privaten Supabase-Bucket und RLS-Policies in einem Testprojekt einrichten und Zwei-Konten-Isolation prüfen.
- [ ] Upload/Download mit Testfoto und Test-PDF durchführen und Byte-genau vergleichen.
- [ ] Galerie, Gerätebilder, PDF-Viewer sowie JSON-Backup/Import auf Medienreferenzen umstellen; Data-URL-Altbestände weiter unterstützen.
- [ ] Erst nach erfolgreicher Prüfung freiwillige Einzelmigration bestehender Medien ermöglichen.

Wichtig: Diese Stufe ändert keine vorhandenen Medien oder Cloud-Datensätze. Der bisherige Speicherweg bleibt aktiv, bis Backend-Einrichtung und vollständige Integration getestet sind.


## Tagebucheinträge: Cloud-Speicherung beim Bearbeiten abwarten (Preview)

- [x] Beim Speichern eines Tagebucheintrags im Cloud-Modus den laufenden Timer abbrechen und den verschlüsselten Cloud-Schreibvorgang unmittelbar abwarten.
- [x] Dialog erst nach bestätigtem Cloud-Speichern schließen; bei Uploadfehler bleibt der Dialog geöffnet und die Anmeldung bestehen, sodass erneut gespeichert werden kann.
- [ ] Switch²-Eintrag konkret von 24.11. auf 23.11. ändern und prüfen, dass der Dialog erst nach erfolgreichem Cloud-Upload schließt.- [ ] Nach Neuladen und erneutem Anmelden kontrollieren, dass Datum und Eintrag dauerhaft erhalten sind.

Hinweis: Die Änderung verhindert eine voreilige Erfolgsmeldung beim Bearbeiten. Sie garantiert nicht, dass ein übergroßer Cloud-Spielstand oder ein Backend-Fehler automatisch behoben ist; der konkrete Test mit dem vorhandenen Spielstand bleibt erforderlich.


## Lokale verschlüsselte Notfallkopie: IndexedDB statt localStorage (Preview)

- [x] Große verschlüsselte Notfallkopien werden nicht mehr in den stark begrenzten localStorage geschrieben.
- [x] Separate IndexedDB-Datenbank `mva_secure_recovery` mit eigenem Speicherbereich für die Wiederherstellungskopien ergänzt.
- [x] Pro angemeldetem Cloud-Benutzer wird die verschlüsselte Nutzlast separat gespeichert; der Cloud-Spielstand und seine Verschlüsselung bleiben unverändert.
- [x] Fehler beim lokalen Backup werden weiterhin abgefangen und beeinträchtigen nicht den eigentlichen Cloud-Upload.
- [ ] Im Browser mit dem vorhandenen großen Spielstand prüfen, dass Cloud-Speicherung und lokale Notfallkopie erfolgreich abgeschlossen werden.
- [ ] Prüfen, dass mehrere Konten getrennte Wiederherstellungskopien erhalten und die IndexedDB-Daten nach Neuladen erhalten bleiben.

Hinweis: Die IndexedDB-Kopie ist eine lokale zusätzliche Sicherung auf diesem Browser/Gerät. Sie ist nicht mit einem geräteübergreifenden Backup gleichzusetzen. Die bestehenden Cloud-Daten und vorhandenen Medien werden durch diese Änderung nicht migriert oder gelöscht.


## Rückmeldung beim Speichern von Tagebucheinträgen (Preview)

- [x] Speichern-Button zeigt während eines laufenden Speichervorgangs „Speichert …“ und ist gegen Doppelklick gesperrt.
- [x] Im Cloud-Modus wird der Speicherstatus beim manuellen Speichern eines Tagebucheintrags sichtbar auf „Tagebucheintrag wird in der Cloud gespeichert …“ gesetzt.
- [x] Nach Abschluss wird die ursprüngliche Button-Beschriftung wiederhergestellt; Fehler bleiben sichtbar und der Dialog bleibt zur erneuten Speicherung geöffnet.
- [ ] Im Browser mit dem Switch²-Eintrag testen: Button-Rückmeldung, Statuswechsel und erfolgreiche Änderung des Datums.


## Cache-Aktualisierung für die Speichern-Rückmeldung (Preview)

- [x] Versionsparameter des eingebundenen `app.js` in `index.html` erhöht, damit Browser/CDN nicht weiter eine ältere JavaScript-Datei mit unverändertem Cache-Schlüssel verwenden.
- [ ] Nach Aktualisierung der Preview prüfen, dass der Klick auf „Änderungen speichern“ unmittelbar „Speichert …“ anzeigt.


### Phase 2 – Zielsetzung und kontrollierter Konsum (Preview umgesetzt)
- [x] Phase 2 parallel zu Phase 1 sichtbar machen; beide Bereiche bleiben geöffnet und Phase 2 ist als aktiv markiert.
- [x] Sechs Kategorien anbieten: Vaporizer, E-Zigarette, Tabakheater, Zigarette, Joint und Bong.
- [x] Kategorien einzeln aktivieren/deaktivieren; deaktivierte Kategorien aus der aktuellen Phase-2-Ansicht ausblenden, Tagebucheinträge und historische Daten jedoch erhalten.
- [x] Pro Kategorie ein Tageslimit, ein Wochenlimit und ein Ziel für konsumfreie Tage speichern.
- [x] Gesamtkonsum ausdrücklich als Anzahl der Sessions (Tagebucheinträge) zählen – keine Gramm-/Milliliter-Mengen.
- [x] Vorhandene Bezeichnungsfelder nach Kategorie zuordnen: Vaporizer = Sorte/Material, E-Zigarette = Liquid, Tabakheater = Sticks, Zigarette = Marke, Joint = Mischung, Bong = Sorte/Mischung.
- [x] Zufriedenheit auf einer Skala von 1 (sehr zufrieden) bis 7 (sehr unzufrieden) je Kategorie und Kalenderwoche speichern; frühere Wochenbewertungen bleiben erhalten.
- [ ] Noch ergänzen/prüfen: Tagesampel (Limit eingehalten/überschritten), Zielerreichung für konsumfreie Tage und bessere Zusammenfassung der Wochenziele.
- [ ] Prüfen, dass die Bezeichnungsfelder für Liquid, Sticks, Marke und Mischung im Tagebuch tatsächlich komfortabel gepflegt und aus den passenden Sammlungen auswählbar sind.
- [ ] Regressionstests für Zielwerte, Wochenwechsel, historische Bewertungen und deaktivierte Kategorien ergänzen.
- [ ] Preview-Praxistest auf iPhone und Desktop; Neuladen und Cloud-Synchronisierung prüfen.


## Strain Collection: Kategorie zuerst auswählen (Preview)

- [x] Freie Kategorie-Texteingabe durch Auswahl der sechs vorhandenen Konsumkategorien ersetzt.
- [x] Kategorieauswahl im Formular an den Anfang gestellt.
- [x] Vorhandene unbekannte Kategorieangaben beim Bearbeiten als übernommene Altangabe erhalten, bis eine neue Kategorie gewählt wird.
- [ ] Kategorienabhängige Formularfelder und Sammlungs-/Materialtypen im nächsten Schritt ergänzen.
- [ ] Bestehende Einträge prüfen und Kategoriezuordnung auf PC und iPhone testen.


### Ergänzung: App-Einstellungen als eigene Datengruppe
- Bei der Prüfung der tatsächlichen `app.js`-Nutzung wurde zusätzlich `db.settings` gefunden (u. a. benutzerdefinierte Vaping-Kategorien).
- Die neue Gruppenstruktur wurde deshalb von sechs auf sieben Gruppen erweitert: `settings` wird separat verschlüsselt und synchronisiert.
- Codec, Datengruppen-Modul, SQL-Einrichtungsanleitung und isolierte Tests wurden entsprechend angepasst.
- Die Live-App bleibt weiterhin auf dem bisherigen Legacy-Speicher; Migration und Aktivierung sind nicht erfolgt.

- Zusätzliche Sicherung: Der Migrations-Codec weist unbekannte Top-Level-Felder jetzt ausdrücklich zurück, statt sie beim Aufteilen stillschweigend zu verlieren. Ein entsprechender Negativtest wurde ergänzt.
- Die SQL-Anleitung enthält nun auch die Aktualisierung der `data_type`-Constraint für bereits zuvor angelegte `mva_data`-Tabellen, damit `settings` dort zulässig ist.

- Der Adapter für Datengruppen sendet jetzt bei jedem Lese- und Schreibaufruf explizit das Bearer-Token der angemeldeten Sitzung mit; Token-Erneuerung bleibt über `cloudFetch()` erhalten.

- CI-Lauf #142 für den vorherigen Cloud-Audit-Pfad erfolgreich.
- CI-Lauf #152 für den neuen Nur-Lese-Gruppenabgleich erfolgreich; die Tests decken vollständige Übereinstimmung, leeren Gruppenbestand und abweichende Inhalte ab.
- Ein echter Supabase-Live-Test mit angemeldetem Konto sowie iPhone-/Desktop- und Zwei-Konten-Prüfung stehen weiterhin aus.


### Ergänzung: Nur-lesender Abgleich der sieben Datengruppen
- [x] Im Bereich „Speicher & Backup“ eine zusätzliche Prüfung ergänzt, die den bisherigen verschlüsselten Cloud-Spielstand und die sieben getrennten Datengruppen ausschließlich liest.
- [x] Der Abgleich unterscheidet zwischen noch leerem Gruppen-Speicher, vollständiger Übereinstimmung, fehlenden Gruppen und abweichenden Inhalten.
- [x] Keine Schreib-, Migrations-, Lösch- oder Reparaturaktion: der bisherige Cloud-Spielstand bleibt unverändert.
- [x] Isolierte Tests für vollständige Übereinstimmung, leeren Gruppenbestand und abweichende Gruppe ergänzt.
- [ ] Read-only-Liveprüfung mit einem echten angemeldeten Supabase-Testkonto durchführen; dafür im Preview unter „Speicher & Backup“ den Button „Datengruppen abgleichen (nur lesen)“ ausführen und das Ergebnis prüfen.
- [ ] Erst nach dokumentierter Liveprüfung einen gesondert freizugebenden Migrationsschritt planen.


### Cloud-Abgleich: aktiven Entschlüsselungsschlüssel wiederverwenden
- [x] Ursache des fehlgeschlagenen Nur-Lese-Abgleichs gefunden: Das Login löscht das Kennwort nach erfolgreicher Anmeldung, während der spätere Audit erneut eine Schlüsselableitung aus diesem leeren Kennwort versuchte.
- [x] Entschlüsselung für Legacy-Spielstände und verschlüsselte Umschläge so angepasst, dass ein bereits für denselben Salt/Umschlag abgeleiteter Sitzungsschlüssel wiederverwendet wird; das Kennwort muss nicht im Speicher verbleiben.
- [ ] Regressionstest im Preview: Datengruppenabgleich nach regulärer Anmeldung für Legacy- und Umschlag-Format.


## 11. Sichere Übernahme der sieben Cloud-Datengruppen – Preview

- [x] Zweistufiger Ablauf ergänzt: vollständiges JSON-Backup aus dem entschlüsselten bisherigen Cloud-Spielstand erstellen, danach separate ausdrückliche Bestätigung vor dem Migrationsstart
- [x] Vor jeder Übertragung alle sieben Gruppen lesen und vergleichen; bereits identische Gruppen werden übersprungen
- [x] Vorhandene, aber abweichende Gruppen lösen einen vollständigen Sicherheitsstopp aus und werden nicht automatisch überschrieben
- [x] Zusätzlicher atomarer Schutz: neu anzulegende Gruppen werden mit erwarteter Revision 0 geschrieben; wird zwischen Vorprüfung und Schreibvorgang ein Datensatz angelegt, verhindert der Versionskonflikt ein Überschreiben
- [x] Fehlende Gruppen einzeln clientseitig mit AES-GCM verschlüsseln, schreiben und durch erneutes Lesen/Entschlüsseln verifizieren
- [x] Abschließenden Vergleich aller sieben Gruppen nach der Übertragung ergänzen
- [x] Legacy-Spielstand bleibt unangetastet; keine automatische Löschung, Umschaltung oder Migration von Produktionsdaten
- [x] Migration wird blockiert, solange eingebettete Foto-/PDF-Dateien oder ungültige Medienangaben im Spielstand gefunden werden; Medien müssen zuerst separat verifiziert migriert werden
- [ ] Preview-Praxistest mit dem bestehenden Benutzerkonto und vollständigem JSON-Backup durchführen
- [ ] Medienmigration separat implementieren und testen, bevor die sieben Gruppen mit eingebetteten Medien migriert werden
- [ ] Konfliktfall, Abbruch während einer Gruppe, Read-back und erneuter Start testen
- [ ] Erst nach vollständiger QA und ausdrücklicher Nutzerfreigabe die neue Datengruppen-Speicherung aktivieren; Legacy bleibt bis dahin Rückfallquelle

## 12. Verifizierte Medienmigration vor der Datengruppen-Übernahme – Preview

- [x] Separates Modul ergänzt, das eingebettete Data-URL-Fotos und PDFs im entschlüsselten Legacy-Spielstand erkennt.
- [x] Jede Datei vor dem Upload clientseitig mit AES-GCM verschlüsseln; keine Klartextdatei wird an Supabase Storage gesendet.
- [x] Uploads durch erneutes Herunterladen und Entschlüsseln sowie Größen- und SHA-256-Vergleich verifizieren (uploadVerified).
- [x] Byteidentische Dateien innerhalb desselben Migrationslaufs anhand SHA-256 nur einmal hochladen und dieselbe Referenz wiederverwenden.
- [x] Nur die für die neue Datengruppen-Migration vorbereitete In-Memory-Kopie erhält Cloud-Referenzen; der bisherige Legacy-Spielstand und das heruntergeladene JSON-Backup werden nicht umgeschrieben.
- [x] Vor dem Schreiben der sieben Datengruppen erneut prüfen, dass keine eingebetteten oder ungültigen Medienangaben übrig sind.
- [x] Bei Upload-, Entschlüsselungs- oder Verifikationsfehlern wird die Datengruppen-Migration gestoppt; die Legacy-Sicherung wird nicht verändert.
- [ ] Tests für Data-URL-Parsing, PDF-/Foto-Zuordnung, Duplikaterkennung, Uploadfehler und Verifikationsfehler ergänzen.
- [ ] Preview-Live-Test mit dem vorhandenen Konto: alle sieben Medienobjekte müssen erfolgreich hochgeladen und verifiziert werden; anschließend Datengruppen einzeln schreiben und vollständig zurücklesen.
- [ ] Abbruch-/Wiederholungsfall prüfen: bereits hochgeladene, aber noch nicht referenzierte Storage-Objekte können bei einem Abbruch als nicht referenzierte Dateien zurückbleiben; sie dürfen nicht automatisch gelöscht werden.
- [ ] Erst nach erfolgreichem Preview-Test und ausdrücklicher Freigabe den PR mergen. Production bleibt unberührt.

Hinweis: Ein erfolgreicher Medienupload allein ändert weder den Legacy-Spielstand noch die sieben Datengruppen. Die Gruppen werden erst danach und weiterhin mit Revision-0-Schutz angelegt. Ein Abbruch nach einzelnen erfolgreichen Uploads kann nicht referenzierte, verschlüsselte Objekte im privaten Bucket hinterlassen; diese werden aus Sicherheitsgründen nicht automatisch gelöscht.


## Kontrolliert Vapen – Schritt 3: Bilanz ziehen

- [x] Schritt 3 um eine kategoriespezifische Checkliste zur Bilanz des Vapingkonsums ergänzt.
- [x] Fragen (a) und (b): Anzahl der Sessions der vergangenen Woche und Sessions am stärksten Konsumtag als Zahlenfelder.
- [x] Fragen (c) und (d): Ja-/Nein-Kästchen; bei (c) zusätzlich Anzahl vapingfreier Tage sowie ein Textfeld zur Erklärung, bei (d) ein Textfeld zu den Gründen.
- [x] Fragen (e), (f) und (g): eigene mehrzeilige Antwortfelder.
- [x] Fragen und Antworten werden je aktiver Konsumkategorie getrennt angezeigt und gespeichert; Antworten können später bearbeitet und erneut gespeichert werden.
- [x] Speicherung über den bestehenden Spielstand und die vorhandene lokale-/Cloud-Speicherlogik; Übersetzungen für Deutsch, Englisch und Französisch ergänzt.
- [ ] Praxistest im Preview: alle Felder ausfüllen, speichern, Schritt verlassen, erneut öffnen und Werte kontrollieren; zusätzlich Ja/Nein-Auswahl und Cloud-Synchronisierung prüfen.



### 1.4.2 – Ursachenanalyse der abweichenden Datengruppen
- [x] Nur-Lese-Abgleich um eine datensparsame Detaildiagnose erweitert: Gruppengrößen und erste abweichende Feldpfade werden angezeigt, ohne Dateninhalte offenzulegen.
- [x] Diagnose verändert weder Legacy-Spielstand noch getrennte Datengruppen; keine Upload-, Schreib- oder Löschoperationen.
- [x] App-Cachekennung aktualisiert; JavaScript-Syntax lokal geprüft.
- [ ] Detailergebnis mit dem bestehenden Benutzerkonto in der Preview ausführen und die Abweichungspfade auswerten.
- [ ] Erst danach konkrete Ursache beheben und den Nur-Lese-Abgleich erneut ausführen.



### 1.4.3 – Datengruppen-Abgleich nach IDs und Medientypen
- [x] Tagebucheinträge im Nur-Lese-Audit anhand eindeutiger IDs statt Array-Positionen vergleichen; fehlende, zusätzliche, doppelte und geänderte IDs zählen.
- [x] Medienwerte nach eingebetteten Bildern/PDFs, Cloud-Referenzen, leeren Werten und anderen Datentypen unterscheiden.
- [x] XP-Werte beider Spielstände im Audit direkt gegenüberstellen.
- [x] Keine Dateninhalte von Tagebucheinträgen ausgeben; keine Schreib-, Upload-, Lösch- oder Reparaturaktion.
- [x] Cachekennung aktualisiert und JavaScript-Syntax geprüft.
- [ ] Neue Nur-Lese-Prüfung mit dem bestehenden Konto in der Preview ausführen und Ergebnis auswerten.


### 1.4.4 – Medien-Diagnose rekursiv korrigieren
- [x] Medien-Diagnose auf rekursive Suche im vollständigen jeweiligen Datengruppenobjekt umgestellt; Medien können dadurch auch in verschachtelten Feldern erkannt werden.
- [x] Ausgabe zeigt nur Pfade und Medientypen, keine Datei- oder Tagebuchinhalte.
- [x] Nur-Lese-Verhalten beibehalten; keine Cloud-Daten werden verändert.
- [x] Cachekennung aktualisiert und JavaScript-Syntax geprüft.
- [ ] Neue Medien-Diagnose in der Preview ausführen und die gefundenen Pfade auswerten.


### 1.4.5 – Fehlende Tagebucheinträge zeitlich zuordnen
- [x] Nur-Lese-Prüfung ergänzt: Datumswerte der acht ausschließlich im Altbestand vorhandenen Einträge ausgeben, ohne IDs oder Notiztexte offenzulegen.
- [x] Medienprüfung auf den vollständigen Altbestand und den rekonstruierten Satz aller sieben getrennten Gruppen erweitert.
- [x] Keine Schreib-, Upload- oder Löschoperationen; JavaScript-Syntax geprüft.
- [ ] Preview-Prüfung durch Nutzer und zeitliche Einordnung der acht Einträge.


### 1.4.6 – Datumswerte der fehlenden Einträge zuverlässig auslesen
- [x] Datumsdiagnose korrigiert: ISO-Datum, deutsches Datum und Zeitstempel (Sekunden/Millisekunden) werden erkannt.
- [x] Ausgabe beschränkt sich auf Datumswerte; keine IDs oder Notiztexte.
- [x] Nur-Lese-Verhalten beibehalten und JavaScript-Syntax geprüft.
- [ ] Preview-Ergebnis mit den acht fehlenden Einträgen auswerten.


### 1.4.7 – Vollständigkeit der acht fehlenden Tagebucheinträge (nur lesend)
- [x] Für die acht nur im Altbestand vorhandenen Einträge Datum, Uhrzeit und Kategorie ermitteln.
- [x] Anzahl ausgefüllter Detailfelder sowie Vorhandensein von Gerät, Material, Nutzungsmaß und Notizen ausgeben.
- [x] Notiztexte und IDs bleiben verborgen; es werden nur Feldnamen und Textlängen angezeigt.
- [x] Diagnose bleibt rein lesend; keine Übernahme, Löschung oder Änderung.
- [x] JavaScript-Syntax geprüft und Cache-Schlüssel auf 1.6.6 aktualisiert.
- [ ] Ergebnis im Preview prüfen und die acht Einträge fachlich einordnen.


### 1.4.8 – Gezielte Ergänzung der acht fehlenden Tagebucheinträge

- [x] Separaten, ausdrücklich ausgelösten Übernahmeweg ergänzt; die allgemeine Gruppenmigration wird dafür nicht verwendet
- [x] Vor dem Schreiben vollständiges Backup und unveränderten Legacy-Spielstand verlangen
- [x] Nur fehlende Einträge per ID ergänzen; vorhandene Einträge müssen vollständig mit dem Legacy-Bestand übereinstimmen
- [x] Sicherheitsstopps bei fehlenden/duplizierten IDs, fremden oder abweichenden Einträgen und verändertem Bestandsumfang
- [x] Optimistisches Schreiben mit erwarteter Revision und anschließendem entschlüsselten Read-back aller Einträge
- [x] Andere Datengruppen, Medien und XP bleiben unangetastet
- [x] JavaScript-Syntax geprüft; Cache-Version auf 1.6.9 angehoben
- [ ] Nach Deployment Backup erneut erstellen, die acht Einträge ausdrücklich ergänzen und Ergebnis vom Nutzer bestätigen


### 1.4.9 – Gezielte XP-Korrektur in der getrennten Spielgruppe

- [x] Separaten XP-Korrekturweg ergänzt; die allgemeine Gruppenmigration wird nicht verwendet
- [x] Vollständiges Backup und unveränderten Legacy-Spielstand als Voraussetzung
- [x] Nur-Lese-Sicherheitsprüfung: alle Felder außer XP müssen zwischen Altbestand und getrennter Gruppe identisch sein
- [x] Erwartete Ausgangswerte 123 (Altbestand) und 96 (getrennt) werden vor dem Schreiben erneut geprüft
- [x] Ausschließlich XP wird geändert; Coins, Quests, Kurse und übrige Felder bleiben unverändert
- [x] Optimistisches Schreiben mit erwarteter Revision und entschlüsselter Read-back-Prüfung
- [x] JavaScript-Syntax geprüft; Cachekennung aktualisiert- [ ] In Preview frisches Backup über den Backup-Button im Migrationsbereich erstellen und XP-Korrektur ausdrücklich bestätigen



## Startseite: rollierende Vaping-Session-Übersicht (Preview)

- [x] Statistik-Tabelle unter den bisherigen Startseiten-Inhalten und oberhalb des „Wir unterstützen“-Fußbereichs ergänzt.
- [x] Sieben-Tage-Zeitraum standardmäßig mit dem heutigen Datum als rechtem/letztem Tag; die sechs vorherigen Tage stehen links davon.
- [x] Datumsfeld und Pfeilnavigation ergänzt; jeder Pfeilklick verschiebt den Zeitraum um genau einen Kalendertag.
- [x] Vaporizer, E-Zigarette und Tabakheater nach vier Zeitfenstern sowie Tages- und Zeitraumssummen ausgewertet.
- [x] Sessions werden aus Tagebucheinträgen berechnet; Einträge ohne Uhrzeit zählen zu Tages-/Zeitraumssummen, nicht zu Zeitfenstern.
- [x] Tabelle passt sich der gewählten App-Sprache an und ist auf schmalen Displays horizontal scrollbar.
- [x] Aktueller Kalendertag in der Tabelle farblich über die gesamte Spalte hervorgehoben und mit „Heute“ gekennzeichnet (PR #119).
- [x] Cache-Versionen nach der Hervorhebung aktualisiert (PR #120).
- [x] Uhrzeit-Erkennung erweitert: gespeicherte Uhrzeiten, Zeitstempel und alternative Zeitfelder werden berücksichtigt (PR #121).
- [x] Alle einzelnen Uhrzeitfelder zeigen numerische Werte einschließlich `0` statt eines Gedankenstrichs; Wochenwerte je Zeitfenster ebenfalls numerisch (PR #121).
- [ ] Preview-Praxistest mit echten Tagebucheinträgen, fehlenden Uhrzeiten, Datumswechsel und Pfeilnavigation auf Desktop/iPhone.


### 1.4.2 – Bytegenauer Nur-Lese-Abgleich vorhandener Medienreferenzen
- [x] Ergänzt eine separate Prüfung, die eingebettete Legacy-Bilder/PDFs den passenden Referenzen in den sieben getrennten Datengruppen über ihre Feldpfade zuordnet.
- [x] Lädt vorhandene Referenzen herunter, entschlüsselt sie und vergleicht Dateigröße sowie SHA-256 mit dem eingebetteten Original.
- [x] Meldet fehlende, abweichende und nicht abrufbare Dateien getrennt.
- [x] Ausschließlich lesend: keine Uploads, Schreibvorgänge, Löschungen oder Änderungen an Referenzen.
- [ ] Preview-Liveprüfung mit dem bestehenden Konto durchführen und alle sieben Mediendateien bytegenau bestätigen.
- [ ] Erst nach erfolgreichem Abgleich eine separate, wiederholbare Medienmigration für tatsächlich fehlende Referenzen freigeben.


### Medienreferenzprüfung – Korrektur der Array-Pfadzuordnung
- [x] Fehler behoben: Array-Indizes wie `devices[0]` wurden fälschlich als Datengruppenname interpretiert; Gruppennamen werden jetzt vor dem Array-Index erkannt.
- [x] Legacy-Feldname `Fotos` wird korrekt der getrennten Gruppe `photos` zugeordnet.
- [x] Zwei vorhandene Fotos im Preview-Testkonto erneut geprüft: beide per authentifiziertem GET abgerufen, AES-GCM-entschlüsselt, Dateigröße und SHA-256 geprüft; beide bytegenau identisch zum Legacy-Original (29.11.2026, Nutzerprüfung; 0 Schreibzugriffe/Uploads/RPCs).
- [x] Gesamte Nur-Leseprüfung so erweitert, dass Fotos anhand entschlüsselter Bytes statt anhand unterschiedlicher Speicherrepräsentationen verglichen werden (PR #145).
- [x] Gesamte Nur-Lese-Liveprüfung im Preview-Testkonto bestanden: 7/7 Datengruppen vorhanden und exakt passend; 89 Einträge, 21 Geräte, 1 Sorte, 2 Fotos; Fotos zusätzlich 2/2 bytegenau bestätigt; keine fehlenden/abweichenden Gruppen (29.11.2026, Nutzerprüfung).
- [x] Prüfung blieb vollständig lesend: 0 Schreibzugriffe, 0 RPC-Aufrufe, 0 Änderungen.
- [ ] Als Nächstes echte Supabase-Auth-/Cloud-Zugriffsschicht weiterhin isoliert gegen das bestehende Testkonto prüfen; reguläre App-Speichervorgänge erst nach gesonderter Freigabe umstellen.

### Atomare Cloud-Migration – SQL-Vorlage vor Live-Einrichtung geprüft (28.11.2026)
- [x] Vorhandene Tabelle, sieben erlaubte Datengruppen, Primärschlüssel und RLS-Policies im Supabase-Projekt ausschließlich lesend geprüft.
- [x] Bestehende Funktion `mva_write_data(text,jsonb,bigint)` eingesehen; sie bleibt unverändert.
- [x] Batch-SQL-Vorlage gehärtet: fehlende JSON-Pflichtfelder `v` und `algorithm` werden ausdrücklich zurückgewiesen.
- [x] Korrigierte Batch-Funktion im Supabase-Projekt eingerichtet; Verifikation bestätigt `security_definer=false`, Ausführung für `authenticated=true`, für `anon=false`.
- [x] Live-Migrationsprobe im Preview-Testkonto erfolgreich: JSON-Backup erstellt; alle sieben Datengruppen migriert und nach erneutem Lesen/Entschlüsseln vollständig bestätigt; Legacy-Sicherung unverändert.
- [x] Medienprüfung nach Migration: 2 von 2 Fotos bytegenau bestätigt, keine fehlenden oder abweichenden Referenzen.
- [x] Vollständigkeitsprüfungen: 89 von 89 Tagebucheinträge vorhanden; XP-Wert 37 in beiden Spielständen identisch; keine zusätzlichen Schreibvorgänge bei diesen Prüfungen.
- [x] Separaten Live-Konflikt-/Rollback-Test bestanden: `MVA_REVISION_CONFLICT` wurde erkannt; beide Gruppen blieben unverändert und die erste Änderung wurde vollständig zurückgerollt.
- [x] Live-Timeout-Test bestanden: simulierter Antwortabbruch nach Commit wurde durch entschlüsselten Read-back erkannt; beide Gruppen wurden korrekt als gespeichert bestätigt.
- [ ] Normale App-Schreibvorgänge bleiben bis zur gesonderten Freigabe auf dem bisherigen Speicher.


## Kontrollierte Cloud-Schreibkoordination – Vorbereitung (Preview, 28.11.2026)

- [x] Isoliertes Modul `cloud-save-coordinator.js` ergänzt; noch nicht mit `app.js` verbunden.
- [x] Vor jedem Gruppenschreibvorgang vollständigen Abgleich gegen den zuvor bestätigten Legacy-Spielstand verlangen.
- [x] Vor dem Cloud-Schreiben eine lokal dauerhaft gespeicherte und zurückgelesene Notfallkopie über einen verpflichtenden Callback verlangen.
- [x] Änderungen ausschließlich über den atomaren Batch-Schreibweg mit erwarteten Revisionen übergeben.
- [x] Nach erfolgreichem Schreiben alle sieben Gruppen erneut lesen und entschlüsselt mit dem Ziel-Spielstand vergleichen.
- [x] Bei Baseline-Abweichung, fehlender Notfallkopie, Versionskonflikt oder Read-back-Abweichung sicher stoppen.
- [x] Kein automatischer Rückschreib-Fallback auf den Legacy-Speicher; keine automatische Löschung oder Reparatur.
- [x] Eigenständige Simulationstestseite ergänzt: `tests/cloud-save-coordinator-test.html`.
- [x] Neue Koordinator-Simulationen im Preview-Browser ausgeführt; alle sechs Tests bestanden (Nutzerprüfung, 28.11.2026).
- [ ] Erst danach den Recovery-Callback konkret an die vorhandene IndexedDB-Notfallkopie anbinden und separat testen.
- [ ] Erst nach separaten Tests von Login, Offline-/Timeout-Fällen, mehreren Geräten und Wiederherstellung eine spätere App-Integration planen.
- [ ] Normale App-Speichervorgänge bleiben bis zur ausdrücklichen Freigabe auf dem bisherigen Legacy-Speicherweg.

**Sicherheitsgrenze:** Der Recovery-Store speichert ausschließlich lokal im jeweiligen Browserprofil; er ist keine geräteübergreifende oder externe Sicherung. Browserdaten können durch Browserbereinigung, Profilverlust oder Geräteverlust verloren gehen. Das Modul ist nicht in `app.js` eingebunden und wird noch nicht von regulären Speichervorgängen aufgerufen. Production und bestehende Nutzerdaten werden nicht verändert.


## Lokale IndexedDB-Notfallkopie – Vorbereitung (Preview, 28.11.2026)

- [x] Eigenständigen lokalen Recovery-Store mit IndexedDB ergänzt; keine Supabase- oder Netzwerkzugriffe.
- [x] Vollständige Legacy- und Ziel-Spielstände zusammen mit Baseline-Prüfung und erwarteten Revisionen als Recovery-Paket speichern.
- [x] Jede Sicherung erhält eine eigene ID und Zeitangabe; vorhandene Sicherungen werden nicht überschrieben oder automatisch gelöscht.
- [x] Sicherungen sind an die übergebene Supabase-Auth-Benutzer-ID gebunden; Abruf unter einer anderen Benutzer-ID wird verweigert.
- [x] SHA-256-Prüfsumme und erneuter Read-back nach erfolgreichem IndexedDB-Commit; Callback bestätigt erst danach mit `true`.
- [x] Separate Browser-Testseite mit ausschließlich synthetischen Daten ergänzt.
- [x] Browser-Testseite in Preview ausgeführt; alle sechs IndexedDB-Recovery-Simulationen bestanden (Nutzerprüfung, 28.11.2026).
- [ ] Fehler-/Quota-/Transaktionsabbruch unter realen Browserbedingungen weiter prüfen; bei jedem Fehler muss der Cloud-Schreibkoordinator sicher stoppen.
- [ ] Recovery-Kopie später in der App-Oberfläche auffindbar und wiederherstellbar machen, bevor die reguläre App-Integration erwogen wird.
- [x] Isolierten Auth-Adapter ergänzt: Benutzer-ID wird bei jedem Recovery-Aufruf über `supabase.auth.getUser()` ermittelt; keine frei übergebene Benutzer-ID.
- [ ] Auth-Adapter-Simulationen im Preview-Browser ausführen.
- [ ] Erst nach separater Freigabe den Auth-Adapter mit dem Cloud-Schreibkoordinator verbinden; noch keine App-Integration.
- [ ] Normale App-Speichervorgänge bleiben bis zur ausdrücklichen Freigabe unverändert auf dem Legacy-Speicherweg.

**Hinweis:** IndexedDB ist persistenter lokaler Browser-Speicher, aber keine Garantie gegen Browserdatenlöschung, Geräteverlust oder Defekt. Die Sicherung bleibt auf diesem Browserprofil und wird nicht automatisch in die Cloud oder auf andere Geräte übertragen.


## Supabase-Auth-gebundene Recovery-Identität – isolierte Vorbereitung (Preview, 28.11.2026)

- [x] Neues Modul `cloud-auth-bound-recovery.js` ergänzt; es bezieht die Benutzer-ID ausschließlich aus `supabase.auth.getUser()`.
- [x] Auth wird bei jedem Speichervorgang erneut geprüft; fehlender Benutzer oder Auth-Fehler stoppt vor dem Recovery-Schreiben.
- [x] Keine Benutzer-ID kann als Callback-Argument vorgegeben oder eingeschleust werden.
- [x] Eigenständige Simulationstestseite mit synthetischen Auth-Antworten ergänzt: `tests/cloud-auth-bound-recovery-test.html`.
- [x] Auth-Recovery-Simulationen im Preview-Browser ausgeführt; alle fünf Tests bestanden (Nutzerprüfung, 29.11.2026).
- [ ] Erst nach gesonderter Freigabe den Adapter mit Recovery-Store und Cloud-Schreibkoordinator verbinden.
- [ ] Vor jeder App-Integration echte Supabase-Auth-Sitzung, Kontowechsel, abgelaufene Sitzung und Offline-/Auth-Fehler separat prüfen.

**Sicherheitsgrenze:** Der Adapter ist isoliert und noch nicht in `app.js` oder den regulären Speicherweg eingebunden. Er führt keine Supabase-Datenbankzugriffe aus und verändert keine vorhandenen Spielstände. Production bleibt unverändert.


## Zusammengesetzte Cloud-Recovery-Schreibkette – isolierte Preview-Simulation (29.11.2026)

- [x] Neues Modul `cloud-save-pipeline.js` verbindet Auth-gebundene Recovery-Identität, IndexedDB-Recovery-Store und Cloud-Schreibkoordinator.
- [x] Die Benutzer-ID wird bei jedem veränderten Speichervorgang erneut ausschließlich über `supabase.auth.getUser()` ermittelt; der Aufrufer kann keine Benutzer-ID vorgeben.
- [x] Ablauf: Legacy-Baseline prüfen → authentifizierte Recovery-Kopie dauerhaft in IndexedDB speichern und intern zurücklesen/verifizieren → erst danach atomaren Cloud-Schreibweg aufrufen → anschließend alle sieben Gruppen zurücklesen und vergleichen.
- [x] Unveränderte Spielstände erzeugen weder Recovery-Kopie noch Cloud-Schreibzugriff.
- [x] Isolierte Simulationstestseite `tests/cloud-save-pipeline-test.html` mit echtem IndexedDB-Recovery-Store und ausschließlich synthetischer Auth-/Cloud-Simulation ergänzt.
- [x] In Preview ausgeführt; alle neun Pipeline-Simulationen bestanden (Nutzerprüfung, 29.11.2026): Recovery vor Cloud-Schreiben, unveränderter Stand ohne Schreibzugriff, fehlender Benutzer/Auth-Fehler, IndexedDB-Ausfall, Versionskonflikt, Read-back-Abweichung, Kontotrennung und Baseline-Sicherheitsstopp.
- [ ] Erst nach erfolgreicher Simulation und separater Freigabe echte Supabase-Auth-Sitzung und reale Cloud-Zugriffsschicht in einem gesonderten Schritt prüfen.
- [ ] Keine Integration in `app.js`; normale App-Speichervorgänge bleiben unverändert auf dem Legacy-Speicherweg.
- [ ] Keine Produktionsänderung und keine Veränderung/Löschung vorhandener Nutzer-, Tagebuch- oder Mediendaten.

**Sicherheitsgrenze:** Diese Pipeline ist nur eine isolierte Zusammensetzung. Ihre Testseite verwendet simulierte Auth- und Cloud-Antworten; sie ist kein echter Supabase-Live-Test und aktiviert keine reguläre Synchronisierung. Die lokalen Testdaten liegen in einer eigens benannten IndexedDB-Datenbank, die der Test nach Abschluss löscht.

## Kontrolliert Vapen – Schritt 2 (29.11.2026)
- [x] Pro-&-Kontra-Reflexionsbereich oberhalb der bestehenden Vierfeldertafel in Preview ergänzt.
- [x] Körperliche Auswirkungen als Checkbox-Liste sowie Textfelder für negative/positive Lebensbereiche, persönlichen Nutzen, drei wichtigste Reduktionsgründe und Notizen ergänzt.
- [x] Neue Antworten werden getrennt von der bestehenden Vierfeldertafel in `controlledVaping.step2Reflection` gespeichert.
- [x] Reflexionsbereich optisch überarbeitet: körperliche Auswirkungen in vier Spalten (Tablet drei, Mobil zwei), weitere Textfelder in übersichtlichen Karten und deutlich vergrößerte Eingabeflächen; Platzhaltertexte „Eingabefeld/Eingabebereich“ entfernt.
- [ ] Browserprüfung in Preview durchführen; Eingaben speichern, Seite verlassen und erneut öffnen, um die Wiederherstellung zu prüfen.- [ ] Englische und französische Übersetzungen für den neuen Reflexionsbereich ergänzen.


## Cloud-Speicherung – echte Authentifizierung und Read-only-Zugriffsadapter (29.11.2026)
- [x] Isolierten Adapter `cloud-readonly-access.js` ergänzt: bindet den bestätigten Auth-Benutzer und den entschlüsselten AES-Schlüssel an den vorhandenen `MVAEncryptedData`-Lesepfad.
- [x] Adapter stellt ausschließlich `read` und `readAll` bereit; Request-Guard erlaubt ausschließlich GET auf `mva_data`. Schreibmethoden, RPC, Upload und Löschung sind technisch gesperrt.
- [x] Separate Preview-Prüfseite ergänzt: echte Supabase-Passwortanmeldung, serverseitige Identitätsbestätigung, Legacy-SELECT/Entschlüsselung und anschließender Read-back/Entschlüsselung aller sieben Datengruppen.
- [ ] Neue Prüfseite mit dem Preview-Testkonto ausführen und Ergebnis hier dokumentieren.
- [ ] Bei erfolgreichem Lauf anschließend separat die echte Schreibschnittstelle in einem isolierten Testkonto bzw. einer eigens dafür vorgesehenen Teststruktur prüfen. Das bestehende Konto mit 89 Einträgen und Medien bleibt unangetastet.
- [ ] Erst nach erfolgreicher Auth-, Lese- und isolierter Schreibprüfung sowie ausdrücklicher Freigabe über eine mögliche Anbindung an `app.js` entscheiden.

**Sicherheitsgrenze:** Diese Adapter-/Prüfseitenänderung ändert weder `app.js` noch den normalen Speicherweg. Sie führt keine Cloud-Schreibzugriffe aus. Produktion bleibt unverändert.


## Ergebnis: echte Supabase-Authentifizierung und Read-only-Cloudzugriff (29.11.2026)
- [x] Echte Supabase-Passwortanmeldung erfolgreich bestätigt; Auth-Benutzer-ID serverseitig verifiziert.
- [x] Legacy-Spielstand erfolgreich gelesen und entschlüsselt: 89 Einträge, 21 Geräte, 1 Sorte, 2 Fotos.
- [x] Read-only-Adapter mit echter Sitzung ausgeführt; alle sieben Datengruppen erfolgreich gelesen und entschlüsselt:
  - entries Revision 2
  - devices Revision 2
  - strains Revision 1
  - photos Revision 1 (2 Medienreferenzen)
  - game Revision 1
  - controlledVaping Revision 1
  - settings Revision 1
- [x] Keine fehlenden oder ungültigen Gruppen; keine Abweichungen bei den sechs Nicht-Mediengruppen. Fotostruktur und Anzahl stimmen überein.
- [x] Lauf bestätigte: 0 Schreibzugriffe, 0 RPC-Aufrufe, 0 Uploads, 0 Änderungen.
- [ ] Als nächste separate Phase einen echten Schreib-/Read-back-Test ausschließlich mit einem eigens dafür vorgesehenen isolierten Testkonto oder Testdatensatz vorbereiten. Das bestehende Testkonto mit 89 Einträgen und seinen Medien bleibt unangetastet.
- [ ] Keine Anbindung an `app.js` oder Aktivierung des regulären Speicherwegs ohne erfolgreiche isolierte Schreibprüfung und ausdrückliche Freigabe.

**Einordnung:** Dieser Lauf belegt echte Authentifizierung und entschlüsselten Live-Lesezugriff auf alle sieben Gruppen. Die Fotomedien selbst wurden in diesem Lauf nicht erneut bytegenau geladen; deren Bytegleichheit wurde bereits in der vorherigen separaten Nur-Leseprüfung bestätigt.


## Erstmigration eines bestehenden Legacy-Kontos – Planung (29.11.2026)
- [x] Read-only-Vorprüfung des Legacy-Testkontos abgeschlossen: 9 Einträge, 22 Geräte, 2 Sorten, 1 Foto (29.107 Bytes), 0/7 Datengruppen, 7/7 lokal gültig, keine unbekannten Felder oder ungültigen Medien.
- [x] Sicherheitsentscheidung dokumentiert: Für 0/7-Gruppen-Konten ist `MVACloudSyncPreflight.prepare()` ungeeignet, da es bereits vorhandene, exakt passende Gruppen verlangt.
- [x] Separaten Ablauf mit erneuter Auth-/Baseline-/0-von-7-Prüfung, lokaler Recovery vor Storage-Schreibzugriffen, verifiziertem Medienupload, zweiter finaler Recovery-Kopie, atomarem 7-Gruppen-Batch (Revision 0) und vollständigem Read-back spezifiziert.
- [x] Fehlerregeln dokumentiert: kein automatisches Überschreiben, keine Teilmigration, keine Legacy-Rückschreibung und keine automatische Löschung hochgeladener Medien.
- [ ] Isolierten Migrationssimulator mit synthetischen Auth-, Storage- und Datenbankantworten implementieren und testen.
- [ ] Nach bestandenen Simulationen separat um Freigabe für einen echten Live-Test mit dem bestehenden Legacy-Testkonto bitten.
- [ ] Keine App-Integration und keine Production-Änderung ohne weitere ausdrückliche Freigabe.

**Sicherheitsgrenze:** Diese Planungsänderung führt keinerlei Authentifizierung, Storage-Upload, RPC oder Datenbank-Schreibzugriff aus. Das Legacy-Testkonto und das Hauptkonto bleiben unverändert.


## Isolierter Legacy-Erstmigrations-Simulator (29.11.2026)
- [x] Eigenständigen Koordinator `cloud-legacy-first-migration.js` erstellt; nicht mit `app.js` verbunden und ohne eigene Netzwerkzugriffe.
- [x] Ablauf verlangt bestätigte Auth-ID, gültigen Legacy-Snapshot, 0/7 fehlende Datengruppen mit Revision 0 und gültige Medieninventur.
- [x] Vollständige lokale Recovery-Kopie vor Medienupload sowie zweite Recovery-Kopie mit finalen Medienreferenzen; beide müssen per Read-back bestätigt werden.
- [x] Medien werden über den bestehenden AES-GCM-Upload mit Download-/Hashprüfung vorbereitet; danach werden die ursprünglichen Bytes gegen die verschlüsselten Cloud-Referenzen geprüft.
- [x] Unmittelbar vor dem Datenbank-Schreibvorgang werden Auth-ID, Legacy-Baseline und 0/7-Gruppenstatus erneut geprüft.
- [x] Einziger Datenbank-Schreibvorgang ist ein atomarer Batch über exakt sieben Gruppen mit erwarteter Revision 0; Erfolg erfordert Read-back aller sieben Gruppen mit Revision 1.
- [x] Timeout nach Commit wird ausschließlich durch vollständigen Read-back bestätigt; keine automatische Wiederholung, keine Legacy-Rückschreibung und keine automatische Bereinigung bereits bestätigter Medien.
- [x] Eigenständige Simulationsseite mit synthetischen Auth-, Datenbank- und Storage-Adaptern angelegt: `tests/cloud-legacy-first-migration-test.html`.
- [ ] Simulationen im Browser ausführen und Ergebnis prüfen. Die Seite verwendet nur synthetische Daten und eine temporäre IndexedDB-Testdatenbank.
- [ ] Erst nach bestandenem Simulationstest separat über einen echten Live-Migrationstest des alten Legacy-Testkontos entscheiden.

**Sicherheitsgrenze:** Die Implementierung ist ein isolierter Prototyp. Noch kein echter Supabase-Login, kein Storage-Upload, kein RPC und kein Schreiben in `mva_data`. `app.js`, normaler Speicherweg, das Hauptkonto und Production bleiben unverändert.


## Kontrolliert Vapen – Schritt 4: Konsumziele festlegen
- [x] Schritt 4 mit Einführung zur Festlegung wöchentlicher Konsumziele ergänzt.
- [x] Abschnitt „Kategorien auswählen“ ergänzt.
- [x] Abschnitt „Konsumtagebuch führen“ mit Hinweis auf die tägliche Dokumentation ergänzt.
- [x] Deutsche, englische und französische Textvarianten ergänzt.


## Älteres Legacy-Testkonto – Read-only-Vorprüfung und Runbook (30.11.2026)
- [x] Echte Read-only-Vorprüfung bestanden: 9 Einträge, 22 Geräte, 2 Sorten, 1 Foto (29.107 Bytes), 0/7 Gruppen, 7/7 Gruppenaufteilung gültig.
- [x] Keine unbekannten Felder oder ungültigen Medien; 0 Schreibzugriffe, 0 RPC-Aufrufe, 0 Uploads, 0 Änderungen.
- [x] Isolierter Erstmigrations-Simulator mit synthetischen Adaptern: 13/13 Szenarien bestanden.
- [x] Separates Runbook mit Auth-/Baseline-/0-von-7-Prüfungen, zwei Recovery-Kopien, verschlüsseltem Foto-Upload mit Byteprüfung, atomarem 7-Gruppen-Batch und vollständigem Read-back vorbereitet: `docs/legacy-account-first-migration-runbook.md`.
- [ ] Runbook-PR prüfen und mergen.
- [ ] Vor jedem echten Medienupload oder Datenbank-Schreibzugriff ausdrückliche Freigabe für genau dieses ältere Preview-Testkonto einholen.

**Sicherheitsgrenze:** Runbook und Roadmap ändern keine Supabase-Daten. Keine Live-Migration, kein Upload, kein RPC, keine Änderung an `app.js`, Haupttestkonto oder Production.

## Preview-Cloudspeicherung – Live-Smoke-Test und Medienprüfung (09.12.2026)

- [x] Für das isolierte Preview-Testkonto die Runtime-Speicherung aktiviert und Legacy-Schreibzugriffe serverseitig gesperrt; Production und Dokumentationskonto blieben unberührt.
- [x] Nach erneuter Anmeldung blieb ein neuer Tagebucheintrag nach Neuladen erhalten. Revisionen: `entries` 11→12, `game` 5→6 und `strains` 2→3; das entspricht Tagebucheintrag, XP und gleichzeitig gespeicherter Testsorte.
- [x] Neues Testgerät blieb nach Neuladen erhalten. Nur `devices` stieg von Revision 1 auf 2; die übrigen sechs Gruppen blieben unverändert.
- [x] Alle sieben Runtime-Datengruppen sind weiterhin vorhanden.
- [x] Nur-Lese-Medienprüfung unverändert abgeschlossen; sie zeigte eine Abweichung zwischen aktuellem Runtime-Spielstand und Legacy-`mva_saves`. Es wurden keine Daten verändert.
- [x] Ursache im Preview-Code gefunden: `runCloudAudit()` verglich auch bei Runtime-Konten ausschließlich den alten Legacy-Spielstand.
- [x] Preview-Medienprüfung angepasst: Bei Runtime-Konten wird der aktuelle entschlüsselte Stand über `cloudRuntime.assertCurrent(db)` gegen alle sieben Gruppen geprüft; die Runtime-Auswertung bleibt lesend. Änderung in Commit `c33891c1`.
- [x] Nach GitHub-Pages-Deployment den Runtime-Medienbestand erneut nur lesend geprüft: 7/7 Cloud-Dateien bytegenau bestätigt, keine fehlenden oder abweichenden Referenzen (11.12.2026).

**Sicherheitsgrenze:** Die Änderung betrifft nur die Preview-Prüffunktion. Sie schreibt, lädt oder löscht keine Cloud-Daten. Production bleibt unverändert.

## Kontrolliert Vapen – Schritt 11: Platzhalter für angekündigte Inhalte (09.12.2026)

- [x] In der Preview im Inhaltsbereich von Schritt 11 einen roten Hinweis ergänzt: „Folgt noch“ (englisch/französisch lokalisiert).
- [x] Cache-Schlüssel für `app.js` aktualisiert, damit die Preview die neue Darstellung lädt.
- [ ] Vom Nutzer angekündigte Inhalte vom iPhone einbauen und den Platzhalter durch die Tabelle/Inhalte ersetzen.

**Sicherheitsgrenze:** Preview-Oberfläche und Roadmap geändert; keine Cloud-Spielstände oder Produktionsdateien verändert.

## Dokumentationskonto – Runtime-Speicherung freigeschaltet (09.12.2026)

- [x] Vorprüfung für das Dokumentationskonto: 7/7 Datengruppen stimmen mit dem bisherigen Cloud-Spielstand überein.
- [x] Alle 7 Mediendateien wurden bytegenau bestätigt; keine fehlenden, abweichenden oder nicht abrufbaren Referenzen.
- [x] `mva_preview_runtime=true` und `mva_legacy_writes_blocked=true` für das ausgewählte Dokumentationskonto gesetzt.
- [x] Nach Ab- und erneuter Anmeldung in der Preview waren die bisherigen Daten sichtbar.
- [x] Regulären Dokumentationseintrag nach der Aktivierung gespeichert; Nutzer bestätigte Erhalt nach erneutem Anmelden (11.12.2026).

**Sicherheitsgrenze:** Aktivierung gilt für die Preview. Produktionsversion und Produktionsspeicherung bleiben unverändert.


## Open-Source-Lizenz und öffentliche Informationen (11.12.2026)

- [x] MIT-Lizenz für MVA-eigene Bestandteile in Hauptprojekt und Preview eingetragen.
- [x] Drittinhalte wie Websitecang-Kursmaterial, DHV-Logo und gekennzeichnete Quellen ausdrücklich ausgenommen.
- [x] Info-Seite, Leitbild, AGB, Datenschutz- und Datensicherheitsblatt um Lizenzumfang und die Trennung von Lizenz- und Repository-Schreibrechten ergänzt.
- [ ] Vor allgemeiner Veröffentlichung alle Drittmaterialien und Quellenvermerke weiter prüfen.


## Cloud-Speicherung und Release-Bereitschaft (11.12.2026)

- [x] Isolierte Runtime-Simulation: 7/7 bestanden (keine echte Cloud-Verbindung).
- [x] Integrierte Speicherpipeline: 9/9 bestanden (simulierte Auth-/Cloud-Adapter; eigens benannte Test-IndexedDB wurde gelöscht).
- [x] Legacy-Erstmigrations-Simulator: 13/13 bestanden (nur synthetische Testdaten, keine Uploads oder Live-Schreibzugriffe).
- [x] Verschlüsselte Datengruppen-Simulation: alle 22 Prüfpunkte bestanden (AES-GCM, Revisionen, Konflikte, Nutzerbindung, Medienreferenzen und Read-back).
- [x] Regulärer Tagebucheintrag im Preview-Dokumentationskonto wurde vom Nutzer nach Neuladen und erneutem Anmelden bestätigt.
- [x] Runtime-Medienbestand nach dem Pages-Deployment ausschließlich lesend geprüft: 7/7 Dateien bytegenau bestätigt.
- [x] Cloud→Lokal→Cloud-Rundwechsel im Preview-Dokumentationskonto durchgeführt: lokaler Spielstand wurde vollständig angezeigt; nach erneuter Anmeldung war der Cloud-Spielstand wieder aktiv und die Bestandszahlen stimmten überein. Cloud-Daten blieben unverändert.
- [x] Recovery-Karte in der Preview ergänzt: lokale verschlüsselte Recovery-Kopie nur lesend prüfen; eine erneute Synchronisierung braucht eine ausdrückliche Bestätigung; bei Konflikten wird gestoppt.
- [x] Read-only-Prüfung im Dokumentationskonto bestätigt: neueste Recovery-Kopie war bereits im Cloud-Stand enthalten; es erfolgte keine Synchronisierung oder Cloud-Änderung.
- [ ] Kurzzeitige Netzwerkunterbrechung und anschließende Synchronisierung im Preview-Konto praktisch prüfen und dokumentieren.
- [ ] Erst nach bestandenen Live-Gates einen Produktions-Release-Kandidaten erstellen und separat freigeben.

**Einordnung:** Die Simulationen belegen die isolierten Speicherbausteine, nicht den erfolgreichen Live-Rundlauf mit einem echten Preview-Konto. Keine Live-Cloud-Daten wurden durch diese Tests gelesen oder verändert; die Hauptversion bleibt unverändert.


### Ergebnisse der nur lesenden Live-Prüfung (11.12.2026)

- [x] Runtime-Spielstand: 7 Cloud-Medienreferenzen, keine eingebetteten Dateien im JSON; keine Änderungen.
- [x] Medienabruf und Bytevergleich: 7/7 bestätigt; 0 fehlend, 0 abweichend, 0 nicht abrufbar.
- [x] Gruppenvergleich: keine Konflikte bei übereinstimmenden IDs; 2 neue Einträge und 6 XP sind nur im aktuellen Runtime-Spielstand gegenüber dem blockierten Legacy-Abzug vorhanden. Der Legacy-Abzug blieb unverändert.
- [x] Es erfolgten 0 Uploads, 0 Schreibzugriffe und 0 Löschungen.

**Release-Status:** Speichersimulationen, bestätigter Live-Speicherrundlauf und Medienprüfung sind grün. Ein Live-Test für Cloud-/Lokalwechsel sowie Offline-Wiederanlauf steht noch aus. Produktionscode bleibt unverändert; Release-Kandidat und Produktionsfreigabe sind noch nicht erstellt.


## Veröffentlichungsprüfung (12.12.2026)

- [x] Registrierungsentwurf in Preview live geprüft: mehrsprachige Formularfelder sichtbar; der Login-Weg für bestehende Konten kehrt korrekt zum vorhandenen Login zurück.
- [x] Preview-Pages-Build [619](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/49027967606) für Commit `6b09991` erfolgreich.
- [x] Produktionsbranch `main` separat geprüft: letzter Pages-Build [70](https://github.com/AdventureVapor/vaping-adventure/actions/runs/48670737041) vom 10.12.2026 erfolgreich; die heutige Preview-Änderung ist dort nicht enthalten.
- [x] Für Production ist kein GitHub-Release angelegt. PR [#7](https://github.com/AdventureVapor/vaping-adventure/pull/7) zur Alpha 1.3 steht weiterhin als offener Entwurf; GitHub meldet ihn derzeit als nicht mergebar, und die im PR genannten Auth-, Wiederherstellungs-, Kontentrennungs- und Browserprüfungen sind offen.
- [ ] Preview-Konto bei kurzer Netzunterbrechung und anschließender Wiederherstellung praktisch prüfen.
- [ ] Echtes Registrierungsformular nicht aktivieren, solange AGB unveröffentlicht sind und sichere serverseitige Profil-/Einwilligungsverwaltung sowie ein dedizierter Registrierungs-Testweg fehlen.
- [ ] Release-Kandidat nach bestandenen Speicher-, Auth-, Rechts- und Mobilprüfungen separat erstellen; Production erst nach ausdrücklicher Freigabe aktualisieren.

**Stand:** Die Preview-Änderung ist veröffentlicht. Eine neue Hauptversion ist noch nicht veröffentlicht; der Produktionsbranch bleibt unverändert.

## Forum (12.12.2026)

- [x] Forenregeln in Preview ergänzt und auf My Vaping Adventure zugeschnitten, in Deutsch, Englisch und Französisch.
- [x] Regeln decken respektvollen Umgang, Themen und Beiträge, verantwortungsvollen Austausch zu Vaping/Nikotin/Cannabis, Werbung, Urheberrecht/Privatsphäre sowie Moderation und Meldungen ab.
- [x] Regeln im Forum als aufklappbarer Abschnitt eingebunden; Production bleibt unverändert.


## Registrierung: Sprachwechsel (12.12.2026)

- [x] Einheitliche Sprachsteuerung in Preview: Deutsch, Englisch und Französisch.
- [x] Sprachauswahl direkt im Registrierungsdialog ergänzt; Formularwerte bleiben beim Wechsel erhalten.
- [x] Speicherung der gewählten App-Sprache in der lokalen Spracheinstellung implementiert.
- [ ] Verhalten nach vollständigem Neuladen nochmals prüfen; der Live-Preview-Test zeigte nach dem Reload wieder Deutsch.
- [x] Preview-Build erfolgreich; Sprachwechsel Französisch → Deutsch im geöffneten Formular mit erhaltenen Testwerten praktisch geprüft. Kein Konto angelegt und keine Daten an Supabase übermittelt.


## Registrierung: Supabase-Antwort korrigiert (12.12.2026)

- [x] Preview verarbeitet sowohl eine in `user` verschachtelte Nutzerantwort als auch die rohe Supabase-Antwort mit direkter `id`.
- [x] Eine Antwort ohne bestätigte Nutzer-ID zeigt jetzt einen verständlichen Hinweis und sperrt ein erneutes Absenden im geöffneten Formular.
- [x] Leere `identities` werden als möglicher bereits vorhandener Account behandelt.
- [x] Preview-Build [49036838545](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/49036838545) erfolgreich; Production unverändert.
- [x] Ergebnis geklärt: Das Testkonto wurde mit der korrekt geschriebenen Adresse erfolgreich angelegt; der zuvor zurückgewiesene Bestätigungsversand bezog sich auf eine Adresse mit Tippfehler.



## Kontodaten und Anmeldung (13.12.2026)

- [x] In Preview unter **Einstellungen → Kontodaten** einen Bereich ergänzt, der Registrierungsangaben anzeigt und bearbeiten lässt.
- [x] Testkonto `myvapingadventure+test1@gmail.com` erfolgreich registriert; Registrierungsangaben werden in den Einstellungen angezeigt.
- [x] Nutzerprüfung bestätigt: Kontodaten bleiben nach Abmelden und erneutem Anmelden erhalten.
- [x] Bei älteren Konten wie dem Dokumentationskonto ist bisher nur die E-Mail-Adresse vorhanden; die übrigen Angaben wurden vor Einführung des Registrierungsformulars nicht gespeichert und können ergänzt werden.
- [x] Cloud-Schreib- und Wiederanmeldetest im Preview-Testkonto erfolgreich: einen klar als technischen Test gekennzeichneten, nicht konsumbezogenen Tagebucheintrag gespeichert; nach Abmeldung und erneuter Anmeldung den Cloud-Spielstand mit 92 Einträgen geladen und den neuen Eintrag wiedergefunden.
- [x] Der getrennte lokale Stand blieb bei 89 Einträgen; der Cloud-Stand wurde auf 92 aktualisiert. Keine Änderung an der Hauptversion.
- [ ] Vor Übernahme in Production die Speicherung persönlicher Profilangaben und Einwilligungen sowie die offenen Live-Speichertests in den Release-Gates abschließend prüfen.




## Education: MVA-Howto in der Hauptansicht (13.12.2026)

- [x] Der Kurs **My Vaping Adventure – Erste Schritte / How to** öffnet seine Lektionen in der Hauptansicht statt im kleinen Kursdialog.
- [x] Vor- und Zurücknavigation, Kursübersicht und Wissenstest sind in die Ansichtsführung eingebunden.
- [x] Preview live geprüft: Lektion 1 und der Wechsel zu Lektion 2 werden im Hauptbereich angezeigt.
- [x] Nur die Preview wurde geändert; Production bleibt unverändert.


## Preview-Speicherung – Wiederanlauf nach Netzunterbrechung (13.12.2026)

- [x] Getrennten Preview-Runtime-Pfad geprüft: Er hatte bisher keinen automatischen Wiederholungsversuch; ein Fehler sperrte den Adapter.
- [x] In PR [#190](https://github.com/AdventureVapor/vaping-adventure-preview/pull/190) sichere Wiederholung bei vorübergehenden Netzwerk-/Serverfehlern ergänzt. Vor jedem Wiederholungsversuch werden alle sieben Gruppen erneut gelesen; es wird nur bei unveränderter Ausgangsversion erneut geschrieben.
- [x] Einen bereits bestätigten Zielstand nach Antwortverlust erkennen; Versionskonflikte und unklare Read-backs bleiben Sicherheitsstopps.
- [x] Tagebucheintrags-ID über erneute Speicher-Klicks stabil halten, damit Eintrag und XP nicht doppelt hinzugefügt werden.
- [x] Synthetischen Wiederanlauftest ergänzt: erster Runtime-Leseversuch fällt aus; nach Wiederkehr der Verbindung wird genau ein atomarer Schreibvorgang bestätigt.
- [x] Sprachwahl vereinheitlicht: Das ältere Übersetzungsmodul überschreibt nach Neuladen nicht länger die in Einstellungen/Formular gespeicherte Sprache.
- [x] GitHub-Workflow erfolgreich: Cloud-Datengruppen-/Wiederanlauftests, Sprach- und Einstellungsprüfung sowie übrige Preview-Regressionsprüfungen bestanden.
- [ ] Nach Deployment in Preview den kurzen Netzwerkausfall mit dem Preview-Testkonto live prüfen, Cloud-Read-back bestätigen und den technischen Testeintrag wieder löschen.

**Sicherheitsgrenze:** Die Änderung betrifft ausschließlich die Preview. CI verwendet synthetische Daten und einen simulierten Speicher. Keine Live-Cloud-Daten wurden verändert; Production bleibt unverändert.


### 13.12.2026 – Kontrolliert Vapen: Schritt 7
- [x] Ausrutscher meistern: persönliche Definition, Checkboxen, Tagesanzahl, sieben Hinweise und Erste-Hilfe-Plan in Preview-Quellcode implementiert (DE/EN/FR).
- [x] An bestehende controlledVaping-Speicherfunktion und Druck/PDF-Muster angebunden.
- [ ] Browser-, Cloud-Speicher-, Design- und Drucktests; Logo im Ausdruck prüfen.


### 13.12.2026 – Kontrolliert Vapen: Schritt 3
- [x] Kategorie-Reiter entsprechend aktivierten Kategorien und individueller Reihenfolge; Alle als letzter Reiter mit ursprünglicher Gesamtansicht.
- [x] Bestehende Eingabefelder und Speicherlogik beibehalten; Reiterwechsel ohne Neuaufbau der Formulare.
- [ ] Browser- und Veröffentlichungstest.

## Legacy-Freenet-Migration und App-Leseprüfung (13.12.2026)

- [x] Read-only-Vorprüfung erfolgreich: freigegebene Legacy-Baseline mit 7 Tagebucheinträgen, 21 Geräten, 1 Sorte und 0 Fotos; 0/7 getrennte Gruppen; Codec 7/7 gültig; keine ungültigen Medien.
- [x] Separater Migrationslauf erfolgreich: alle 7 Datengruppen gemeinsam angelegt; je Revision 1; zwei verschlüsselte Recovery-Kopien erfolgreich zurückgelesen; der Legacy-Spielstand blieb unverändert; keine Schreibantwort ging verloren.
- [x] Preview-App mit dem migrierten Testkonto angemeldet: Cloud-Spielstand aktiv und mit dem erwarteten Bestand geladen; der getrennte lokale Gerätestand blieb unverändert.
- [x] In der Preview-App nur lesend abgeglichen: 7/7 Datengruppen stimmen mit dem bisherigen Cloud-Spielstand überein; keine Daten geschrieben.
- [ ] Offline-/Netzunterbrechung und Wiederanlauf weiter praktisch prüfen.
- [ ] Rückwärtskompatibilität älterer App-Versionen, sicherer Rückweg und gemeinsamer Supabase-Rollout bleiben Release-Gates.
- [ ] Produktions-Release-Kandidaten erst nach Abschluss der übrigen Auth-, Rechts-, Mobil- und Gesamt-QA-Prüfungen vorbereiten und separat freigeben.

**Einordnung:** Der Live-Migrationstest und das normale Laden der getrennten Gruppen funktionieren für dieses Legacy-Testkonto. Produktionscode und Produktionsbranch wurden nicht verändert.


### 13.12.2026 – Links
- [x] Eigene App-Seite Links mit DHV, Cannabisfakten, DHS, My Brain My Choice und Land der Träume.
- [x] Desktop-Menü und mobile Mehr-Seite, DE/EN/FR-Beschreibungen, externe Links mit noreferrer/noopener.
- [ ] Browser- und Veröffentlichungstest; externe Erreichbarkeit regelmäßig bei redaktioneller Pflege prüfen.

### 13.12.2026 – Icons für Links und Speicher & Backup
- [x] Bergpanorama-Bildkacheln für Links und Speicher & Backup in Sidebar und mobiler Mehr-Seite ergänzt.
- [x] Nach Rückmeldung die mobilen Mehr-Kacheln auf 38 × 38 px wie die übrigen Icons angepasst und den dunklen Leerbereich aus dem Bildausschnitt genommen.
- [x] Theme-Überschreibung korrigiert; aktualisierte CSS-Version in der Preview live geladen.


### 13.12.2026 – Kontrolliert Vapen: Schritt 8
- [x] Einführung Freizeit genießen vor bestehender Freizeitliste eingefügt.
- [x] Alle 40 Aktivitäten mit Checkboxen und gemeinsamem Speichern der Auswahl und vier eigenen Aktivitäten ergänzt; DE/EN/FR.
- [ ] Browser-, Design- und Cloud-Persistenztest sowie Veröffentlichung prüfen.


## Live-Wiederanlauftest Test2 (17.12.2026)
- [x] Serverseitig nur lesend bestätigt: Runtime aktiviert, Legacy-Schreibzugriffe blockiert, 7/7 Datengruppen.
- [x] Ausgangsbestand laut Nutzer: 13 Tagebucheinträge, 23 Geräte, 4 Sorten, 1 Foto; JSON-Backup erstellt.
- [x] Medienprüfung vor und nach kurzer Netzunterbrechung: 1/1 bytegenau, keine Abweichungen.
- [x] Offline-Speicherversuch meldet fehlende Bestätigung; nach Wiederherstellung der Verbindung und manuellem erneutem Speichern Erfolg.
- [x] Nutzer bestätigt nach erneuter Anmeldung genau 14 Einträge einschließlich des technischen Testeintrags; keine zusätzliche Dublette im Gesamtbestand.
- [x] Löschung des technischen Testeintrags durch Nutzer bestätigt.
- [x] Rückkehr zum Ausgangsbestand (13 Einträge) durch Nutzer bestätigt.
- [ ] Automatischen Wiederanlauf im tatsächlichen Offline-Schreibpfad untersuchen; sichere Wiederholung ohne doppelte Einträge und ohne Überschreiben konkurrierender Änderungen testen.

Die manuelle Wiederholung ist live bestätigt; eine automatische Wiederholung ist damit nicht nachgewiesen. Keine serverseitigen Datenänderungen durch die Prüfqueries.


## 18.12.2026 – Automatischer Wiederanlauf in der Preview
- [x] Ursache: bisher vier Versuche mit insgesamt 12 Sekunden eingeplanter Wartezeit.
- [x] Preview-Runtime erweitert: 12 Versuche mit insgesamt 92 Sekunden eingeplanter Wartezeit (zuzüglich Request-Laufzeiten), Statusmeldung DE/EN/FR, Sitzungskontrolle bei Wiederholung.
- [x] Verschlüsselte IndexedDB-Recovery-Kopie bei geändertem Stand vor dem ersten Netzwerkzugriff; Legacy-Validierung weiterhin vor einem Schreibvorgang; atomare Revisionserwartung und Read-back beibehalten.
- [x] Script-Cache-Versionen aktualisiert.
- [ ] Automatisierte Regressionstests und Live-Test mit Test2, 60 Sekunden offline, ohne erneuten Speicherklick; anschließend erneute Anmeldung, Anzahl prüfen, technischen Eintrag löschen und Ausgangsbestand bestätigen.
- [ ] Verhalten bei längerem Ausfall, Sitzungswechsel und konkurrierenden Änderungen prüfen. Kein unbegrenzter Hintergrundsync; Seite muss geöffnet bleiben.

Nur Preview-Quellcode geändert; keine Datenbankänderungen und keine Freigabe für Main.

### Links (18.12.2026)
- [x] Storz & Bickel als sechste Link-Karte mit neutraler Herstellerbeschreibung DE/EN/FR ergänzt.

- **18.12.2026 – Rückmeldung zum ersten praktischen Test der Erweiterung:** Nutzer meldet weiterhin „Cloud-Verbindung unterbrochen oder nicht erreichbar. Speicherung nicht bestätigt. Bitte Internetverbindung prüfen und erneut speichern.“ Automatischer Wiederanlauf damit nicht bestätigt. Laufzeit der Versuche, geladene Script-Versionen und Ergebnis der manuellen Wiederholung noch zu klären. Keine Freigabe für Main.

- **Weitere Live-Rückmeldung:** Testeintrag nach Fehlermeldung gespeichert; Fehlerdialog erschien laut Nutzer bereits nach ca. 20 Sekunden. Das passt nicht zur vorgesehenen Retry-Wartezeit von 92 Sekunden. Geladene Script-Versionen sowie tatsächlicher Wiederholungsablauf noch nicht nachgewiesen; keine automatische Erfolgsbestätigung. Vor neuem Test Anzahl und technischen Eintrag kontrollieren.

- [x] Zweiter Live-Test: Nutzer bestätigt nach dem Speichern 14 Einträge (keine zusätzliche Dublette im Gesamtbestand), nach Löschen des technischen Eintrags wieder 13. Automatischer Wiederanlauf bleibt offen.

- [x] Browserprüfung nach Neuladen: Nutzer zeigt `App: true, Speicheradapter: true` für die Abfrage auf `retryDelays` in beiden geladenen Funktionen. Aktuelle Retry-Erweiterung damit im Browser vorhanden; erneuter kontrollierter Lauf mit Zeitmessung und Statusbeobachtung erforderlich. Dies belegt nicht rückwirkend die beim vorherigen Test geladene Version.

- [x] Erneuter Live-Wiederanlauftest mit aktualisierten Browser-Skripten: Nutzer bestätigt die Statusmeldung „Verbindung unterbrochen. Automatischer Wiederholungsversuch – bitte Seite geöffnet lassen.“ und erfolgreiche Speicherung nach Wiederherstellung der Internetverbindung. Automatischer Wiederanlauf in diesem Test erfolgreich; Dauer nicht separat gemessen.
- [ ] Abschließender Read-back nach Ab-/Anmeldung, 14 Einträge einschließlich des technischen Testeintrags ohne zusätzliche Dublette bestätigen, Testeintrag löschen und Ausgangsbestand von 13 bestätigen.

- [x] Abschließende Nutzer-Rückmeldung nach Aufforderung zur erneuten Anmeldung: technischer Testeintrag vorhanden. Gesamtanzahl und anschließende Bereinigung noch separat bestätigen.

- [x] Nutzer bestätigt Löschung des technischen Testeintrags nach erfolgreichem automatischem Wiederanlauf. Gesamtzahl von 13 nach Bereinigung noch zu bestätigen; Gesamtzahl von 14 vor Löschung in diesem Lauf nicht separat bestätigt.

- [x] Abschließende Bestandskontrolle: Nutzer bestätigt nach Löschung wieder 13 Tagebucheinträge. Live-Wiederanlauf einschließlich erneuter Anmeldung und Bereinigung erfolgreich abgeschlossen; kein zusätzlicher Eintrag im abschließenden Bestand. Die Zwischenanzahl 14 wurde für diesen Lauf nicht separat bestätigt. Weitere Tests zu längeren Ausfällen, Sitzungswechseln und konkurrierenden Änderungen bleiben offen.


## 20.12.2026 – MVA Education: Abschlussprüfung und Zertifikat
- [x] Vorhandene Kursbuchung, Termine, Lernstatus, versionierte Prüfungen und beide Logo-Pfade im Preview-Quellcode überprüft. Archivierte Kursdateien und Kurskatalog entsprechen Version 0.1.
- [x] Direkter Zugang zum passenden Zertifikat aus der Prüfungshistorie; nach Namensbestätigung wird die Urkunde unmittelbar angezeigt.
- [x] Synthetischer Node-Regressionstest: exakte Bestehensgrenze, einmalige XP-/Coins-Vergabe, Schutz alter Belohnungen, Version/Prüfungsdatum/Zertifikatsnummer, Cloud-Codec-Roundtrip und unveränderte Tagebuchdaten.
- [x] GitHub CI (Run 50629595133): mobiler End-to-End-Test mit Kursbuchung, Prüfung, direktem Zertifikat, simuliertem Druckaufruf und lokalem Neuladen sowie alle bisherigen Mock-/Regressionstests bestanden. Der echte PDF-Druck und die Live-Cloud-Bestätigung sind damit noch nicht nachgewiesen. PR #204 in die Preview übernommen.
- [ ] Live-Test mit separatem Preview-Testkonto (Cloud-Speichern, Ab-/Anmelden, PDF mit beiden Logos). Keine Produktivdaten verändert.


## 20.12.2026 – Education „Meine Kurse“: Tabelle und Lernfortschritt
- [x] Bearbeitbare Tabelle mit den fünf Spalten Kurs, Fortschritt, Kurs fertigstellen bis, Prüfungstermin, Notizen; mobil horizontal scrollbar.
- [x] Anklicken der Felder öffnet den Editor; Termine inklusive Uhrzeit und Notizen nachträglich änderbar. Lernstatus, Prüfungshistorie und Urkundenzugang bleiben beim Kurs erhalten.
- [x] Inhaltsangabe aus den tatsächlich vorhandenen Lektionen/Tafeln; jede Lektion einzeln als bearbeitet markierbar. Fortschritt = bearbeitete Kapitel / Kapitel gesamt × 100, Anzeige maximal eine Nachkommastelle. Prüfungsergebnis ist kein Lernfortschritt.
- [x] Kapitelübersicht pro gebuchter Kursversion gespeichert; bei unterschiedlichen Sprachfassungen bleibt die ursprünglich erfasste Gliederung maßgeblich. Bestehende Buchungen ohne Kapitelstatus starten ohne erfundene Häkchen; vorhandene Termine, Zertifikate und Belohnungen bleiben erhalten.
- [x] Synthetischer Modelltest inkl. Formel, Abhaken/Rücknahme, getrenntem Prüfungsergebnis, Versionsbindung, Cloud-Codec-Roundtrip und unveränderten Tagebuchdaten bestanden.
- [x] GitHub CI (Run 50631213655): mobiler Tabellen-/Editor-/Persistenztest inklusive An- und Abhaken, Prozentberechnung, nachträglich geänderter Termine/Notizen, alter Buchung und Prüfung/Zertifikat sowie alle übrigen Regressionstests bestanden. PR #205 in Preview übernommen.
- [ ] Live-Test mit separatem Preview-Testkonto: tatsächlicher Cloud-Read-back nach An-/Abmeldung und visueller Check auf Patricks Geräten.


### 20.12.2026 – Education: Termin-Countdown in „Meine Kurse“
- [x] Unter Lernziel und Prüfungstermin dynamische verbleibende Kalendertage, heute und vergangene Termine anzeigen; Einzahl/Mehrzahl DE/EN/FR. Kein Countdown bei leerem Datum. Zeitanzeige der Prüfung bleibt unverändert.
- [x] Modelltest inkl. Schaltjahr, Zeitumstellung, Jahreswechsel und ungültigem Datum bestanden; Anzeige aktualisiert sich beim Öffnen, Bearbeiten und minütlich bei geöffneter Tabelle. Keine neuen personenbezogenen Daten oder Datenbankschema-Änderungen.
- [x] GitHub CI (Run 50632219549): Countdown-Anzeige bei Eintragen und Ändern der Termine, heute und vergangene Termine sowie alle bisherigen Regressionstests bestanden; PR #206 in die Preview übernommen.


### 23.12.2026 – Gemeinsamer QA-Test für Postfach und Tagebuch

- diary-invite-test.html nutzt ausschließlich das Migrationstestprojekt. Nur eingeladene QA-Konten. Lokale Spielstände und Wiederherstellung sind getrennt.
- Eigene Tabelle mva_qa_saves für verschlüsselte Spielstände einschließlich eingebetteter Medien. Eigentümerzugriff, Fremdzugriff und fehlende Sitzung im Rollback geprüft. Keine Änderung der bisherigen Tabellen.
- Der Browserdurchlauf mit QA Alpha und Beta ist abgeschlossen. Die Ergebnisse stehen unten. Der separate Medienspeicher ist nicht Teil dieses Tests.

### 23.12.2026 – Wiederherstellung im QA-Tagebuch
- Das QA-Codefenster verlangt eine ausdrückliche Speicherbestätigung. Escape und Klicks auf den Hintergrund schließen es nicht.
- Unter Speicher & Backup kann ein neues Wiederherstellungsverfahren mit dem bisherigen Passwort eingerichtet werden. Nur die Verpackung des Datenschlüssels für den Wiederherstellungscode wird ersetzt. Die App prüft den zurückgegebenen Spielstand.
- Lokale Tests mit synthetischen Daten und simuliertem Dialog bestanden. Die Erstellung eines neuen Codes wurde anschließend im Browser bestätigt.

### 23.12.2026 – Postfach und Tagebuch gemeinsam getestet

Patrick hat den Praxistest mit QA Alpha und Beta im isolierten Testprojekt bestätigt.

- Postfach aktiviert, Kontakt und gemeinsame Nachrichten nach erneuter Anmeldung erhalten.
- Wiederherstellungscode neu erstellt und gesichert. Die Galerie lässt sich nach Korrektur der Kopfzeile wieder schließen.
- Nach Abmeldung und Laden der Cloud waren Tagebucheintrag, Galeriefoto, Testgerät, Gerätebild und PDF-Anleitung verfügbar.
- Beim Wechsel zu Beta blieben Alphas private Inhalte verborgen. Die gemeinsame Unterhaltung blieb verfügbar.

**Reguläre Preview vorbereitet, weiterhin gesperrt.** Die [Anleitung zur Freigabe](docs/community-preview-rollout.md) enthält den Ablauf für zwei eingeladene Konten und ein Kontrollkonto. Die Testmedien waren im QA-Spielstand eingebettet. Die Prüfung mit getrenntem Medienspeicher steht aus. Vor Änderungen an der mit der Produktion gemeinsam genutzten Datenbank ist eine eigene Freigabe erforderlich.

### 23.12.2026 – Postfachpilot in der regulären Preview

- Nach Freigabe den geprüften SQL-Entwurf im gemeinsamen Supabase-Projekt installiert. Nur die beiden bestehenden Preview-Testkonten 1 und 2 wurden eingeladen. Keine Übernahme von Testnachrichten oder Profilen.
- Beide Statusabfragen erfolgreich, beide Profile zu Beginn noch inaktiv. Ein nicht eingeladenes Konto wurde bei Postfach und Bild abgewiesen. Die privaten Tabellen haben RLS und keine direkten Zugriffsrechte für Browserrollen.
- Der Haupt-App-Code, das Forum und die Registrierung behalten ihr bisheriges Verhalten. Die gemeinsame Datenbank enthält jetzt die Postfachfunktionen.

### 23.12.2026 – Postfach und Cloud in der regulären Preview geprüft

Beide Testkonten haben ihr Postfach aktiviert. Die Einstellungen für Kontaktanfragen blieben nach erneuter Anmeldung mit Konto 2 erhalten. Anfrage, Annahme, Nachrichtenversand und Antwort in Gegenrichtung wurden im Browser bestätigt. Das Profilbild von Konto 2 war für den bestätigten Kontakt sichtbar und nach dem Wechsel auf „Nur ich“ ausgeblendet.

Nach dem Laden der Cloud zeigte Testkonto 2 unverändert 13 Tagebucheinträge, 23 Geräte, 6 Sorten und 1 Galeriefoto. Der Nutzer bestätigte, dass sich Galeriefoto, Gerätebilder und PDF-Anleitungen öffnen ließen. Der gemeinsame Postfach- und Cloud-Praxistest ist damit abgeschlossen. Die Freigabe bleibt auf zwei Konten begrenzt.

### 23.12.2026 – Blockierung und Wartefrist in der regulären Preview

- Praxistest bestätigt. Der blockierte Kontakt verschwand aus der Kontaktliste und erschien in der Blockierliste. Die Gegenseite konnte weder Kontakt aufnehmen noch auf eine Nachricht antworten.
- Nach dem Entblockieren verschwand der Eintrag aus der Blockierliste. Der Kontakt wurde nicht automatisch wiederhergestellt. Eine erneute Anfrage innerhalb der Wartefrist wurde abgewiesen.
- Bei einer abgewiesenen Anfrage liefert der Server die Restzeit in Sekunden. Die Oberfläche zeigt den Stand zum Zeitpunkt der Anfrage in Deutsch, Englisch oder Französisch an. Ab einer Minute wird auf volle Minuten aufgerundet. Die Frist bleibt bei 24 Stunden.
- Restzeitanzeige sowie nach Fristablauf neue Anfrage, Annahme und Nachrichtenaustausch in beide Richtungen am 24.12.2026 bestätigt. Kein zusätzliches Entfernen ohne Blockierung, um keine erneute Wartezeit zu starten; bei Bedarf im abschließenden Rollen-/Sitzungstest prüfen.
