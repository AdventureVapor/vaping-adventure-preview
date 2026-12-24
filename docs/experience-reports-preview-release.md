# Erfahrungsberichte 1.4.1 – allgemeine Preview-Anbindung

Stand 24.12.2026: gemeinsame Backend-Freigabe vom Betreiber erteilt, Gate und normale Preview aktiviert; Browser-Abnahme noch offen. Private Erfahrungsberichte verbleiben im vorhandenen verschlüsselten Cloud-Spielstand bzw. lokal. Keine automatische Kopie, keine neue Speicherung der privaten Originale.

## Funktionen

- Bestätigte, angemeldete Konten können nach Freigabe veröffentlichte Berichte lesen, filtern, bewerten und melden. Gäste und rein lokale Nutzer erhalten keinen Zugriff auf die echte Veröffentlichungsdatenbank.
- Aus einem privaten Bericht wird ausdrücklich eine separat editierbare Veröffentlichungskopie erstellt. Vor Versand werden Titel, Text, öffentliche Kategorie und der Kontonickname angezeigt. Datenschutzwarnung und zwei Hinweise in einer ausdrücklich zu bestätigenden Checkbox. Bearbeitung setzt Zustimmung zurück. Eine Wiederholung nach unklarer Übertragung verwendet dieselbe zufällige Kopien-ID.
- Der Server akzeptiert nur die sechs ausgewählten Felder der bestätigten Kopie, legt sie atomar als pending an; kein Serverentwurf vor Zustimmung. Der private Originalbericht, Original-ID, Datum, Cloud-Schlüssel, Konto-ID und Tagebuch werden nicht übertragen.
- Nur freigegebene Berichte sind für andere sichtbar. In eigener Liste sind eingereichte Kopien mit Status und Rückzug/Löschung sichtbar. Zurückgezogene Kopien bleiben bis zur Löschung in der eigenen Liste und sind nicht öffentlich. Keine Bearbeitung ohne neue separate Kopie. Bestehende externe Kopien können nicht zurückgerufen werden.
- Moderation ausschließlich mit aktiver Sitzung und serverseitig verwaltetem `raw_app_meta_data.mva_preview_reports_moderator=true`, kein Moderator automatisch zugewiesen; inzwischen genau ein vom Betreiber bestätigtes aktives Moderatorkonto vorhanden. Eigene Berichte dürfen auch durch Moderatoren nicht selbst freigegeben werden. Meldungen, Ablehnung, Ausblenden und Revisionen geschützt.
- Kategoriezuordnung: private Kategorien Allgemein/Sonstiges werden in der öffentlichen Vorschau ausdrücklich als Mehrere Kategorien angezeigt; Tabakheater wird als heated gespeichert. Nickname stammt aus dem Kontoprofil und muss gültig und kollisionsfrei sein. Autorisierung nutzt niemals frei änderbare Nutzermetadaten.

## Prüfung und Freigabe

- [SQL-Kandidat](../review/experience-reports/general-publication-candidate.sql) und [Rollback-Test](../review/experience-reports/general-publication-checks.sql) gemeinsam innerhalb einer Transaktion ausschließlich im Migration-Testprojekt ausgeführt. Bestanden, Rückrollkontrolle bestätigt keine neue Schema/RPC-Installation im Testprojekt. Direkte Tabellenrechte gesperrt; öffentliche RPC SECURITY INVOKER, private Dispatch-Funktion prüft Rollen und Sitzung.
- [App-Modelltest](../tests/general-publication-model.test.cjs) bestanden mit simuliertem DOM: Vorschau, Zustimmung, Übertragung nur der Kopie, unverändertes Original, lokale Sperre und keine Moderation bei normalen Nutzern.
- [Browser-Test](../tests/general-publication.test.cjs) vorbereitet, aber kein ausführbarer Chromium in dieser Umgebung. Browser-Abnahme bleibt offen. Keine Wiederholung bestehender privater Speicher- und Nachrichtenpraxistests.

