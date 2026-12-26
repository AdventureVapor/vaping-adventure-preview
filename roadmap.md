# My Vaping Adventure – öffentliche Roadmap

**Stand: 26.12.2026 · Alpha 1.4.1 in Preview**

My Vaping Adventure ist ein persönliches Konsumtagebuch mit Geräteverwaltung, Lernangeboten und Community-Funktionen für Erwachsene. Die öffentliche Roadmap beschreibt Funktionen, bestätigte Fortschritte und die nächsten Entwicklungsschritte. Sie ist kein Sicherheits- oder Betriebsprotokoll.

**Status:** [x] umgesetzt bzw. wie angegeben geprüft · [ ] offen. Eine Umsetzung in der Preview ist noch keine Freigabe für die Produktionsversion.

## Aktueller Release-Fokus: Alpha 1.4.1

Ziel ist die kontrollierte Übernahme der stabilen Preview in die Produktions-App. Persönliche Nachrichten und private sowie freiwillig veröffentlichte Erfahrungsberichte sollen für berechtigte angemeldete Benutzer funktionieren. Sicherheit, Datenschutz, bestehende Daten und Zuverlässigkeit haben Vorrang. Angestrebter Veröffentlichungstermin: 26.12.2026. Produktionsfreigabe nur nach Abschluss der verbindlichen offenen Abnahme; das Datum ersetzt keine Sicherheitsprüfung.

| Priorität | Pflichtpaket | Stand und nächster Schritt |
|---|---|---|
| P0 – 1 | Cloud-Daten sicher übernehmen | Speicherung, Wiederherstellung und mehrere isolierte Prüfungen bestanden; erste Bestandsentscheidung bestätigt. Noch offen: verbleibende Bestandsprüfungen, tatsächliche Wiederherstellbarkeit, geprüfte Kompatibilität, sichere Übernahme und anschließende Kontrolle. |
| P0 – 2 | Nachrichten | In der regulären Preview für berechtigte bestätigte Benutzer verfügbar. Kontaktanfragen, Annahme, Nachrichten in beide Richtungen und erneute Kontaktaufnahme nach Entblockierung praktisch bestätigt. Offizieller MVA-Einzelversand in Preview vorbereitet; Praxisabnahme offen. |
| P0 – 3 | Erfahrungsberichte | Private Berichte und freiwillige Einreichung zur Moderation in Preview verfügbar. Private Speicherung, Einreichung und Status „In Prüfung“ vom Betreiber bestätigt. Moderation, Freigabe, Sichtbarkeit/Kontentrennung, Rücknahme und Löschung noch praktisch prüfen. |
| P1 – 4 | Produktionsübernahme vorbereiten | Versions- und Funktionsabgleich vorbereitet. Nach Abschluss der Pflichtprüfungen nur die freigegebenen Funktionen gezielt übernehmen; Produktionskonfiguration, Registrierungsentscheidung und bestehende Daten schützen. |
| P1 – 5 | Abschluss und Release | Sicherung und Wiederherstellung bestätigen. Gebündelter PC-/iPhone-Test der Kernfunktionen, Rechtsdokumente, Datenschutz und Zugriffsschutz. Produktionsfreigabe durch den Betreiber, anschließend Veröffentlichung und Live-Kurzprüfung. |

### Verbindliche offene Abnahme

- [ ] Vor der Cloud-Übernahme die verbleibenden Bestände mit den berechtigten Inhabern getrennt sichern, vergleichen und die Zielstände ausdrücklich bestimmen.
- [ ] Wiederherstellung aus einer vollständigen Sicherung praktisch nachweisen; Kompatibilität und Wiederanlauf auf einem isolierten Prüfstand absichern.
- [ ] Freigegebene Pilotübernahme kontrolliert durchführen und Daten einschließlich Medien unmittelbar verifizieren. Bei einem Konflikt nicht ungeprüft überschreiben.
- [ ] Offiziellen MVA-Einzelversand mit dafür vorgesehenem Testempfänger praktisch abnehmen; Abgrenzung zu normalen Benutzerfunktionen bestätigen.
- [ ] Erfahrungsbericht mit fiktivem Inhalt: vor Freigabe nicht für andere sichtbar, Moderationsentscheidung, danach Sichtbarkeit für Berechtigte, Schutz der privaten Originale, Rücknahme und Löschung. Veröffentlichung oder Löschung eines Testberichts nur nach jeweils ausdrücklicher Zustimmung.
- [ ] Offene Datenschutz- und Veröffentlichungsschutzpunkte aus der Repository-Prüfung vor dem Release bewerten und erforderliche Schutzmaßnahmen bestätigen.
- [ ] Endgültig freigegebenen Integrationsstand bestimmen; keine Testwerkzeuge oder unfreigegebenen Funktionen in die Produktion übernehmen.
- [ ] Gebündelter Abschlusscheck: Anmeldung/Abmeldung, vorhandene Einträge, Geräte und Fotos, Speichern/Neuladen, Cloud-/Lokalspeicher, Backup/Wiederherstellung, Nachrichten, Erfahrungsberichte, Sprache und rechtliche Informationen.
- [ ] Produktionsfreigabe ausdrücklich bestätigen, gezielt bereitstellen und Live-Kurzprüfung durchführen.
- [ ] Öffentliche Registrierung erst nach separater Freigabe und abschließender Prüfung öffnen.
- [ ] SEO-Grundausstattung der freigegebenen öffentlichen Informationsseiten prüfen; private Inhalte und Preview bleiben von der Indexierung ausgeschlossen.

