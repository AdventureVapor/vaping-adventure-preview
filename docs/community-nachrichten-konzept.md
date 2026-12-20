# MVA Community – Kontakte und Nachrichten

**Konzept 0.3 · freigegeben am 20.12.2026**  
Projektziel: persönliches Postfach vor dem Release in der Preview; eigenständiger MVA-Chat als späterer Ausbau (1.6 oder 1.7). Dies ist die freigegebene Spezifikation, noch keine bereitgestellte Nachrichtenfunktion.

## 1. Benutzer und Privatsphäre

- Registrierte, angemeldete Benutzer erhalten ein persönliches Postfach. Gäste haben keinen Zugriff. Das aktuelle Tagebuchspeichermodell bleibt unverändert.
- Registrierung und Einstellungen → Privatsphäre: „Andere Benutzer dürfen mir Kontaktanfragen senden: Ja / Nein“. Standard bei fehlender Wahl: Nein. Bestehende Konten können diese Einstellung ausdrücklich wählen.
- Wer Nein gewählt hat, kann weiterhin selbst Anfragen an Benutzer senden, die Anfragen erlauben. Die Einstellung sperrt nicht bereits bestätigte Kontakte.
- Nickname-Suche für angemeldete Benutzer und klickbare Nicknames im Forum. Nur der Nickname und erforderliche Kontaktaktionen werden angezeigt, keine E-Mail-Adressen oder privaten Registrierungsfelder. Nickname-Identität muss eindeutig bzw. unverwechselbar an die authentifizierte Konto-ID gebunden sein; vorhandene Nicknames nicht automatisch aus E-Mail-Adressen ableiten.
- Offizielle MVA-Systemnachrichten können alle registrierten Benutzer unabhängig von diesen Einstellungen empfangen. Das ist keine Einwilligung in Werbe- oder Newsletter-Nachrichten.

## 2. Kontakte

| Zustand | Aktion / Berechtigung |
| --- | --- |
| Kein Kontakt | Kontaktanfrage senden, wenn Empfänger erlaubt und niemand den anderen blockiert |
| Anfrage gesendet | „Wartet auf Bestätigung“; zurückziehen möglich, keine Nachrichten |
| Anfrage empfangen | Annehmen oder ablehnen, keine Nachrichten bis zur Annahme |
| Bestätigt | Beide sehen den jeweils anderen in „Meine Kontakte“; beide können Nachrichten schreiben |
| Abgelehnt / zurückgezogen | Keine Nachrichten; Schutz vor wiederholten unerwünschten Anfragen |
| Entfernt | Keine neuen Nachrichten; bisherige Nachrichten bleiben im jeweiligen Postfach erhalten |
| Blockiert | Keine Anfragen oder Nachrichten in beide Richtungen; erneuter Kontakt erfordert eine neue bestätigte Anfrage nach Aufhebung |

Die Annahme muss durch den Empfänger erfolgen; eine neue Anfrage in Gegenrichtung darf keine heimliche Annahme auslösen. Kontaktentfernung und Blockierung wirken serverseitig unverzüglich, unabhängig von möglicherweise veralteter Browseranzeige. Nutzer können Personen melden.

## 3. Persönliches Postfach

- Posteingang, Postausgang, Meine Kontakte, empfangene Kontaktanfragen, gesendete Kontaktanfragen, blockierte Benutzer.
- Klassisches Postfach mit Betreff, Absender/Empfänger, Datum/Uhrzeit, gelesen/ungelesen und anklickbarer Nachricht; Antwort, gelesen/ungelesen markieren, eigene Kopie löschen, melden und blockieren.
- Nachrichten werden erst nach ausdrücklicher Bestätigung des Kontakts gesendet. Löschen im eigenen Postfach entfernt nicht automatisch die Kopie der anderen Person. Ein begrenzter Nur-Text-Versand; keine Anhänge oder Bilder in der ersten Version.
- Anzeige für ungelesene Nachrichten und offene empfangene Anfragen in der Navigation.
- Lesebestätigung für andere Nutzer optional über Privatsphäre, bei fehlender Wahl aus. E-Mail-Benachrichtigung optional, standardmäßig aus; kein Nachrichteninhalt per E-Mail als Voreinstellung.
- DE/EN/FR und mobile/desktop-taugliche Darstellung; keine Speicherung von Nachrichtentexten, Zugangsdaten oder Suchresultaten in lokalen Tagebuch-Backups. Nach Logout und Kontowechsel alle Postfachansichten/Zwischendaten zurücksetzen.

## 4. Offizielle MVA-Nachrichten

- Offizieller Absender „MVA – System“ bzw. fachliche MVA-Absender wie MVA Education, klar und fälschungssicher gekennzeichnet.
- Keine Kontaktanfrage; keine Blockierung des Systemabsenders. Zustellung z. B. für Begrüßung, notwendige Konto-/Sicherheitshinweise, Wartung, Updates, Prüfungs- und Zertifikatshinweise, XP/Coin/Level-Mitteilungen.
- Betreiber können Einzelpersonen, ausgewählte Gruppen oder alle registrierten Benutzer adressieren. Nur autorisierte Server-/Betreiberfunktionen dürfen solche Nachrichten erstellen. Gruppen-/Rundsendungen benötigen Empfängervorschau und gesonderte Bestätigung; Tests ausschließlich mit synthetischen Testempfängern.
- Systemmitteilungen sind grundsätzlich reine Mitteilungen. Bei individuell versendeten Betreibernachrichten kann eine Antwortmöglichkeit ausdrücklich freigegeben werden. Antworten gehen nur in den geschützten Verwaltungsweg der vorgesehenen Mitteilung, nicht an einen gefälschten privaten Systemkontakt.
- Das bestehende Betreiber-Kontaktformular und Kontaktpostfach bleiben unverändert und getrennt.

