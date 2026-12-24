# Postfach und Profilbild in der normalen Preview

Stand 23.12.2026. Die normale Preview und die Haupt-App verwenden dasselbe Supabase-Projekt. Die Test-App bleibt getrennt. Ihre Nachrichten, Kontakte, Bilder und Konten werden nicht kopiert.

## Geprüfter Entwurf vom 23.12.2026

[SQL-Entwurf](../review/community-preview/candidate.sql) und [Rollback-Test](../review/community-preview/test-rollback.sql) liegen außerhalb der automatischen Migrationen. Die SQL-Prüfung mit zwei künstlichen Auth-Benutzern und simulierten Sitzungsdaten wurde im isolierten Projekt in einer Transaktion zurückgerollt. Die erste Installation erfolgte im Projekt MVA Migration Test. Die beiden separaten Testkonten Account QA Alpha und Beta wurden eingeladen. Ihre Profile bleiben bis zur persönlichen Bestätigung inaktiv. Der vollständige Test-Installer ist nur für ein leeres Schema geeignet.

Die reguläre Preview ist nach Freigabe für zwei eingeladene Testkonten geöffnet. Die [Einladungsseite](https://adventurevapor.github.io/vaping-adventure-preview/invite-test/) und der [gemeinsame Tagebuchtest](https://adventurevapor.github.io/vaping-adventure-preview/diary-invite-test.html) nutzen die neuen Funktionen im Testprojekt. QA Alpha und Beta haben die Postfächer aktiviert. Nach Abschluss der gesamten Testphase die Einladungen im Testprojekt überprüfen und widerrufen. Der bestehende Community-Test nutzt weiterhin seine eigenen Funktionen. Forum-Verknüpfung und offizieller Betreiberversand im neuen Schema sind noch nicht Bestandteil dieses Entwurfs.

## Prüfliste für die Freigabe

1. Der isolierte Browserdurchlauf mit zwei künstlichen Konten ist abgeschlossen. Bestehende Testfunktionen sind keine Freigabe der gemeinsamen Datenbank.
2. Für die gemeinsame Datenbank Änderungen und Rückweg separat prüfen und freigeben. Direkte Tabellenzugriffe sperren. Jede Funktion muss Einladung, aktiven Sitzungsbezug, Benutzer-ID und Berechtigung selbst prüfen. Die Oberfläche allein schützt keine Daten.
3. Der Server leitet die Identität aus der angemeldeten Benutzer-ID ab. Nur den bestätigten Kontonickname verwenden. Änderungen und Namenskollisionen, fehlende Namen und reservierte Namen vor Aktivierung behandeln. Keine E-Mail als Ersatz. Kein automatisches öffentliches Profil bei der Anmeldung. Die Nutzung des öffentlichen Namens vor der ersten Aktivierung ausdrücklich bestätigen lassen.
4. Die erste Testgruppe braucht serverseitig gesetztes app_metadata.mva_community_preview = true. Nur für diese Konten und nach erfolgreicher Prüfung backendReady in community-account.js aktivieren und die Skriptversion erhöhen. Registrierung und Produktion bleiben gesonderte Entscheidungen.

## Vertrag für die Schnittstellen

- mva_preview_community verwendet p_action und p_payload wie in community-app.js. status liest die Aktivierung ohne Änderung. activate verlangt confirm=true und den aktuellen Kontonamen. Nach einer Namensänderung ist eine neue Bestätigung erforderlich. Namen mit dem Präfix MVA sind reserviert. profile liefert den kontogebundenen Namen. profile_set darf nur accept_requests und read_receipts ändern. Fremde Namen und IDs ablehnen. Offizielle Absender und Betreiberrechte serverseitig kontrollieren.
- mva_preview_avatar verwendet dieselbe Sitzung. own, set und remove liefern jpeg und visibility. Erlaubte Werte sind private, contacts und community. Ohne Bild sind jpeg null und visibility private. JPEG serverseitig validieren. get erhält maximal 25 IDs und liefert nur erlaubte Bilder nach Benutzer-ID. Bei Sperre, Entzug oder fehlendem Bild kein JPEG zurückgeben.
- Postfach und Gerätebilder bleiben getrennt. Keine Übertragung von Tagebuchinhalten, Cloud-Schlüsseln oder Wiederherstellungscodes an Community-Funktionen.

## Abnahme und Rückweg

Automatisiert im Repository: node tests/normal-preview-community.test.js und node tests/combined-preview.test.js. Die Tests simulieren die Schnittstellen. Zusätzlich mit echten eingeladenen Testkonten prüfen: Namenswechsel, ungültige Namen, Bilder entfernen, Sichtbarkeiten, Blockierung, Kontaktanfragen, Nachrichten, offizieller Versand, Abmeldung bei Netzverlust und Kontowechsel. Daneben ein nicht eingeladenes Konto testen. Tagebuch mit Medien und Backup vor und nach dem Test vergleichen.

Bei Problemen Freigabe serverseitig zurücknehmen, Ansichten schließen, backendReady deaktivieren und neue Skriptversion ausliefern. Sperre mit noch vorhandener Sitzung prüfen. Keine Tabellen oder Tagebuchdaten löschen.

## Freigabeprüfung vom 23.12.2026

**Ergebnis: Datenabgrenzung im Test bestanden. Die normale Preview bleibt gesperrt.**

- Der [SQL-Test](../review/community-preview/diary-separation-rollback.sql) lief ausschließlich in MVA Migration Test. Zwei künstliche Konten erhielten nur innerhalb der zurückgerollten Transaktion die Testberechtigungen für beide Bereiche. Beide konnten eigene Speicherstände und Datengruppen lesen. Der Zugriff auf fremde Zeilen blieb auch nach bestätigtem Kontakt gesperrt. Fremde Updates betrafen null Zeilen. Beide Testbestände blieben unverändert.
- Eine Nachricht wurde im Test zugestellt. Kontakte, Posteingang, Detailansicht und Bildabfrage enthielten keine der privaten Prüfmarkierungen. Keine der zwölf geprüften Postfach- und Bildfunktionen referenzierte die Tagebuchtabellen oder den Medienspeicher direkt.
- Die Oberfläche der normalen Preview und des Einladungstests erstellt pro Aktion einen neuen Datensatz aus den erlaubten Feldern. Der Test mit zusätzlichen Konto-, Schlüssel- und Tagebuchfeldern prüft die Anfragerümpfe. Die Anmeldung verwendet weiter die bestehende Auth-Sitzung. Selbst in Nachrichten eingegebene Inhalte werden an den Empfänger übermittelt.
- In der gemeinsamen Datenbank wurden nur Konfiguration und Zugriffsregeln geprüft. Die Tagebuchtabellen verwenden RLS mit Eigentümerprüfung. Der private Medienbereich prüft den Benutzerordner. Die beiden neuen Postfach- und Profilbildfunktionen sowie das zugehörige Schema fehlten bei der Vorprüfung.

## Ergebnis des Praxistests am 23.12.2026

Patrick bestätigte die Aktivierung im Einladungstest und anschließend den Zugriff auf das bestehende Postfach in der gemeinsamen QA-App. Nach Abmeldung, erneuter Anmeldung und Wahl der Cloud waren Tagebuch, Galerie, Gerätebild, PDF, Kontakte und Nachrichten vorhanden. Beim Wechsel zu Beta blieben Alphas private Testdaten unsichtbar. Kontakt und gemeinsame Nachrichten waren sichtbar. Auch die Neuerstellung des Wiederherstellungscodes und das Schließen der Galerie wurden bestätigt.

Die Medien lagen eingebettet im verschlüsselten QA-Spielstand. Die reguläre Speicherung mit getrennten Datengruppen und Medien sowie die Erstaktivierung in dieser Konfiguration sind noch zu prüfen. Ein vollständiger Passwort-Reset war kein Teil dieses Durchlaufs.

## Pilotstand am 23.12.2026

Nach Freigabe wurde die Migration invitation_only_preview_mailbox einmalig im gemeinsamen Projekt installiert. Nicht erneut installieren. Die beiden eingeladenen Konten erhalten erst nach persönlicher Namensbestätigung ein aktives Profil. Das nicht eingeladene Kontrollkonto wurde vor und nach der Einladung abgewiesen. Ausgangsbestand je sieben Datengruppen und zwei bzw. ein Objekt im privaten Medienspeicher. Inhalte wurden nicht ausgelesen. 

### Ergebnis des Browserdurchlaufs

Beide Testkonten haben ihr Postfach aktiviert. Die Einstellungen für Kontaktanfragen blieben nach erneuter Anmeldung mit Konto 2 erhalten. Anfrage, Annahme, Nachrichtenversand und Antwort in Gegenrichtung wurden im Browser bestätigt. Das Profilbild von Konto 2 war für den bestätigten Kontakt sichtbar und nach dem Wechsel auf „Nur ich“ ausgeblendet.

Nach dem Laden der Cloud zeigte Testkonto 2 unverändert 13 Tagebucheinträge, 23 Geräte, 6 Sorten und 1 Galeriefoto. Der Nutzer bestätigte, dass sich Galeriefoto, Gerätebilder und PDF-Anleitungen öffnen ließen. Der gemeinsame Postfach- und Cloud-Praxistest ist damit abgeschlossen. Die Freigabe bleibt auf zwei Konten begrenzt.

## Ablauf für die erste kleine Testgruppe

1. Vor dem Eingriff die gemeinsame Datenbank separat freigeben lassen. Schema und Funktionsnamen auf Konflikte prüfen. Bei vorhandenen Objekten die Installation für ein leeres Schema abbrechen. Keine QA-Tabellen, Konten, Nachrichten oder Medien übernehmen.
2. Nach Freigabe nur den geprüften SQL-Entwurf installieren. Bei weiterhin geschlossener Oberfläche prüfen, dass anonyme und nicht eingeladene Sitzungen keinen Zugriff erhalten. Zugriff auf private Tabellen ausschließen. Zwei künstliche Konten für den Pilotversuch und ein Konto ohne Einladung vorsehen.
3. Vor der Aktivierung pro Konto Anzahl der Einträge, Geräte, Sorten und Fotos sowie Lesbarkeit der Testdateien erfassen. Nur die beiden Pilotkonten einladen. Erst danach die Preview wie oben beschrieben aktivieren.
4. Bei einem Konto die Aktivierung abbrechen und nach Neuanmeldung erneut prüfen. Dann beide Postfächer bestätigen, Kontakt herstellen und Nachrichten austauschen. Den Kontowechsel mit getrennt gespeicherten Testmedien wiederholen. Das dritte Konto muss weiterhin ausgeschlossen bleiben.
5. Bei abweichenden Daten, fremden Inhalten oder Zugriff ohne Einladung sofort die Einladungen serverseitig widerrufen und die Oberfläche deaktivieren. Auch mit bereits geöffneten Sitzungen die Sperre prüfen. Keine Tabellen löschen. Erst nach dokumentierter Prüfung über weitere Einladungen entscheiden.

Der automatisierte Test simuliert beide erlaubten Preview-Adressen, den lokalen Modus, entfallene Einladungen, falsche Server und fremde Pfade einschließlich Produktion. Er ersetzt keine serverseitige Abnahme.


## Allgemeine Freigabe 1.4.1 – vorbereitet am 24.12.2026

Der vorhandene Pilot bleibt unverändert zugelassen. Die normale Preview kann nach kontrolliertem Umschalten alle bestätigten, nicht anonymen und nicht gesperrten Konten mit aktiver Sitzung erreichen. Das Postfach wird weiterhin erst nach Bestätigung des Kontonicknames aktiviert; Kontaktanfragen sind standardmäßig deaktiviert. Lokale Nutzer und Gäste haben nur das bestehende Demonstrationspostfach (rein synthetische Inhalte, keine Cloud-Anfragen). Der Deep-Link zur separaten Pilot-App wurde aus der gesperrten Ansicht entfernt.

- [Kandidat](../review/community-preview/general-release-candidate.sql): ergänzt ausschließlich eine private, RLS-geschützte Gate-Tabelle (initial aus) und ändert die existierende serverseitige Einladungsprüfung. Alle bereits vorhandenen Sitzungs-, Profil-, Kontakt-, Nachrichten- und Avatar-Prüfungen bleiben wirksam. Kein Zugriff auf Tagebuchdaten.
- [Gezielter SQL-Test](../review/community-preview/general-release-checks.sql): zusammen mit Kandidat innerhalb EINER Transaktion ausschließlich im Migration-Testprojekt ausführen und zurückrollen. Am 24.12. bestanden: Pilot-Gate, bestätigter Nutzer ohne Einladung, Namensaktivierung, Standard-Opt-out, Gast/anon/unbestätigt/abgelaufene Sitzung, Betreiberrolle, offizieller Versand ohne Kontakt, Wiederholungs-ID, Rücknahme und Fortbestand des Piloten. Rückrollkontrolle bestätigte, dass Gate und RPC nicht vorhanden blieben.
- [App-Test](../tests/community-general-release.test.js): bestanden mit ausgeschalteter und simulierter aktiver Freigabe; lokale Nutzung, Produktion, isolierter Test, Erstaktivierung und Badge-Abfrage. Keine Wiederholung des bestandenen Kontakt-/Wartefrist-Praxistests.
- Geschützter RPC `mva_preview_send_official`: Einzelversand ohne Kontakt an ein berechtigtes Konto, nur mit aktueller Sitzung und serverseitig verwaltetem Flag `mva_preview_message_operator`. Keine Rolle automatisch vergeben; keine Anbindung an Rundsendung oder Antwortverwaltung. Betreiber-Einzelversand muss bei Freigabe noch mit einem berechtigten Betreiberkonto eingerichtet werden.

### Live-Umschaltung und Rückweg

1. Vor dem Eingriff im gemeinsamen Projekt die vorhandenen Funktionsdefinitionen/Rechte mit Kandidat abgleichen, Rückschaltung und gemeinsame Backend-Freigabe durch Betreiber bestätigen. Nicht den alten Vollinstaller ausführen. SQL-Kandidat mit initial ausgeschaltetem Gate installieren; prüfen, dass Pilot unverändert funktioniert und keine direkten Tabellenrechte bestehen.
2. App-Schalter `const generalReady=true` ausschließlich in der normalen Preview setzen, Scriptversion erhöhen. Serverseitig als Datenbankbetreiber `update mva_preview_private.release_gate set general_access=true where singleton;` ausführen. Keine pauschale Änderung an Auth-Metadaten. Die gemeinsame Datenbank kann Preview/Produktion nicht am Browserpfad unterscheiden; die Haupt-App darf deshalb bis zur separaten Übernahme weiterhin keine Live-Oberfläche erhalten.
3. Ein einziger gezielter Live-Test: bestätigtes Bestandskonto ohne Einladung öffnet Postfach, bestätigt Konto-Nickname, erhält Profil mit zunächst deaktivierten Kontaktanfragen. Gast bleibt nur Demo; Sitzung einer abgemeldeten Person bleibt abgewiesen. Betreiberrolle gezielt prüfen und falls genehmigt einem eindeutig identifizierten Betreiberkonto serverseitig zuweisen. Keine weiteren Wartefrist- oder Kontakttests ohne Anlass.
4. Bei Problemen sofort `update mva_preview_private.release_gate set general_access=false where singleton;` ausführen, `generalReady=false` mit neuer Scriptversion veröffentlichen. Keine Postfächer, Kontakte, Nachrichten, Bilder oder Auth-Konten löschen. Entzug einer Betreiberrolle separat prüfen. Eine Freigabe der Registrierung ist nicht Bestandteil dieses Pakets.

**Status nach Betreiberfreigabe am 24.12.2026:** Migration `mva_preview_general_mailbox_release_gate` im gemeinsamen Projekt installiert und geschlossen geprüft. Danach Gate aktiviert und Preview-App-Schalter per Commit `6968ab4090492436d1860de55fe16da4c1f32999` gesetzt. Server-Read-back: 7 berechtigte Konten, davon 5 zuvor nicht eingeladen, 0 unzulässig; keine Sitzung und anon ohne Zugriff. Datenbestand unverändert: 2 Profile, 1 Kontakt, 4 Nachrichten. Die neue Gate-Tabelle hat RLS und keine direkten Clientrechte. Security Advisor: erwartete INFO-Meldung (absichtlich keine Policy) und WARN für die öffentliche SECURITY-DEFINER-Funktion zum offiziellen Versand (interne Kontrolle der aktuellen Sitzung und des serverseitigen Betreiberflags; anon hat kein EXECUTE, 0 Flag-Zuweisungen). Vorhandene Warnungen unverändert. Keine Betreiberzuweisung vorgenommen; explizite Identifikation erforderlich. Browser-Abnahme mit einem nicht eingeladenen bestätigten Konto steht aus. Die Produktions-App, Registrierung, Tagebuchdaten und vorhandenen Postfachdaten wurden nicht geändert. Rückweg weiterhin Schritt 4.

## Offizielle MVA-Einzelnachrichten – 24.12.2026
- Separates bestätigtes Betreiberkonto exklusiv serverseitig berechtigt; der vorhandene Versand-RPC prüft aktuelle Sitzung und Betreiberflag bei jeder Aktion. Die neue Empfängersuche verlangt exakten Kontonickname, lehnt Mehrdeutigkeit ab und gibt nur ID und Nickname eines berechtigten Zielkontos zurück (keine E-Mail, keine Kontoliste, keine privaten Inhalte).
- [SQL-Kandidat](../review/community-preview/official-lookup-candidate.sql): nicht exponiertes Schema mit geschützter SECURITY-DEFINER-Suche; öffentlicher RPC SECURITY INVOKER, ausschließlich authenticated mit EXECUTE; keine Tabellenfreigabe. Die bisherige private Community-Schema-Grenze bleibt unverändert.
- [Rollback-Prüfung](../review/community-preview/official-lookup-checks.sql) im isolierten MVA Migration Test zusammen mit dem allgemeinen Release-Kandidaten bestanden, Rollback bestätigt. Getestet: no-session/anon/unbestätigt/abgelaufen, normales Konto und user_metadata-Flag-Spoofing, eindeutige/mehrdeutige Suche, berechtigter Betreiber, unmittelbarer Rollenentzug, offizieller geschützter Absender, Zustellung nach Postfachaktivierung und identische Client-ID ohne Duplikat. Keine echten Nutzerdaten geändert.
- [Oberfläche](../official-mailbox.js) nur in normaler Preview, vor dem Postfach, ausschließlich nach positiver serverseitiger Rollenprüfung sichtbar. Empfängerprüfung, Absenderbereich, Betreff, Text und ausdrückliche Bestätigung; bei unklarer Antwort nur denselben Versuch mit gleicher ID wiederholen. Keine Rundsendung. [Modelltest](../tests/official-mailbox.test.cjs) bestanden.
- Betreiberfreigabe erteilt, Migration `mva_preview_official_operator_lookup` im gemeinsamen Supabase-Projekt installiert; Rechte-/Sitzungs-Read-back bestanden (öffentlicher INVOKER, anon gesperrt, bisheriges Community-Schema weiter geschützt, genau ein Betreiber). Bestehender Nachrichtenbestand unverändert: 6 insgesamt, 0 offiziell. Security Advisor unverändert; App-Schalter nur normale Preview aktiv. Browser-Abnahme steht aus. Bei Problemen App-Schalter schließen und EXECUTE für authenticated am öffentlichen RPC und privaten Lookup entziehen; vorhandene Nachrichten/Konten nicht löschen.