Nachtrag vom 26.12.2026: Die angeforderte mobile Reihenfolge, vollständige Mehr-Seite, Info-Link, Berichte-Übersicht und Wasserfilter-Dokumentation gehören zur Preview 1.4.1. Gezielter isolierter UI-Modelltest und Navigationstest bestanden; die praktische Abnahme dieser Änderungen ist offen. Weitere Komfortfunktionen sind kein zusätzlicher Releaseblocker. Bereits bestätigte Prüfungen werden nur wiederholt, wenn sich die betreffende Funktion wesentlich geändert hat. Größere optionale Erweiterungen gehören in 1.4.2 oder spätere Versionen.

## Preview 1.4.1 – aktueller Stand

### Tagebuch, Geräte, Medien und Speicher

- [x] Tagebucheinträge erstellen, bearbeiten, löschen, suchen, filtern und sortieren.
- [x] Kalenderdatum, Zeit und Kategorien; historische Einträge bleiben bei ausgeblendeter Kategorie erhalten.
- [x] Persönliche Ortsvorschläge aus eigenen Tagebucheinträgen ohne doppelte Orte; erste Fassung am 25.12.2026 vom Betreiber erfolgreich getestet.
- [x] Auf Betreiberwunsch Ortsvorschläge direkt unter dem bestehenden Feld „Ort“: Antippen öffnet die Liste, Eingabe filtert nach Anfangsbuchstaben, freie Eingabe bleibt möglich. Isolierter Modelltest bestanden; neue Darstellung in Preview bereitgestellt.
- [ ] Neue Ortsdarstellung auf iPhone/PC praktisch abnehmen.
- [x] Wasserfilter-Checkbox bei Vaporizer-Sessions (medizinisches Cannabis und Kräuter), Anzeige im Tagebuch und CSV-Feld ergänzt; ohne Auswahl kein Wasserfilter.
- [ ] Wasserfilter auf iPhone/PC, beim Bearbeiten, nach Neuladen und im Backup/CSV praktisch prüfen.
- [x] Auswahl der Füllungsart, alphabetische Pflanzen-/Materialvorschläge und durchsuchbare Pflanzenliste.
- [x] Pflanzenliste: gewünschter sichtbarer Danksatz am 25.12.2026 entfernt; übriger Inhalt unverändert.
- [x] Gemeinsame Materialsammlung mit Kategorien und CSV-Import/-Export.
- [x] Geräteverwaltung mit Fotos; integrierte PDF-Bedienungsanleitung je Gerät, Seitenwechsel, Zoom und Schließen.
- [x] Galerie, Großansicht und Fotoübertragung zwischen PC und iPhone praktisch bestätigt.
- [x] CSV-Tagebuchimport/-export und vollständiges JSON-Backup mit Wiederherstellung.
- [x] Lokale und optionale verschlüsselte Cloud-Speicherung, geräteübergreifende Synchronisierung; erneute Anmeldung, Änderungen auf PC/iPhone und Verhalten bei Versionskonflikt praktisch geprüft.
- [x] Verbesserte Fehler- und Speicherrückmeldungen, Wiederanlauf bei Verbindungsunterbrechung sowie Prüfungen der Datenintegrität.
- [x] Isolierte Wiederherstellungs-, Medien- und Importprüfungen durchgeführt.
- [ ] Verbleibende Übernahme- und Wiederherstellungsaufgaben gemäß Pflichtpaket P0 – 1 abschließen.
- [ ] Geänderte Materialvorschläge, Kategorien, Import und Speicherabläufe im gezielten Abschlusscheck auf Desktop/iPhone prüfen.

### Konten, Einstellungen und Bedienung

- [x] E-Mail-/Passwort-Anmeldung, E-Mail-Bestätigung, Passwort-Zurücksetzen, Kontoeinstellungen und Wiederherstellungsfunktion.
- [x] Lokaler Modus und Cloud-Modus klar getrennt; Gastmodus ohne Nachrichtenverkehr.
- [x] Zentrale Einstellungen für Sprache, Design, Startanimation, Kategorien und Kontodaten.
- [x] Zehn Designs, responsive Seitenleiste und mobile Navigation, farbige Navigationssymbole.
- [x] 25.12.2026: Mobile Navigation in der Preview dauerhaft am unteren Bildschirmrand; weitere Ziele über Links-/Rechtspfeile oder horizontales Wischen. Bestehende 3D-Symbole, aktive Navigation und DE/EN/FR bleiben erhalten. Isolierter Funktions- und Markup-Test bestanden.
- [x] Mobile Navigation nach Betreiberwunsch neu geordnet; Mehr-Seite um alle 17 Ziele ergänzt; Produktions-Info-Seite als erster Link eingetragen.
- [ ] Praktische Sicht- und Bedienungsabnahme der neuen mobilen Navigation auf dem iPhone; Desktop-Darstellung gegenprüfen.
- [x] Deutsch, Englisch und Französisch; zentrale Übersetzungen für wesentliche App-Bereiche.
- [x] Freiwilliges Profilbild mit Sichtbarkeitseinstellungen, Größenanpassung und Entfernen.
- [x] Profilbild am 25.12.2026 in die obere Profil-Schaltfläche integriert; ohne Bild bleibt der Anfangsbuchstabe. Isolierter Modelltest bestanden.
- [ ] Profilbild in der oberen Leiste und neue Zoomdarstellung praktisch abnehmen.
- [x] Mehrsprachiger Registrierungshinweis; Registrierung vorerst geschlossen, bestehende Konten können sich anmelden. Datumsgebundene Release-Ankündigung in Preview durch neutralen Hinweis auf die ausstehende Freigabe ersetzt; drei Sprachvarianten im Modelltest bestanden.
- [ ] Vor Öffnung: Pflichtfelder, Alters- und Datenschutzanforderungen, Einwilligungen, E-Mail-Bestätigung und Fehlerfälle praktisch prüfen. Bestehende Konten und Daten erhalten.
- [ ] Darstellung, Sprache und Login-Startanimation bei Gelegenheit gebündelt auf PC und iPhone prüfen.

