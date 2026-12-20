# MVA Community – Forum-Identität und getrennte Testumgebung

Stand: 20.12.2026. **Nicht für die Produktionsdatenbank freigegeben.**

## Identität und Rechte

- Der Trigger in `supabase/community-drafts/forum-identity-guard-draft.sql` setzt bei neuen Themen und Antworten den aktuellen eindeutigen Community-Nickname, unabhängig vom übermittelten Anzeigenamen. Autor-ID, Anzeigename, ID und Erstellungszeit sind nachträglich unveränderlich; bei Antworten ebenso die Zuordnung zum Thema.
- Fehlendes Profil, ungültige Sitzung oder entzogene Moderationsrolle verhindern die jeweilige Schreiboperation; die bisherigen RLS-Regeln zur Sichtbarkeit/Freigabe bleiben bestehen.
- Gästen stehen nur explizite Lesespalten ohne Autor-UUID zur Verfügung. Angemeldete Benutzer können bei für sie sichtbaren Beiträgen weiterhin die Autor-ID abrufen, unter anderem zur Erkennung eigener Beiträge. Kontaktauflösung erfolgt über eine veröffentlichte Beitrags-ID statt per ungesicherter Namenssuche.
- Historische Anzeigenamen bleiben absichtlich unverändert; vor einer Produktionsmigration müssen alte Forum-Autoren überprüft und der Umgang mit nicht verifizierten Altbeiträgen festgelegt werden.

## Staging ausschließlich in MVA Migration Test

- `supabase/staging-only/community-staging-gate.sql` ist **niemals** für die gemeinsame Produktionsdatenbank bestimmt. Die restriktiven Regeln ergänzen bestehende RLS, ersetzen sie nicht.
- Die aktuelle serververwaltete Eigenschaft `app_metadata.mva_community_staging=true` plus aktive Auth-Sitzung ist Voraussetzung für Community, Forum und beide Tagebuchspeicher. Verändern von `user_metadata` hilft nicht. Gastzugriff auf das Forum bleibt im Testprojekt gesperrt.
- Der vorhandene Cloud-Runtime-Schutz `app_metadata.mva_preview_runtime=true` für die neue gruppierte Speicherung bleibt zusätzlich erforderlich. Das bestehende Kontaktformular-/Betreiberpostfach wird nicht umkonfiguriert.
- Im getrennten Projekt wurden die zuvor fehlende Forum-Grundlage, Forum-Autor-RPC, Identitätsschutz und Staging-Sperre als gemeinsame Migration `mva_staging_forum_identity_and_gate` installiert. Die öffentlich gehostete App hat unverändert `MVA_COMMUNITY_LIVE_ENABLED=false`. Kein produktiver Datenbankzugriff.

## Prüfungen

- PR #211: [59/59 Browser-/Auth-/REST-Integration](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50668093899), [Regressionen](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50668093943).
- PR #212: [59/59 Integration und 13/13 Staging-Prüfungen](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50668635621), [Regressionen](https://github.com/AdventureVapor/vaping-adventure-preview/actions/runs/50668635661).

### Gehostetes Supabase-Testprojekt: 11/11 zusätzliche Prüfgruppen

Zwei temporäre, bestätigte synthetische Testkonten über tatsächliche Auth-/REST-Aufrufe; eines eingeladen, eines nicht.

1. Eingeladenes Konto kann Community-Profil einrichten.
2. Nicht eingeladenes Konto wird trotz erfolgreicher Anmeldung abgewiesen.
3. Benutzeränderbare Metadaten können die Einladung nicht erteilen.
4. Eingeladenes Konto kann verschlüsselten künstlichen Altspielstand speichern.
5. Nicht eingeladenes Konto kann Altspielstand nicht speichern.
6. Gruppierter Schreib-RPC erlaubt nur das eingeladene Konto (HTTP 200 versus 403). Beim ersten Versuch blockierte die bereits vorhandene Cloud-Runtime-Sperre beide Konten; für die Wiederholung wurde ausschließlich bei den beiden künstlichen Konten zusätzlich das separate Runtime-Flag gesetzt, sodass der Staging-Schutz unabhängig geprüft werden konnte.
7. Eingereichter falscher Forum-Nickname wird durch den bestätigten Nickname ersetzt; Status bleibt ausstehend.
8. Freigegebenes künstliches Thema ist nur für eingeladene Benutzer, nicht für Nicht-Eingeladene oder Gäste sichtbar.
9. Nicht-Eingeladene können auch die Kontaktauflösung des Forumbeitrags nicht benutzen.
10. Entzug der Einladung wirkt bereits vor Ablauf des JWT.
11. Nach Entzug sind beide Tagebuchspeicher und das freigegebene Forumsthema nicht mehr lesbar.

Beide gezielt lokalen Auth-Abmeldungen: HTTP 204. Ausschließlich die zwei künstlichen Konten gelöscht (FK-Kaskaden); nach Abschluss überprüft: **1 bereits vorhandenes Auth-Konto, 3 bestehende Sitzungen, 2 Kontaktquota-Zeilen, 1 Betreiber-Kontaktnachricht**, 0 Tagebuchzeilen, 0 Forumthemen/-antworten, 0 Zeilen in allen sechs Community-Tabellen. Temporäre lokale Anmeldedaten entfernt.

## Rückfallplan und offene Abnahme

- Bei Problemen die entsprechende Staging-Einladung serverseitig entziehen, ggf. Sitzung beenden; öffentliche Live-Aktivierung bleibt aus. Nicht unkontrolliert RLS/Trigger entfernen oder die Staging-Migration in Produktion wiederholen.
- Separate geschützte Testoberfläche und kontrollierte Testkonten/Registrierung erst noch bereitstellen. Dabei auch private Storage-Medien, Freigabe der API-Schemata und Gastzugriffe auf die gesamte Testanwendung prüfen, nicht nur die hier geprüften Tabellen.
- Reales iPhone/Safari und Moderation/Privatsphäre mit unabhängigen Testkonten abnehmen. Vor produktiver Nutzung Altforum-Identitäten prüfen, Aufbewahrung/Löschung, Bestandsdaten und Wiederherstellung abstimmen.
- Bestehende Advisor-Hinweise (ausführbare SECURITY-DEFINER-Funktion `rls_auto_enable`, deaktivierter Schutz vor geleakten Passwörtern) separat bewerten; diese wurden nicht stillschweigend verändert. Keine Produktionsübernahme ohne ausdrückliche Freigabe.
- MVA Chat bleibt ein eigenes späteres Vorhaben für 1.6/1.7.