## 5. Technische Umsetzung und Sicherheitsanforderungen

Die Preview und die Hauptversion referenzieren dasselbe Supabase-Projekt. Die Vorprüfung hat vorhandene RLS-geschützte Tagebuch-, Forum-, Gästebuch- und Betreiber-Kontakt-Tabellen gefunden. Noch keine neuen Tabellen und keine Datenbankänderungen durchgeführt.

Geplante logische Datenhaltung:
- Privatsphäre und minimaler Community-Nickname pro Auth-Konto.
- Kontaktbeziehung mit eindeutiger ungeordneter Kontopaar-ID, Anfragesteller, Empfänger, Status und Änderungszeit; Transaktionen verhindern doppelte Anfragen und races zwischen Senden, Bestätigen, Sperren und Entfernen.
- Blockierungen pro blockierendem Konto, Nachrichten mit unveränderlichem Absender/Empfänger und getrenntem Status für Eingang/Ausgang; MVA-Nachrichten als serverseitig erzeugte, eindeutig gekennzeichnete Datensätze.
- Meldungen mit minimaler notwendiger Beweissicherung und separatem Zugriff für autorisierte Moderation. Keine allgemeine Betreiber-Lesefunktion für private Nachrichten.
- Private Tabellen bzw. streng begrenzte RLS und Datenbankfunktionen, die Konten ausschließlich aus dem validierten Auth-Kontext ableiten. Kein vertrauensbasierter Client-Check, keine Service-Role-Schlüssel im Browser, kein Autorisierungsrecht aus frei editierbaren user_metadata.
- Ein separater, serverseitig kontrollierter Versandweg für offizielle Nachrichten. Ratenlimits für Anfragen, Suche, Nachrichtensenden und Meldungen; paginierte Tabellen und indizierte Fremdschlüssel.
- Texte als Text rendern, gegen HTML-/Skript-Einschleusung absichern; Auth-/Kontowechsel, Offline- und Wiederholungsfehler berücksichtigen. Keine Zusage einer Ende-zu-Ende-Verschlüsselung für Nachrichten; Datenschutz-, Zugriffs- und Löschkonzept vor echter Nutzung abschließen.

Implementierungsreihenfolge:
1. Isoliert entwickeltes, nicht automatisch ausgeführtes SQL-Schema und Sicherheitstests.
2. Registrierung/Privatsphäre und eindeutige Nickname-Auflösung; keine Veröffentlichung privater Profilmerkmale.
3. Kontaktanfragen und Kontaktaktionen inkl. Forum-Integration.
4. Postfach, Benachrichtigungen, Blockierung/Meldung und offiziell gekennzeichnete MVA-Zustellung.
5. Separates, autorisiertes Betreiber-Werkzeug und optionales Antwortrecht. E-Mail-Benachrichtigungsdienst erst bei nachgewiesener Opt-in-/Opt-out-Funktion.
6. Kontenübergreifende Sicherheitstests und mobile/desktop Abnahme, Ergänzung der tatsächlichen Datenverarbeitung in rechtlichen Informationen, erst dann Freigabe. Produktionsprojekt nicht ohne ausdrückliche kontrollierte Freigabe umstellen.

Abnahmekriterien mindestens: A kann ohne Zustimmung keine Nachricht an B senden; Anfrage bei gesperrtem Empfang scheitert, B mit gesperrtem Empfang kann dennoch A anfragen; nur Empfänger kann annehmen; beide sehen bestätigten Kontakt; C kann fremde Nachrichten auch per direkter API weder lesen noch ändern; Sender kann Nachricht nicht nachträglich fälschen; Blockierung/Entfernung verhindert neuen Versand; Löschen wirkt nur auf eigene Ansicht; normale Konten können keine MVA-Nachricht fälschen; MVA-Mitteilung wird bei Nein/Blockierung zuverlässig angezeigt; kein unberechtigter Betreiberzugriff, keine Konto-Daten im lokalen Gastmodus. Abhängigkeit von Tags, UI und serverseitigen Prüfungsergebnissen dokumentieren.

## 6. Späterer Community-Ausbau – MVA Chat (1.6 oder 1.7)

Eigenständiger in die App integrierter Chat für registrierte MVA-Benutzer. Anders als das Postfach ist er für zeitnahe Unterhaltung gedacht; das Postfach bleibt bestehen. Ob neben privaten Chats auch öffentliche oder geschlossene Community-Räume, Gruppen, Online-Anzeige, Moderatorenrollen, Chatverlauf und Echtzeitstatus notwendig sind, wird in einem eigenen Konzept mit dem Projektverantwortlichen festgelegt. Die bestehende Privatsphäre-, blockierte Nutzer- und Kontaktlogik soll soweit sinnvoll wiederverwendet werden. Noch kein Chat-Code, keine Chat-Tabellen und keine verbindliche Versionsnummer beschlossen.