### Community und Erfahrungsberichte

- [x] Moderiertes Gästebuch, mehrsprachiger Einführungstext und erste Forum-Grundlage.
- [x] Persönliche Nachrichten für berechtigte angemeldete Benutzer in der normalen Preview.
- [x] Kontaktanfragen optional, Annahme, Ablehnung, Blockieren/Entblockieren und Nachrichtenversand; wesentliche Abläufe praktisch bestätigt.
- [x] Lokale Benutzer und Gäste erhalten nur ein Demonstrationspostfach, keinen echten Versand.
- [x] Offizielle MVA-Nachrichten als getrennte, berechtigungsgebundene Funktion vorbereitet.
- [ ] Offiziellen Einzelversand praktisch abnehmen (siehe P0 – 2).
- [x] Persönliche Erfahrungsberichte: private Entwürfe, eigene Verwaltung, freiwilliges Einreichen einer separaten Veröffentlichungskopie nach Vorschau und Bestätigung.
- [x] Moderations- und Meldefunktionen sowie Rücknahme/Löschung in Preview bereitgestellt.
- [x] Private Speicherung, Einreichung des fiktiven Prüfberichts und am 25.12.2026 Status „In Prüfung“ durch Betreiber bestätigt.
- [x] Berichte-Übersicht neu gegliedert: bis zu zehn neueste freigegebene Berichte in einer Tabelle, darunter private Originale und eigene Veröffentlichungskopien mit Status und Aktionen. Sichtbarkeit bleibt kontogebunden.
- [ ] Praktische Abnahme der neuen Berichte-Übersicht einschließlich Kontentrennung.
- [ ] Praktische Abnahme von Moderation, Sichtbarkeit und Rücknahme/Löschung (siehe P0 – 3).
- [x] Einheitliches scharfes grünes Auge als Sichtbarkeitshinweis in DE/EN/FR: Nickname, veröffentlichte bzw. zur Veröffentlichung eingereichte Beiträge und Berichte sowie je nach Freigabe Profilbild. Private Originalberichte und private Profilbilder bleiben ohne Augen-Symbol. Forum verwendet beim Einreichen nur den ausdrücklich gewählten Kontonickname.
- [ ] Sichtbarkeitshinweise am PC/iPhone praktisch abnehmen.
- [x] Ergänzende Datenminimierung für öffentliche Community-Beiträge vorbereitet; isolierte Positiv- und Negativprüfungen mit ausschließlich fiktiven Datensätzen erfolgreich (Lesen, Einreichen, Moderation und Zugriffstrennung). Keine bestehenden Daten verändert.
- [x] Betreiberfreigabe erteilt, Datenminimierung am 26.12.2026 in der gemeinsamen Cloud-Konfiguration aktiviert und serverseitig positiv wie negativ verifiziert. Lese-, Einreichungs- und Verwaltungsfunktionen bleiben vorgesehen; vorhandene Inhalte unverändert.
- [x] Öffentliche Preview nach Aktivierung im Desktop-Browser geprüft: freigegebener Gästebucheintrag mit Sichtbarkeitssymbol sichtbar, Forum-Kategorien ohne Ladefehler erreichbar.
- [ ] Praktische Abnahme mit angemeldeten Testkonten (Einreichen und Moderation) und iPhone-Prüfung nach der Datenschutzkorrektur; keine Änderung der Produktionsoberfläche vorgenommen.
- [x] Betreiberwunsch bestätigt: Veröffentlichung in Forum/Gästebuch künftig mit vorher bestätigtem, eindeutigem Kontonickname. Server-Schutzmodell in vollständig fiktiver isolierter Umgebung positiv/negativ geprüft; keine Änderung bestehender Inhalte.
- [x] Bestätigter, eindeutiger Kontonickname für das Schreiben im Forum und Gästebuch: Betreiberfreigabe erteilt, Bedienung in DE/EN/FR und serverseitige Regel am 26.12.2026 aktiviert; Preview-Integration über PR #225 erfolgreich. Gäste können weiterhin lesen, bestehende Beiträge und Kontodaten bleiben unverändert. Produktionsoberfläche unverändert.
- [x] Automatisierte Abnahme der Nickname-Regel: 62 isolierte Auth-/Cloud-/Community-/Forum-/Offline-Browserprüfungen, 13 isolierte Zugriffsprüfungen und 10 zusätzliche Browserprüfungen mit fiktiven Daten bestanden. Aktivierung und Zugriffsabgrenzung serverseitig kontrolliert, keine realen Testbeiträge erstellt.
- [x] Praktische Abnahme am 26.12.2026: Betreiber bestätigt beim angemeldeten Testkonto mit bestätigtem Nickname die Anzeige „Neues Thema“ in der normalen Preview. Gäste können Forum und Gästebuch lesen, aber nicht schreiben.
- [x] Praktischer Browser-Abgleich des Demonstrationspostfachs: lokaler fiktiver Versand erscheint im Demo-Postausgang; nach Beenden und erneutem Öffnen nicht mehr vorhanden. Keine echte Nachricht gesendet.
- [ ] Weitere praktische Abnahme mit angemeldeten Testkonten: Einreichung, vorzeitige Fremdsichtbarkeit ausschließen, Moderation nach ausdrücklicher Freigabe und iPhone-Abgleich.
- [ ] Forum- und Gästebuch-Moderation sowie Sichtbarkeit bei weiteren Änderungen prüfen.

