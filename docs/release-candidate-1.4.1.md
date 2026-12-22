# Alpha 1.4.1 – Vorläufige Release-Dateiliste / Prüfbasis (22.12.2026)

**Status: NICHT FREIGEGEBEN.** Keine Veröffentlichung, keine Datenbankmigration und keine Änderung der Registrierung. Ziel 24.12.2026, Sicherheit vor Termin.

## Reproduzierbare Basis
- Preview: `91b12301770c72b6506e8e5314f2c91a8e81bb90` (letzter dokumentierter Stand, keine anschließenden UI-Codeänderungen in dieser Prüfung).
- Produktion: `c92561ed224825c3fafc1090b9f305f6672b8456` (unverändert, inklusive live geprüfter öffentlicher SEO).
- Repo-übergreifender GitHub-Compare lieferte 404. Daher kein vollständiger Tree-Diff verfügbar. Diese Liste wurde aus den zwei an die jeweiligen Commits gebundenen `index.html` ermittelt; **kein vollständiges Transfer-Manifest**. Indirekte Assets, andere HTML-Seiten, Workflows und Backend-Migrationen müssen noch einzeln abgeglichen werden.
- 30 direkt eingebundene Preview-Dateien (24 JS, 6 CSS); alle 30 anhand der GitHub-Blob-SHA gelesen; 24/24 JS über JavaScript-Parser (`new Function`) ohne Syntaxfehler, nicht ausgeführt. Kein vollständiger Browser-, Cloud- oder Auth-Test. 24 der 30 Dateien sind in der produktiven index.html nicht direkt eingebunden; das beweist nicht, dass sie im Produktions-Repo fehlen.

## Direkt eingebundene Dateien
Die SHA-Werte identifizieren die geprüfte Fassung. Der Gedankenstrich bedeutet nicht direkt in der Produktions-Shell referenziert, nicht „Datei existiert nicht“.

| Datei | Preview-Blob | Produktions-Blob | Behandlung (Vorschlag) |
|---|---|---|---|
| `style.css` | `a775c167868d7d1f8a9cda18e34d418d33f30baf` | `461191a8168d53e89ddf93ca82de21f5aea6ed55` | Gezielt zusammenführen |
| `community.css` | `735b5f6d1df0e7f5db62ea43c19c9fc89679e037` | — | Nur abgeschaltete Abhängigkeit nach Prüfung |
| `controlled-vaping-step9.css` | `a128cc8a53e9d85f0c35e0e3aea650dace9c6dcd` | — | Kandidat nach Funktions-/Assettest |
| `controlled-vaping-step12.css` | `56916e98c46bf9a3e22684fc316abf95fcf2f744` | — | Kandidat nach Funktions-/Assettest |
| `private-reports.css` | `76f235273ddc9ba8cc574b69e258c1a2984ba377` | — | Nur private Funktion nach Abnahme |
| `app-overview-counter.css` | `29b6e2fa115ae77e5077edd1225872c70fe944eb` | — | Ausschluss bis Produktionsintegration |
| `cloud-config.js` | `af2de41bc9d20a206d3fe5eb1eb3c3b639a9ae78` | `af2de41bc9d20a206d3fe5eb1eb3c3b639a9ae78` | Produktion beibehalten |
| `locales.js` | `621f92d2d9ca8b8433269ed6f38947442514424f` | — | Kandidat nach Funktions-/Assettest |
| `i18n.js` | `a398a219c88886df5db96e53650b23b212bdaf4f` | `64252495daff309d6ba1a4793da7c85dc492ffda` | Gezielt zusammenführen |
| `liquid-learning.js` | `39f07be8bdff3ae39a2236917e0da0e57e3b39c2` | — | Kandidat nach Funktions-/Assettest |
| `academy-courses.js` | `d786ddc4fcd6137b611e1b4cad79794672e94022` | — | Kandidat nach Funktions-/Assettest |
| `education-foundations.js` | `25d55bd95f9560b74a268d09142f0266e1044001` | — | Kandidat nach Funktions-/Assettest |
| `cannabis-law-course.js` | `7bfc6e49e140454243e49d0dfce7deca03db7310` | — | Kandidat nach Funktions-/Assettest |
| `cloud-media.js` | `ed7674226dd7d4635b67d0420a4383f327bd6078` | — | Cloud-/Release-Blocker; gezielt portieren |
| `cloud-media-migration.js` | `e7a47d34fe5cad40cf5504259e8237f7068df45c` | — | Cloud-/Release-Blocker; gezielt portieren |
| `cloud-data.js` | `fe4142e7f688006fadb999ec5127ae036ddf2500` | — | Cloud-/Release-Blocker; gezielt portieren |
| `cloud-migration.js` | `1fff16cb86b6c8bd894e34893d1b0da1bb4a164f` | — | Cloud-/Release-Blocker; gezielt portieren |
| `cloud-migration-codec.js` | `236d83af344900d71be8af1c3f76f1c52ccc2d15` | — | Cloud-/Release-Blocker; gezielt portieren |
| `controlled-vaping-utils.js` | `0f95d331d657b3c4bb7693490f962e5dde13e2bf` | — | Kandidat nach Funktions-/Assettest |
| `cloud-media-resolver.js` | `a13fda14576dcf17d2d1ead91fc9f41f3e617774` | — | Cloud-/Release-Blocker; gezielt portieren |
| `cloud-recovery-store.js` | `c433325b2a548a2e03cadf71987d0dc845829339` | — | Cloud-/Release-Blocker; gezielt portieren |
| `community.js` | `28f4ed9e594010731ef026fcebecc717a8592149` | — | Nur abgeschaltete Abhängigkeit nach Prüfung |
| `community-app.js` | `bd5870b539f26d366fc4315b03c2c227530e3b43` | — | Nur abgeschaltete Abhängigkeit nach Prüfung |
| `controlled-vaping-step9.js` | `fbe9926f97ddb0185332e50acab4cb530168c000` | — | Kandidat nach Funktions-/Assettest |
| `controlled-vaping-step12.js` | `5d910b1914a622bcaa39a93e9e4ee121ced63591` | — | Kandidat nach Funktions-/Assettest |
| `private-reports.js` | `6a436ffc2bb28b0b872328e97cb910b3667bd4c9` | — | Nur private Funktion nach Abnahme |
| `app-overview-counter.js` | `05308f9707e61488233af6732c5382191096c53d` | — | Ausschluss bis Produktionsintegration |
| `app.js` | `384725a068a53273e1b6c1ca4f88db6157308187` | `5f107c0fa2d3bfee315c608daa920460d04a9a81` | Cloud-/Release-Blocker; gezielt portieren |
| `help.js` | `c9896643fd44affeb96a2bff0ae872d4beaf9df5` | `9a5ecd3602a1a593ccf1c507b0b45669978554ad` | Gezielt zusammenführen |
| `registration-release-gate.js` | `5d136105c02d461d9376576f08dd787dfa6d7e30` | `5d136105c02d461d9376576f08dd787dfa6d7e30` | Produktion beibehalten |

