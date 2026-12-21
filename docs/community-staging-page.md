# MVA Community – separate Postfach-Testoberfläche
Stand: 21.12.2026 · **Nur MVA Migration Test, keine Produktionsfreigabe.**

## Konzept und Umsetzung

- Separater Einstieg `community-staging/` im Preview-Repository, ohne Navigation zur öffentlichen App. Die statische Anmeldeseite ist technisch öffentlich erreichbar; die tatsächlichen Postfachdaten sind ausschließlich für individuell eingeladene Testkonten serverseitig verfügbar. Keine Geheimhaltung durch URL.
- Fest verdrahtete Testprojekt-URL `https://gnnikcsnqhbuvfjowlmo.supabase.co` und ausschließlich öffentlicher publishable API-Key. Strikte CSP beschränkt Netzverbindungen auf dieses Projekt; keine Produktions-Cloud-Konfiguration, keine App-, Tagebuch-, Backup- oder Medienadapter und keine Fremdskripte eingebunden. Keine Browser-Persistenz der Sitzung oder Nachrichten; gleiches GitHub-Pages-Origin wie die bestehende Preview, also keine eigene Origin-Sicherheitsgrenze. Testzugangsdaten niemals auf Produktion verwenden.
- Nach Passwort-Login ist immer ein erfolgreicher serverseitiger `mva_community('profile', {})`-Aufruf nötig; dieser prüft aktuell gespeicherte Einladung und aktive Sitzung. Gäste, nicht eingeladene und entzogene Konten bleiben ausgeschlossen. Keine öffentliche Registrierungsfunktion auf der Seite. Während der Nutzung erneute Prüfung bei Fokuswechsel und alle 30 Sekunden, bei Auth-Fehler sofort sperren. Nur explizit erlaubte persönliche Community-RPCs, kein Betreiber-Versand.
- Wiederverwendung des bestehenden Postfachs in DE/EN/FR auf Smartphone, Tablet und Desktop. Kein Tagebuch, keine Forum-Navigation und keine Dateianhänge im separaten Testbereich; die Forum-Autor-RPC bleibt in der vorhandenen App getestet.
- Abmeldung blendet sämtliche Nachrichten vor dem Serveraufruf aus. Nur bestätigter lokaler Auth-Logout, sonst Wiederholungsoption und klar gekennzeichnete lokale Abmeldung. Bei Reload oder Verlassen werden Sitzung/Daten im Browser verworfen; dies bestätigt **nicht** das Ende der serverseitigen Sitzung. Bitte vor Verlassen aktiv abmelden.
- Read-only-Verifikation im Testprojekt: Staging-Guard vorhanden; zum Prüfzeitpunkt 0 eingeladene Konten, 0 Storage-Buckets und 0 Storage-Objekt-Policies. Testseite ruft keine Storage-Endpunkte auf. Für eine spätere volle Test-App müssen Storage-Zugriffsregeln, API-Schema-Exposition und Registrierung separat geprüft werden.

## Testablauf

1. Zwei neue synthetische, bestätigte Auth-Testkonten im Dashboard von **MVA Migration Test** anlegen. Keine bestehenden Konten oder Produktivdaten ändern. Betreiber erteilt für exakt diese beiden IDs serverseitig `app_metadata.mva_community_staging=true`. Nicht mit `user_metadata` verwechseln.
2. Postfachseite in getrennten Browserprofilen aufrufen und mit den jeweiligen Testkonten anmelden. Unter Privatsphäre eindeutige Testnicknames vergeben und Anfragen aktivieren.
3. Konto A sucht B, sendet Anfrage. B öffnet empfangene Anfragen, bestätigt; A aktualisiert und schreibt eine rein synthetische Nachricht mit Betreff. B öffnet und beantwortet sie. Eingang, Ausgang, ungelesen und Lesestatus prüfen.
4. Nicht eingeladenes Konto separat ablehnen lassen; falsches Passwort, Logout/Kontowechsel, blockierte Kontakte, deaktivierte Anfragen und Wiederanmeldung prüfen. Auf iPhone/Safari überprüfen.
5. Nur nach dokumentierter Zustimmung Testkonten/Testdaten bereinigen oder Einladungen entziehen. Kein allgemeiner Community-Live-Schalter und keine Produktionsmigration.

## Prüfstatus

JavaScript-Syntax lokal geprüft; lokaler Chromium-Binary fehlt. [Browser-Isolationstest 50702139861](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50702139861) mit simulierten Auth/RPC erfolgreich (isolierter Endpunkt, Gäste, nicht eingeladene Konten, Kontowechsel, 390-px-Ansicht, Französisch, Einladungsentzug, unbestätigter Logout und Wiederholung, unveränderte Browserspeicher). [Bestehende App-Regressionen 50702139805](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50702139805) ebenfalls erfolgreich. PR #213 gemergt (73f8faf); [Pages-Deployment 50702306977](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50702306977) erfolgreich, [Live-Anmeldeseite](https://adventurevapor.github.io/vaping-adventure-preview/community-staging/) im Browser sichtbar geprüft. **Testkonten:** Zwei neue synthetische Auth-Konten wurden vom Betreiber angelegt, E-Mail-Bestätigung und serverseitig verwaltete Einladung sind geprüft. Nach Freischaltung exakt zwei erwartete Einladungen, null unerwartete Einladungen. Keine bestehenden Konten verändert. **Echter Login, Kontaktbestätigung und erster Versand bestätigt; weitere Praxisprüfungen und Safari-Abnahme stehen noch aus.** Bisherige Datenbanktests siehe [Forum/Identität/Staging](community-forum-identity-staging.md).