### My Vaping Education

- [x] Mehrsprachige Lernbereiche, Grundlagenkurse, Quiz und Lernfortschritt.
- [x] Sachliche Kurse zu Geräteaufbau, Akkusicherheit, Pflege und Reinigung, Materialkunde, Nikotin, gesundheitlichen Risiken und rechtlicher Aufklärung.
- [x] Erweiterten Grundlagenkurs sowie Kurse zu E-Zigarette, Tabakerhitzer, Vaporizer, Liquid-Mathematik und weiteren Themen in Preview bereitgestellt.
- [x] Eigener Education-Bereich mit Logo, Kursübersicht und „Meine Kurse“.
- [x] Kursbuchung, Lernplanung, Prüfungstermin, Fortschrittsanzeige und Prüfungshistorie.
- [x] App-interne Lernnachweise mit Zertifikatsansicht und Druck/PDF vorbereitet; keine externe Qualifikation oder Anerkennung.
- [x] Kursinhalt und separater nicht ausgefüllter Prüfungsbogen mit Education-Logo als Druck/PDF vorbereitet; Druckbuttons ausschließlich bei passender persönlicher Kursbuchung der aktuellen Version; ohne Buchung bleibt die Kursoberfläche vollständig unverändert, auch ohne gesperrte Buttons oder Hinweis. Lokale Modellprüfung bestanden; praktische Abnahme noch offen.
- [ ] Gezielte Abnahme der neueren Kursfunktionen, Quiz, Wiederholungen, PDF-/Druckansicht, Sprachwechsel und Datenerhalt.
- [ ] Größere Akademie-Erweiterung, Kursversionierung und weitere Lernfunktionen gemäß 1.4.2.

### Kontrolliert Vapen

- [x] Übersicht und individualisierbare Bestandsaufnahme mit Kalenderwochen, Sessions, Zeitfenstern und konsumfreien Tagen.
- [x] Programmstruktur mit zwölf Schritten und mehrsprachiger Navigation.
- [x] Reflexions- und Zielseiten, unter anderem Pro/Kontra Veränderung, Bilanz, persönliche Ziele, Freizeitaktivitäten, Belastungen und Erfolge sichern.
- [x] Auswertung nach individuell gewählten Kategorien und Wochen, mit persönlichen Zielen und Selbsteinschätzung.
- [x] Einheitliche Druck-/PDF-Funktion in den Schritten; Änderungen und gespeicherte Inhalte nutzergebunden.
- [x] Druck/PDF der angezeigten Wochentabelle einschließlich Wochenangabe und Kategorienansicht vorbereitet; tatsächliche Ausgabe auf PC/iPhone noch prüfen.
- [ ] Neue Wochen- und Schrittauswertungen gezielt auf Berechnung, Speicherung, Wochenwechsel und mobile Darstellung prüfen.
- [ ] Weitere Inhalte und Auswertungskomfort in 1.4.2 ergänzen. Keine pauschalen Dosierungsempfehlungen oder medizinischen Erfolgsversprechen.

### Info, Rechtliches, Kontakt und Auffindbarkeit