### Ergänzende Vorprüfung (24.12.2026)

- Gemeinsames Projekt nur gelesen: 7 berechtigte bestätigte Konten, 1 berechtigter Moderator, Veröffentlichungsschema und RPC noch nicht installiert. Security-Advisor-Baseline: 11 INFO (RLS ohne Policy), 4 WARN (bestehende öffentliche SECURITY DEFINER-RPCs), 1 WARN (Leaked Password Protection aus, separat zu prüfen).
- Erweiterter SQL-Test in MVA Migration Test mit tatsächlichen Rollen authenticated/anon und synthetischen Konten, weiterhin simulierte JWT-Claims (kein Auth-Login): fehlende/fremde/abgelaufene Sitzung, direkter Tabellenzugriff, clientseitig manipuliertes Moderatorflag, Bewertung und unmittelbarer Moderatorentzug bestanden. Separater Read-back bestätigte Rollback: kein Berichtsschema/RPC, Kontenanzahl und Moderatorbestand unverändert.
- Frontend: Berichtsliste vor jedem Refresh leeren; bei Zugriffsfehler werden keine zuvor geladenen Berichte angezeigt. DOM-Modelltest bestanden; Browser-Testskript erweitert, aber Chromium-Binärdatei fehlt. Kein Live-Login, keine privaten Inhalte gelesen.
- Gemeinsame Installation und Gate-Aktivierung bleiben ausdrücklich genehmigungspflichtig. Vor Installation Baseline erneut prüfen; bei nicht erwarteten Abweichungen stoppen.

## Live-Schritte und Ergebnis

1. Eindeutiges, vom Betreiber bestätigtes Moderatorkonto vorhanden (Katalogprüfung: genau eines). Separates Freigabe-OK für das gemeinsam genutzte Supabase-Projekt am 24.12.2026 erteilt. Datenschutz-/Moderationshinweise bei Freigabe prüfen. Die zugängliche Haupt-App, Registrierung und Cloud-Spielstände bleiben unverändert.
2. Erledigt: Migration `mva_preview_general_report_publication` mit initial geschlossenem Gate installiert; Rechte/RLS und Security Advisor geprüft (5/5 RLS, 0 direkte Tabellenrechte, öffentlicher INVOKER, anon/service_role ohne RPC-Rechte, 0 Kopien/Bewertungen/Meldungen). 16 INFO (+5 erwartete private Tabellen), 4 bestehende RPC-WARN und 1 bestehende Passwortschutz-WARN. Die private Tabelle `mva_preview_reports_private.release_gate` ist administrativ; direkte Client-Tabellenrechte fehlen. Vor Aktivierung bestätigen, dass das Moderatorflag weiterhin ausschließlich für das bereits bestimmte Konto gesetzt ist; keine Konten ändern. Gate aktiviert; tatsächliche Rolle authenticated ohne Sitzung und anon sowie direkte Tabellenleseversuche erneut abgewiesen. `releaseReady=true` ausschließlich im normalen Preview-Repository und Cache-Version erhöht. Die gemeinsame Datenbank unterscheidet nicht zuverlässig den Webseitenpfad; die Produktions-App darf daher erst mit separatem Release eine Benutzeroberfläche erhalten.
3. Noch offen: Ein gemeinsamer Browser-Test mit erfundenem Bericht, Autor, getrenntem Leser und Moderator: private Kopie unverändert, Vorschau/Einreichung, vor Freigabe nicht lesbar, Freigabe/Meldung, Rücknahme/Löschung. Lokaler Nutzer nur privat. Keine echten personenbezogenen oder Gesundheitsangaben in Testberichten. 
4. Rückweg: Gate false und App-Schalter false setzen; Moderatorflag bei Bedarf entziehen. Keine Erfahrungsberichte, privaten Daten oder Konten pauschal löschen. Produktionsübernahme bleibt gesondert.