### Praktischer Test – 21.12.2026

Betreiber bestätigt Kontaktanfrage und Nachrichtenversand. Read-only-Abgleich ausschließlich der beiden synthetischen Testkonten: 2 Community-Profile, 1 bestätigte Kontaktbeziehung, 1 Nachricht von B an A, 0 Nachrichten von A an B; zu diesem Zeitpunkt noch ungelesen. Keine Betreffzeile oder Nachrichtentexte gelesen, keine Testdaten verändert. Echte Anmeldung, Kontaktbestätigung und erste Zustellung in der Datenbank damit bestätigt. Zum damaligen Zeitpunkt waren Öffnen/Antwort, Lesestatus, erneute Anmeldung, Privatsphäre/Moderation und iPhone-/Safari-Abnahme noch offen.

- Folgetest: Betreiber bestätigt erfolgreichen Empfang und Antwort. Read-only-Abgleich: je 1 Nachricht A→B und B→A; beide mit gesetztem Lesedatum. Kein Betreff oder Inhalt gelesen. Abmeldung, Erneutanmeldung, Privatsphären-/Blockierprüfung und Safari-Abnahme bleiben offen.

- Wiederanmeldetest: Betreiber bestätigt erfolgreiche Abmeldung/Wiederanmeldung beider Testkonten mit erhaltenen Kontakten sowie Ein- und Ausgangsnachrichten. Read-only-Abgleich: 2 Profile, 1 bestätigter Kontakt, je 1 Nachricht A→B/B→A, beide gelesen, beide Konten mit aktiver Sitzung. Keine Inhalte abgefragt. Live-Prüfung der Blockierung, Privatsphäre/Moderation und iPhone-/Safari-Abnahme bleiben offen.

- Blockierprüfung: Betreiber bestätigt, dass nach A→B-Blockierung neuer Versand verhindert und beide bisherigen Nachrichten sichtbar bleiben. Read-only-Abgleich: 1 entsprechende Blockierung, 0 bestätigte Beziehungen, weiterhin je 1 Nachricht pro Richtung ohne Löschmarkierung auf Sender-/Empfängerseite. Keine Inhalte gelesen oder Daten verändert. Aufheben der Blockierung und weitere Privatsphäre-/Moderationsprüfung noch offen.

- Test Blockierung aufheben: Betreiber erhält bei erneuter Anfrage die Meldung zur Wartefrist. SQL-Leseabgleich zeigt keine A→B-Blockierung, Beziehung bleibt removed, keine automatische Kontaktbestätigung und beide Nachrichten bestehen fort. Quellcode prüft 24 Stunden ab letzter Beziehungsänderung; die Sperre ist vorgesehen. Keine Daten verändert; Verhalten nach Ablauf der Frist noch nicht manuell geprüft.

- Offizielle Testmitteilung: Betreiber deaktiviert Kontaktanfragen für Test-A, serverseitig bestätigt. Eine eindeutig gekennzeichnete synthetische Systemnachricht mit Antwortfreigabe über offiziellen serverseitigen Versand im Testprojekt gezielt an Test-A geliefert. Read-back: 1 korrekte Zustellung, 0 unerwartete Empfänger. Sichtprüfung im Browser und optionale Antwort noch offen. Kein Produktionszugriff, keine Rundsendung.

- Offizielle Testmitteilung im Folgecheck: 1 offizielle Mitteilung, 1 gelesen markierte Mitteilung, 1 korrekt zugeordnete offizielle Antwort von Test-A; Kontaktanfragen weiterhin deaktiviert. Betreiber bestätigt den Test; sichtbare Kennzeichnung als offiziell nicht gesondert ausdrücklich bestätigt. Keine Inhalte gelesen oder Produktion verändert. Betreiber-Verwaltungsoberfläche und Safari-Abnahme stehen noch aus.

**Manuelle Testumgebung:** PC, Google Chrome (vom Betreiber bestätigt). Reale iPhone-/Safari-Prüfung nicht erfolgt. Keine weiteren Datenbankänderungen.

**Mobile Testumgebung:** Betreiber meldet die unmittelbar anschließende iPhone-/Safari-Prüfung positiv (Anmeldung, Posteingang/-ausgang, Darstellung/Bedienung, Nachricht öffnen, Abmeldung). Kein eigener Gerätezugriff; vollständiger mobiler Kontakt-/Versand-/Moderationstest nicht separat bestätigt. Öffentliche Community weiterhin deaktiviert.