- [x] Info-Seite, Hilfe, Leitbild und Verweise in der App; Leitbild unter anderem mit Gleichberechtigung, Teilhabe, Solidarität, Schutz und Selbstbestimmung.
- [x] Datenschutz, Datensicherheitsblatt, AGB und Impressum in der App verlinkt; Sprachwechsel der Rechtsseiten und des Leitbilds auf PC/iPhone bestätigt.
- [x] Druck-/PDF-Funktion mit MVA-Logo für Datenschutz, Datensicherheit, AGB und Leitbild ergänzt.
- [x] Einheitliche grüne Symbole für Druck, PDF und kombinierte Druck/PDF-Aktion erstellt; kombinierte Buttons mit lokalisierten erklärenden Maus-Hinweisen versehen. Nach Betreiberfeedback schärferes einteiliges Vektorsymbol mit größerer Darstellung ohne Unschärfefilter erstellt; visuelle Abnahme in der App noch offen.
- [x] Druck/PDF-Symbol direkt in der App eingebettet, ohne separate Bildanforderung; öffentliche Rechtstexte für Offline-Nutzung nach einem Online-Aufruf vorbereitet. Gespeicherte Dokumentfassung wird kenntlich gemacht; keine Konten- oder Tagebuchdaten im Dokumentcache.
- [ ] Offline-Anzeige und Druck der Rechtstexte nach vorherigem Online-Laden sowie neue Druckansichten auf PC/iPhone praktisch prüfen; vollständige Offline-Installation bleibt für 1.4.2 vorgesehen.
- [x] Kontaktbereich und mehrsprachiges Kontaktformular; isolierte und praktische Funktionsprüfungen durchgeführt.
- [ ] Kontaktpostfach, Zustellung, Datenschutz sowie Lösch- und Aufbewahrungsregeln bei der finalen Abnahme prüfen.
- [x] Deutsche E-Mail-Gestaltung mit MVA-Logo vorbereitet und gespeichert.
- [x] SEO-Grundausstattung der öffentlichen Info-Seiten vorbereitet; bestehende Produktionskonfiguration erhalten.
- [x] Quellstand der Veröffentlichungseinstellungen am 26.12.2026 erneut geprüft: Preview-App, Informations- und Rechtstextseiten sowie untersuchte Testoberflächen mit Indexierungsausschluss; Produktions-App von Indexierung ausgeschlossen, öffentliche Registrierung weiterhin gesperrt, öffentliche Produktions-Info-Seite separat vorgesehen. Keine Indexierungsänderung. Tatsächlichen Indexierungsstatus nach Freigabe prüfen.
- [x] Freiwillige Projektunterstützung über einen externen Zahlungslink eingebunden; Zahlungsabwicklung außerhalb der App.
- [ ] Projektunterstützung, Anbietervorgaben, Zahlungsstatus und rechtliche/steuerliche Rahmenbedingungen vor einer allgemeinen Bewerbung abschließend klären.
- [x] Open-Source-Lizenz für MVA-eigene Inhalte dokumentiert; Drittmaterialien sind davon ausgenommen.
- [ ] Drittmaterialien, Quellenvermerke, Bild- und Markenrechte vor allgemeiner Veröffentlichung prüfen.
- [ ] Freigegebene öffentliche Info-Seiten nach Veröffentlichung live prüfen; Webmaster-Verifizierung/Sitemap und Indexierungsstatus prüfen.
- [ ] Erforderliche rechtliche Inhalte, Betreiberangaben, Datenschutz-Einwilligungen und Widerruf, Aufbewahrung/Löschung, Dienstleister und mögliche weitere Datenschutzpflichten vor Produktionsrelease abschließend prüfen. Dokumente allein bestätigen keine Rechtskonformität.

## Version 1.4.2 – weitere Funktionen und Ausbau

Nach 1.4.1 bearbeiten; bereits umgesetzte Preview-Funktionen bleiben erhalten. Nicht sicherheitskritische technische Bereinigung und zusätzliche Komfortfunktionen sind kein Blocker für 1.4.1.

### Oberfläche, Tagebuch und Einstellungen

- [ ] Verbliebene Übersetzungen vereinheitlichen; vollständige Sprachprüfung DE/EN/FR.
- [ ] Bedienungs- und Layoutfeinschliff, Barrierearmut, zusätzliche Designs und optional verbesserte Startanimation.
- [ ] Kategorien und persönliche Einstellungen erweitern, Hilfebibliothek aktualisieren; keine historischen Einträge durch Ausblenden löschen.
- [ ] Optional geräteübergreifende Einstellungen für Sprache, Design und Animation prüfen.
- [ ] Installierbare Progressive Web App (PWA) für Windows-PC und iPhone; Offline-Anzeige, Updates, Installation und Datenerhalt prüfen.
- [ ] Weitere Geräte-, Foto- und PDF-Komfortfunktionen.

### Kontrolliert Vapen

- [ ] Zwölf Schritte weiter vervollständigen und individuelle Wochenziele, Fortschritte, Selbsteinschätzung und Auswertung weiterentwickeln.
- [ ] Individuelle Tages-/Wochenziele je Kategorie und konsumfreie Tage; nachvollziehbare Ist-/Ziel-Vergleiche, Wochenverlauf und Wiederanzeige historischer Werte.
- [ ] Persönliche Reflexion und frei wählbare Ziele unterstützen; fehlende Daten nicht als Nullwerte behandeln.
- [ ] Auswertungen, Wochenwechsel, Druck/PDF und Synchronisierung in DE/EN/FR auf PC/iPhone prüfen.

### Education und Akademie

- [ ] Sieben Lernlevel (Newbie, Anfänger, Fortgeschrittener Anfänger, Fortgeschritten, Experte, Profi, Master) mit aufeinander aufbauenden sachlichen Kursen.
- [ ] Aufstieg über Kursfortschritt und Wissenstest; bestehendes Konzept: mindestens 75 % der Level-Kurse abgeschlossen und 80 % im Level-Test. Wiederholungen ermöglichen; bisherige Fortschritte erhalten.
- [ ] Kurskatalog, Kursversionen, Archiv und Lernhistorie ausbauen; nachvollziehbare Prüfungen und Lernnachweise.
- [x] Grundfunktion für getrennte Kurs- und Prüfungsdrucke mit Education-Logo in 1.4.1 vorbereitet.
- [ ] Drucklayout und Dokumentgestaltung weiter verfeinern; Erinnerungen, Lernplanung und zusätzliche Auszeichnungen ausbauen.
- [ ] Fachliche Aktualität, ausgewogene Risikoinformationen, Sprachversionen und geräteübergreifenden Lernfortschritt prüfen.

