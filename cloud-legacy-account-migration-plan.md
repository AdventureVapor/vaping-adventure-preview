# Migrationsplan für ältere Cloud-Spielstände

**Öffentliche Zusammenfassung (25.12.2026).** Entwurf vom 29.11.2026; keine Freigabe zur tatsächlichen Migration.

## Bestätigte Ergebnisse

- Die Architektur für eine getrennte, verschlüsselte Datenablage und eine kontrollierte Altbestandsübernahme wurde vorbereitet.
- Vorhandene verschlüsselte Daten dürfen nicht stillschweigend ersetzt oder zusammengeführt werden. Die Übernahme muss wiederherstellbar und nachvollziehbar sein.

## Freigabekriterien

- [ ] Eigene verifizierte Sicherung und eindeutige Auswahl des Datenstands je Konto.
- [ ] Isolierte Prüfung von Medien, atomarer Übernahme, Revisionen, Berechtigungen und Fehler-/Rückweg.
- [ ] Ausdrückliche Betreiber- und Kontoinhaberfreigabe vor jeder realen Änderung.

Diese Seite fasst den öffentlich geeigneten Stand zusammen. Personenbezogene Prüfprotokolle, konkrete Betriebsanweisungen und interne Sicherheitsdiagnosen gehören in die geschützte Betreiber-Dokumentation. Die aktuelle [Roadmap](roadmap.md) bleibt maßgeblich; keine automatische Produktionsfreigabe.