## Blockierende Befunde
**Nachtrag 22.12.2026 (nach der oben fixierten Prüfbasis):** Der Preview-App-Counter hat jetzt zusätzlich eine Fail-closed-Origin-/Pfadsperre ([Code](https://github.com/AdventureVapor/vaping-adventure-preview/commit/3918e64d7750398334ee60c3e02043cf90335199)), Cache-Version 1.0.2 und erweiterte Browser-Regression. Acht simulierte Adressfälle und Syntax erfolgreich; CI/Live-Test noch offen. Bei Produktionsübernahme bleibt das Widget aus; ein eigener Produktions-App-Counter wäre separat zu integrieren. Die ursprüngliche Tabelle bleibt als historische SHA-Prüfbasis erhalten; finalen Kandidaten erneut pinnen.

1. `app-overview-counter.js` ruft einen Preview-Zähler im isolierten Supabase-Projekt auf. Nicht in Produktion ausführen; App-Counter auslassen oder separat produktionsgerecht implementieren, erlaubte Endpunkte und Datenschutz prüfen. Bestehenden öffentlichen Info-Counter beibehalten.
2. `app.js` schaltet den neuen Cloud-Runtime über produktionsfremden Pfad `/vaping-adventure-preview/` und Kontometadaten `mva_preview_runtime` frei. Gleichzeitig verweigert `requireCompatibleCloudStorage` bei gesperrtem Legacy-Schreiben und fehlendem Preview-Runtime den Zugriff. Nicht einfach Pfad/Metadaten ändern: erst Zielarchitektur, Konto-Freigabe, Rückweg und Medienmigration isoliert prüfen. Kein produktiver Cloud-Wartungszugriff im Rahmen dieses Checks.
3. `community-app.js`: Live-Schalter `MVA_COMMUNITY_LIVE_ENABLED=false`. Abhängigkeiten im App-Code sind vorhanden; nicht blind entfernen. Forum benutzt weitere direkte Cloud-REST-Aufrufe; Schalter allein beweist daher nicht, dass alle Community-/Forum-Wege deaktiviert sind. Nachrichten, Kontakte, öffentliche Erfahrungsberichte und nicht separat genehmigte Forum-Änderungen bleiben bis zur Freigabe gesperrt. Kein `account-stage/`, `reports-staging/`, Community-/Operator-Testbereich oder Isolations-Konfiguration übernehmen.
4. `cloud-config.js` und `registration-release-gate.js` sind in den beiden geprüften Fassungen byteidentisch. Produktive Konfiguration und Registrierungssperre bewusst beibehalten. Keine neue Registrierung vor ausdrücklicher Freigabe.

## Indirekte Abhängigkeiten (noch nicht umfassend überprüft)
- `index.html`: produktive Google-Verifizierung und noindex-Status der App erhalten, Cache-Versionen der gezielt übernommenen Dateien anpassen. Nicht die Preview-Shell als Ganzes ersetzen.
- `Bilder/` – Navigationsgrafiken, Logos, Kursmaterialien; gezielt Lizenz, Inhalt, Pfad, DE/EN/FR sowie sensible Daten in Screenshots prüfen. Aus `education-foundations.js` ermittelte 21 Screenshot-Pfade (Existenz nicht einzeln verifiziert):
- `Bilder/education-howto/01-orientierung.jpg`
- `Bilder/education-howto/02-anmeldung-einstellungen.jpg`
- `Bilder/education-howto/02-anmeldung-formular.jpg`
- `Bilder/education-howto/03-speicherort.jpg`
- `Bilder/education-howto/04-neuer-eintrag.jpg`
- `Bilder/education-howto/05-eintrag-bearbeiten.jpg`
- `Bilder/education-howto/06-wochenuebersicht.jpg`
- `Bilder/education-howto/07-geraet.jpg`
- `Bilder/education-howto/08-sammlung.jpg`
- `Bilder/education-howto/08-sammlung-formular.jpg`
- `Bilder/education-howto/09-fotogalerie.jpg`
- `Bilder/education-howto/10-kontrolliert.jpg`
- `Bilder/education-howto/11-education.jpg`
- `Bilder/education-howto/12-adventure.jpg`
- `Bilder/education-howto/13-kategorien.jpg`
- `Bilder/education-howto/13-sprache-design.jpg`
- `Bilder/education-howto/13-design.jpg`
- `Bilder/education-howto/14-json-export.jpg`
- `Bilder/education-howto/14-json-import.jpg`
- `Bilder/education-howto/15-druck-pdf.jpg`
- `Bilder/education-howto/16-hilfe.jpg`
- Produktions-Infoseite, SEO-Texte, Canonical, Sitemap, Google-Verifizierung, Kontaktpostfach, Impressum/Datenschutz/AGB, Info-Counter und ihre produktive Konfiguration nicht durch Preview ersetzen. Rechts-/Datenschutzprüfung offen.
- Test-/CI-Dateien und vollständige Migrationsliste gesondert inventarisieren. Keine Supabase-Migration pauschal übernehmen; jede mit unabhängiger Rückwegprüfung und ausdrücklicher Freigabe.

## Freigabecheckliste (alles noch offen)
- [ ] Vollständiger Dateibaum-Diff und statische Abhängigkeitsliste; finaler Umfang einschließlich Ausschluss aller Testoberflächen abgestimmt.
- [ ] Vorläufige Blocker 1–3 beheben bzw. Funktionen sicher auslassen; Produktionskonfiguration getrennt halten.
- [ ] Exakten Integrationscommit festlegen; gesamte Testsuite, Browser Regression, Auth, Offline-/Konflikt- und Medien-/Rückwegtest an genau diesem Commit nachweisen.
- [ ] Testkonto-PC: Schritt 12 speichern, bei Reload erneut anmelden und bewusst Cloud laden; getrennte lokale Daten unangetastet lassen. Schritt 9, Backup, Druck/PDF, Sprach-/Designwechsel und ggf. Education entsprechend Betreiberfreigabe prüfen.
- [ ] Account-/Community-Staging: tatsächliche Testanmeldung und Kontentrennung; nicht freigegebene Funktionen bleiben aus.
- [ ] Datensicherung (prüfbarer Read-back), isolierter Rückweg einschließlich Medien und atomarer Rücksicherung erprobt, Stop-Kriterien definiert.
- [ ] Betreiberfreigabe für konkrete Dateiliste und die Pflichtprüfungen, danach gezieltes Produktionsdeployment, Smoke-Test, erst anschließend separate Registrierungserlaubnis. Bei Konflikt, unbestätigter Speicherung oder fehlendem Rückweg stoppen.