### Speicher, Medien und Zuverlässigkeit

- [ ] Weitere bedarfsgerechte Synchronisierung und Medienverwaltung; Speicherbedarf, Laufzeiten und Fehlerverhalten verbessern.
- [ ] Bestehende Daten und Medien rückwärtskompatibel erhalten; portierbare Backups und sichere Wiederherstellung gewährleisten.
- [ ] Komfort für Backup, lokale Sicherung und Speicherübersicht ausbauen.
- [ ] Automatisierte Regressionstests, Fehlerdiagnose und Wartbarkeit weiterentwickeln.
- [ ] Abgeschlossene QA und gesonderte Produktionsfreigabe für 1.4.2.

### Benutzerkonten, Nachrichten und Kommunikation

- [ ] Individuelle E-Mail-Absendergestaltung und englische/französische Vorlagen; Zustellung in gängigen Mailprogrammen prüfen.
- [ ] Optionale Anmeldung mit Google und Facebook vorbereiten, weitere Anbieter evaluieren; bestehende E-Mail-Anmeldung und Konten erhalten. Sichere Kontoverknüpfung und Wiederherstellung prüfen.
- [ ] Nachrichtenanhänge, freiwillige Benachrichtigungen, Filter und gegebenenfalls offizieller Rundversand nur nach Datenschutz- und Berechtigungsprüfung.
- [ ] Weitere Erfahrungsbericht-Funktionen wie Bewertungen, Versionen oder Statistik nach Bedarf prüfen.
- [x] Seitenaufrufzähler für die Preview vorbereitet.
- [ ] Datenschutzfreundliche App-Übersichtszählung und Kommunikation über öffentliche Informationsseiten weiterentwickeln.
- [ ] Vor Öffentlichkeitsarbeit Rechts- und Plattformprüfung durchführen; ausschließlich sachliche App-Kommunikation ohne Produktwerbung, Konsumanreize oder Ansprache Minderjähriger.

## Version 1.5 – erweitertes Benutzersystem

- [ ] Zusätzliche Anmeldemethoden und sichere Kontoverknüpfung abschließen, soweit nicht bereits in 1.4.2 umgesetzt.
- [ ] Erweiterte freiwillige Profilinformationen und getrennte Sichtbarkeitseinstellungen, einschließlich optionaler Website und Kontaktinformationen.
- [ ] Profilbearbeitung, Datenschutz, Einwilligung, Datenminimierung und Löschung prüfen; private Kontodaten standardmäßig nicht öffentlich.
- [ ] Bestehende Konten, private Tagebücher und Medien bei allen Änderungen erhalten.
- [ ] Rollen- und Berechtigungsprüfung sowie eigenständige Release-Abnahme.

## Version 1.6 – Community-Forum

- [x] Erste Forum-Oberfläche, Themen, Antworten und Moderationsgrundlage in Preview vorbereitet.
- [ ] Forum-Kategorien, Themenübersicht, Suche und Detailansichten weiterentwickeln.
- [ ] Freiwillige Sichtbarkeitsauswahl für Beiträge; öffentliche und nur angemeldet sichtbare Inhalte zuverlässig voneinander trennen.
- [ ] Eigene Beiträge bearbeiten/löschen, freiwilliges Profilbild, Meldungen, Spam-Schutz, Moderation und geeignete Benachrichtigungen.
- [ ] Sichtbarkeit, Gastzugriff, Kontentrennung und Moderation vor Freigabe praktisch prüfen.
- [ ] Responsive Darstellung, DE/EN/FR, klare Nutzungs- und Community-Regeln.

## Version 1.7 – SEO und Auffindbarkeit

- [ ] Öffentliche Seitenstruktur, eindeutige Titel/Beschreibungen und Sprachversionen weiter optimieren.
- [ ] Sitemap, Canonical-/Sprachverweise, strukturierte Daten und Social-Sharing-Angaben für ausdrücklich öffentliche Inhalte pflegen.
- [ ] Ladezeiten, mobile Darstellung, Barrierearmut, Bildoptimierung sowie Fehlerseiten prüfen.
- [ ] Sachliche Projekt- und Funktionsinformationen, Hilfetexte und FAQ redaktionell verbessern.
- [ ] Google Search Console und weitere geeignete Webmaster-Dienste nutzen; Indexierungsstatus und datenschutzfreundliche Messung nach Freigabe kontrollieren.
- [ ] Ausschließlich öffentliche Informationen indexieren; private Konten, Tagebücher, Medien und geschützte Community-Inhalte bleiben ausgeschlossen.
- [ ] Öffentlichkeitsarbeit erst nach rechtlicher und redaktioneller Prüfung sowie ausdrücklicher Freigabe.

## Bisherige Grundlagen (Alpha 1.3)

- [x] Tagebuch, Geräteverwaltung, Materialsammlung, Galerie, Lern- und Questfunktionen.
- [x] Lokale Nutzung, E-Mail-Anmeldung und verschlüsselte Cloud-Speicherung mit Wiederherstellung.
- [x] JSON-Backup, CSV-Import/-Export und geräteübergreifende Tests.
- [x] Deutsche und englische Oberfläche, Hilfe, Profilmenü und mobile Darstellung.
- [x] Wesentliche Anmelde-, Speicher-, Medien-, Import- und Wiederherstellungsprüfungen in der Preview bestätigt.
- Die weitere Stabilisierung und Produktionsfreigabe erfolgt im jeweiligen aktuellen Release-Paket; ältere Detailprüfungen sind keine automatisch zusätzlichen Releaseblocker.

