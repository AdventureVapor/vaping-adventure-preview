# MVA Community – Frontend 0.1

**Stand 20.12.2026: interaktive, klar gekennzeichnete Demo der geplanten Nachrichtenoberfläche.** Reale private Nachrichten sind noch nicht freigeschaltet; Hauptversion, Produktivdatenbank und Diary-Speicherlogik bleiben unverändert.

## Bedienung

- MVA Preview → Nachrichten (Desktop-Seitenleiste bzw. mobil Mehr → Nachrichten) → Demo ausprobieren.
- [URL der Preview](https://adventurevapor.github.io/vaping-adventure-preview/?page=community).
- Reiter Posteingang, Postausgang, Meine Kontakte, Empfangene Anfragen, Gesendete Anfragen, Blockierte Benutzer, Benutzer suchen und Privatsphäre.
- Fiktive private und offizielle Nachrichten öffnen, als gelesen/ungelesen markieren, antworten, löschen und melden. Offizielle Mitteilungen ohne Antwortfreigabe können nicht beantwortet werden.
- Eingehende Kontaktanfrage annehmen/ablehnen; ausgehende Anfrage zurückziehen oder ausschließlich im Demo-Modus die Bestätigung der anderen Seite simulieren. Kontakte entfernen, blockieren und Blockierung aufheben. Unter Benutzer suchen den fiktiven Forum-Nickname anklicken. Ein Benutzer mit deaktivierten Kontaktanfragen kann nicht angefragt werden.
- Einstellungen → Privatsphäre – Nachrichten öffnet den entsprechenden Demo-Reiter. Die Registrierungsmaske zeigt die geplante Ja/Nein-Auswahl, aber sie ist bis zur Live-Freigabe deaktiviert und wird nicht übermittelt.
- Alle Demo-Eingaben leben nur im Arbeitsspeicher der Demo. Beim Beenden oder Wechsel der App-Seite werden sie verworfen. Keine Auth-Anmeldung erforderlich, keine realen Kontakte, keine Nachrichtenübermittlung.

## Architektur

- `community.js`: rendernde Oberfläche, dreisprachige Texte, ausschließlich flüchtiger Demo-Adapter; keine Cloud-, LocalStorage- oder IndexedDB-Zugriffe.
- `community-app.js`: kontrollierte Einbindung in bestehende Navigation, Einstellungen, Registrierungsansicht und für später vorbereitete Forum-Nickname-Aktion. Fest im Quellcode auf false gesetzter `MVA_COMMUNITY_LIVE_ENABLED` verhindert echte Community-RPCs, unabhängig von URL-Parametern oder Demo. Kein automatischer Profil-Schreibzugriff. Erst nach Freigabe soll der vorhandene SQL-RPC mit aktiver, gebundener User-Session genutzt werden.
- `community.css`: scoped Styles mit aktuellen MVA-Farbvariablen; breite Tabellen und gestapelte Tabellenzeilen auf Mobilgeräten.
- Live-Versand vorbereitet: eindeutiger client_id pro Nachrichtenentwurf, gleicher Schlüssel beim unveränderten Wiederholungsversuch; geänderte Nachricht nach unbestätigtem Versand erfordert erneute Bestätigung. Textinhalte werden HTML-escaped. Aufräumen beim Seitenwechsel und Kontowechsel; verspätete Ergebnisse werden verworfen. Keine offiziellen Verwaltungs-RPCs im Benutzer-Frontend.
- Forum-Integration bleibt bis zur Live-Freigabe deaktiviert. Wenn aktiviert, wird der angeklickte Autor über die DB-Konto-ID und den Nickname-Treffer geprüft (kein Raten oder Zuordnen über E-Mail). Bei abweichendem/stale Forum-Namen wird kein falscher Kontakt angezeigt. Die serverseitige, eindeutige ID-Auflösung unabhängig vom alten Anzeigenamen muss vor Freigabe ergänzt/abgenommen werden.
- Die E-Mail-Option wird angezeigt, aber ist deaktiviert, weil noch kein Zustelldienst eingerichtet ist. Echte Registrierung speichert derzeit keine neue Community-Präferenz.
- Die aktuelle RPC-Kontaktliste enthält gemischte Kontaktzustände; die UI filtert seitenweise und scannt bei Nachrichtenkomposition höchstens 500 Beziehungen. Statusbasierte serverseitige Pagination für größere Kontaktlisten vor Release ergänzen.
- Rechtliche Hinweise, Datenaufbewahrung, Moderations-/Betreiberoberfläche, echte Auth-/HTTP-Sicherheits- und Parallelitätstests bleiben offen. Es handelt sich nicht um Ende-zu-Ende-verschlüsselte Nachrichten.

## Prüfung

- JavaScript-Syntax für alle geänderten Module und `app.js` lokal geprüft.
- 39/39 isolierte Demo-Modelltests bestanden (`tests/community-model.test.js`).
- Lokaler Chromium-Launcher war vorhanden, jedoch fehlte der eigentliche Browser-Binary. Daher ergänzter Browser-Regressionslauf im bestehenden GitHub Actions Workflow: Desktop/Mobil, deutsch/englisch/französisch, offizielle Nachrichten, Kontaktstatus, Privatsphäre, HTML-Escaping und keine Cloud-/Backup-Speicherung der Demo. Der erste CI-Lauf meldete einen veralteten Education-Testwert (0.2 inzwischen veröffentlicht); die Education-Implementierung war bytegleich. Nur der Testwert wurde auf eine unveröffentlichte Version 99.99 geändert; der Modelltest lokal bestätigt. Der zweite CI-Lauf erreichte alle Desktop-Nachrichtenprüfungen bis zur Registrierungsmaske, deren Schließen durch den Sticky-Header blockiert wurde. Registrierungs-Overlay gezielt in Community-CSS korrigiert. Dritter [CI-Lauf](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50646813922) vollständig erfolgreich: 39/39 Modellprüfungen und 34/34 Browserchecks, inklusive Desktop/Mobil und DE/EN/FR. Bestehende Speicher-, Einstellungen- und Education-Prüfungen ebenfalls erfolgreich. PR #207 nach bestandener CI gemergt (a7d1f6f).
- Datenbankgrundlage 89/89 SQL-Prüfungen im getrennten Testprojekt (siehe [Datenbankstand](community-datenbank-stand.md)); das ist keine Prüfung des realen HTTP-Frontends.

**Nächster Schritt:** Demo durch Projektverantwortlichen ansehen; echte Auth-/REST-Anbindung mit dedizierten Konten im Testprojekt erproben, ohne das gemeinsam genutzte Produktivprojekt zu verändern. Erst nach erfolgreicher Sicherheitsabnahme den Live-Schalter kontrolliert aktivieren.