## Repository-Sicherheitsprüfung – 25.12.2026

- [x] Automatisierte Musterprüfung des aktuellen öffentlichen Preview-Repositories und der erreichbaren Versionshistorie mit anschließender Kontextprüfung abgeschlossen. Keine bestätigten geheimen Zugangsdaten festgestellt; öffentlich vorgesehene Client-Konfigurationen und Testwerte getrennt bewertet.
- [x] Öffentliche Roadmap bereinigt; Ergebnisse werden ohne persönliche Angaben und technische Einzelfunde dokumentiert.
- [x] Weitere aktuelle öffentliche technische Statusdokumente datenschutzbezogen überarbeitet; sachliche Funktions-, Prüf- und Freigabeergebnisse bleiben erhalten. Rechtstexte und Lizenzangaben bleiben unverändert.
- [x] Historische personenbezogene Angaben bewertet und unnötige Angaben aus den bearbeiteten aktuellen Dokumentfassungen entfernt.
- [x] Automatische Entwicklungsabläufe der Preview auf eingeschränkte Rechte und feste Abhängigkeiten umgestellt; automatisierte Prüfung der öffentlichen Statusdokumente und Workflow-Grundregeln ergänzt.
- [x] Lokale Konfigurations- und Dokumentationsprüfung, sieben durch den Preview-Stand ausgelöste automatische Prüfläufe sowie die Preview-Bereitstellung erfolgreich.
- [x] Die weiteren isolierten GitHub-Prüfungen im Preview-Testzweig gestartet; erweiterte automatisierte Freigabeprüfung bestanden, ältere Testsimulationen überprüft und aktualisiert.
- [x] Allgemeinverständliche deutsche Fassung des öffentlichen Datensicherheitsblatts bereinigt; notwendige Nutzerschutzhinweise und offene Prüfungen bleiben enthalten.
- [x] Englische und französische Fassung des bereinigten Datensicherheitsblatts am 25.12.2026 nach Freigabe aktualisiert; Abschnittsanzahl, passende Dokumentfassung und unveränderte übrige Rechtstexte verifiziert.
- [x] Im vorangegangenen Preview-Prüflauf fünf automatisierte Prüfabläufe erfolgreich. Die Abweichung im Rechtstext-/Drucktest wurde auf die fehlende Aktualisierung der Übersetzungen zurückgeführt und korrigiert.
- [x] Nach Aktualisierung der Übersetzungen alle sechs automatisierten Prüfabläufe des betreffenden Preview-App-Stands bestanden, einschließlich Rechtstext-/Drucktest in DE/EN/FR und isolierter Wiederherstellungsprüfung.
- [x] Zusätzlichen isolierten Browser-/PDF-Regressionstest für Kursbuchung, leeren getrennten Prüfungsbogen, Wochenansicht sowie Druckisolation erstellt und in die automatischen Prüfabläufe aufgenommen; Syntaxprüfung bestanden.
- [x] Erster isolierter Browser-/PDF-Drucktest erfolgreich abgeschlossen.
- [x] Fehler im Testaufbau für einen veralteten Druckbutton korrigiert; Offline-Browserprüfungen für Symbol, öffentliche Rechtstexte, Leitbild und Drucklogo ergänzt.
- [x] Alle sechs automatisierten Prüfabläufe des Preview-Stands vom 26.12.2026 bestanden, einschließlich Browser-/PDF-Test für Offline-Anzeige, Rechtstexte, Drucklogo und Drucksymbol sowie Wiederherstellung und private Berichte.
- [x] Nach iPhone-Rückmeldung am 26.12.2026 Drucklogo in Datenschutz, Datensicherheit, AGB und Leitbild direkt in das App-Modul eingebettet (bestehendes Logo als optimierte WebP-Version), ohne separate Bildanforderung. Originalgrafik und Rechtstexte unverändert.
- [x] Alle sechs automatisierten Prüfabläufe des Preview-Stands nach der Sichtbarkeitserweiterung am 26.12.2026 erfolgreich; der Browser-/PDF-Test der Rechtstexte einschließlich eingebettetem Drucklogo ist bestanden.
- [ ] Praktische Offline-/Druckabnahme auf PC/iPhone; verbleibende öffentliche Dokumentfassungen bestätigen.
- [x] Überholte Annahme eines isolierten Community-Browser-Regressionstests identifiziert und den Testaufbau auf die aktuelle Zugriffstrennung abgestimmt; lokale Strukturprüfung bestanden. Keine Änderung der Live-Zugriffsregeln.
- [x] Testaufbau der isolierten Cloud-Krypto-/Medienprüfung korrigiert; lokale Prüfung von verschlüsselten Daten, Medien, Wiederherstellung, Kompatibilität zum Produktionsformat sowie Fehlerfällen bestanden. Keine Änderungen an echten Cloud-Daten.
- [x] Isolierten Community-Testaufbau an die erforderliche Rechtstextbestätigung bei der Anmeldung angepasst; Syntaxprüfung bestanden, erneute Prüfung mit vollständig fiktiven Konten angestoßen.
- [x] Der isolierte Community-Browser erreicht die Rechtstextbestätigung; die zeitlich zu frühe Kontrolle der gespeicherten Bestätigungen im Testaufbau wurde korrigiert. Syntaxprüfung erfolgreich; neuer Prüfversuch gestartet.
- [x] Aktualisierter isolierter Community-Prüflauf am 26.12.2026 bestanden: 62 reale Browser-/Auth-/Cloud-/Community-/Forum-/Offline-Prüfungen plus 13 Prüfungen der getrennten Testzugänge. Nur fiktive Konten; keine Änderung in der gemeinsamen Cloud.
- [x] Im zusätzlich gestarteten Cloud-Regressionslauf die abgeschlossenen Datenbank-, simulierten Browser-, Legacy-Migrations-, Wiederherstellungs- und Verschlüsselungs-/Medienprüfungen erfolgreich bestätigt.
- [x] Community-Nickname-Integration und automatisierte Prüfungen am 26.12.2026 erfolgreich; sechs nachfolgende Prüfabläufe im Preview-Hauptzweig (Sitzungsschutz, private Erfahrungsberichte, Seitenaufrufe, Repository-Hygiene, isolierte Wiederherstellung und Rechtstext-/PDF-Browserprüfung) bestanden. Sicherheitsdiagnose nach Aktivierung erneut geprüft; keine neuen Hinweise durch die Änderung.
- [x] Bereitstellung im öffentlichen Preview-Browser bestätigt (Forum und Gästebuch als Gast lesbar, keine Schreibmöglichkeit ohne Anmeldung, neuer Nickname-Hinweis sichtbar). Die Produktionsoberfläche wurde nicht geändert.
- [x] Einen veralteten isolierten Cloud-Testaufbau an die aktuellen versionierten Kontobestätigungen angepasst; Syntaxprüfung bestanden, Folgelauf im getrennten Prüfzweig angestoßen (PR #226). Keine Änderung am App-Code, an Live-Konten oder Bestätigungsregeln.
- [ ] Vollständige Cloud-Regressionsreihe und abschließende praktische Abnahme bestätigen; nicht abgeschlossene Läufe nicht als bestanden zählen. Verbleibende Betreiberprüfungen zu Kontosicherheit, Repository-Verwaltungseinstellungen und Veröffentlichungsumfang erledigen.
- [ ] Umgang mit historisch weiterhin erreichbaren Angaben gesondert entscheiden und gegebenenfalls koordiniert bereinigen; keine automatische Änderung der Versionshistorie.
- [x] Statische Prüfung der Preview-Veröffentlichungseinstellungen und vorhandenen Registrierungssperre durchgeführt; tatsächlicher serverseitiger Zugriff wird gesondert geprüft.
- [x] Aktuellen Stand aller direkt eingebundenen App-Abhängigkeiten mit der Produktionsbasis abgeglichen; alle sind in Preview vorhanden.
- [ ] Zusätzlichen browserseitigen Basisschutz aus dem Testzweig nach erfolgreicher Regression abnehmen und verbleibende Seitentypen sowie den vollständigen Produktions-Dateiumfang prüfen.
- [x] Sicherheitsstatus des gemeinsam genutzten Cloud-Dienstes erneut lesend geprüft.
- [x] Verbleibende Cloud-Sicherheitshinweise lesend kontextbezogen bewertet; ein ergänzendes Schutzmodell im isolierten Umfeld mit synthetischen Fällen erfolgreich geprüft.
- [ ] Erforderliche Schutzmaßnahmen einschließlich praktischer Integration und Verwaltungseinstellungen im autorisierten Betreiberprozess bestätigen.
- [ ] Live-Zugriffsschutz, Berechtigungen und abschließende Sicherheits-/Wiederherstellungsprüfung im Rahmen der Release-Pflichtpakete bestätigen.
- Eine automatisierte Musterprüfung allein ist keine vollständige Sicherheitsfreigabe. Prüfung und Konfiguration der Produktionsversion erfolgen separat; keine automatische Produktionsfreigabe.

## Dokumentations- und Sicherheitsgrundsätze

Die öffentliche Roadmap wurde am 25.12.2026 auf eine funktions- und ergebnisorientierte Darstellung umgestellt. Detaillierte Betriebsprotokolle, Angaben zu Prüfkonten und Datenbeständen, konkrete interne Berechtigungsstrukturen und nicht öffentliche Sicherheitsbefunde gehören nicht in die öffentliche Roadmap. Die früheren Entwicklungsnachweise werden hier zusammengefasst, nicht als neue Freigabe gewertet.

- Öffentliche Dokumentation darf keine Zugangsdaten, personenbezogenen Prüf- oder Kontoinformationen und unnötige interne Sicherheitsdetails enthalten.
- Sicherheitsrelevante Einzelfunde und technische Diagnoseprotokolle separat und zugriffsgeschützt bearbeiten. Die öffentliche Roadmap hält nur den erforderlichen Status und das Abschlusskriterium fest.
- Vor Produktionsfreigabe: offene Ergebnisse der Repository-Prüfung abarbeiten; öffentliche Dateien und Deployment-Einstellungen sowie die erforderlichen Datenschutz-/Zugriffsanforderungen verifizieren.
- Sensible Daten und private Inhalte werden nicht veröffentlicht, nur freigegebene öffentliche Inhalte sind sichtbar.
- Keine automatische Produktionsfreigabe oder Registrierungsöffnung. Jede Version benötigt eigene QA und ausdrückliche Freigabe.

