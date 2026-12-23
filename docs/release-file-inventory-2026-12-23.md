# Alpha 1.4.1 – aktualisierte statische Release-Dateiliste (23.12.2026)

**Nicht freigegeben.** Nur lesender Abgleich der beiden Code-Stände; keine Datenbank-, Konto-, Registrierungs- oder Produktionsänderungen. Die vorläufige Liste vom 22.12. bleibt historisch erhalten ([Prüfbasis](release-candidate-1.4.1.md)).

## Exakte Prüfbasis

- Preview: `f30c4a6c795e345b77d6bb4c48e485f275575944`, Shell `6a2c211ab98ebcda22b218f69265f93001dd32e9` (inklusive Leitbild); 34 direkt eingebundene JS/CSS-Dateien erfolgreich gelesen, 26/26 JavaScript-Syntaxprüfungen erfolgreich (Parsing, keine Ausführung).
- Produktion: `2cd9fe435f99ec64b857d81ec72ddfea173abde9`, Shell `2ad14566482a68113305d2e5f0665dc466722009`; 6 direkt eingebundene Dateien. 28 weitere Preview-Pfade in dieser Produktionsfassung einzeln abgefragt, jeweils 404.
- Von den sechs gemeinsamen Dateien sind zwei identisch (Cloud-Konfiguration, Registrierungssperre), vier verschieden (App, Stylesheet, Übersetzung, Hilfe).
- 51 indirekte, abgeleitete lokale Abhängigkeiten in Preview vorhanden; zusätzlich drei fehlende Tafelnavigationsziele. Alle 51 vorhandenen Pfade gegen Produktion geprüft: 20 identisch, 5 verschieden (Info-/Rechtsseiten), 26 nicht vorhanden. Das statische Hauptlogo verweist auf die Produktion: `Bilder/logo.png` im fixierten Produktionsstand vorhanden, Blob `bca19c12c6ece3e8b9a3987d639add65c36a979f`; der Live-Link ist nicht an diesen Commit gepinnt.
- Drei GitHub-Workflows am Preview-Code-Commit erfolgreich: Cloud release session guard, App overview counter, Private experience reports. Keine vollständige Release-Regression, kein Browser- oder visueller Assettest, keine Aussage zur Richtigkeit oder Freigabe der Kursinhalte.
- Kein vollständiger rekursiver Git-Tree-Diff möglich: der direkte Git-Zugriff scheiterte zuvor an der TLS-Verbindung, der GitHub-Connector bietet keinen read-only Tree-List-Aufruf. Die Liste ist ein statisch abgeleitetes Inventar und **kein abschließendes Transfer-Manifest**.

## Direkte App-Abhängigkeiten

| Datei | Preview-Blob | Produktions-Blob | Behandlung (Vorschlag) |
|---|---|---|---|
| `academy-courses.js` | `d786ddc4fcd6137b611e1b4cad79794672e94022` | 404 | Kandidat nach Funktionsprüfung |
| `account-avatar.css` | `8a12475ef1bb557bb3f9d9cc8b5dbaab822dc222` | 404 | Pilot-/Account-Abhängigkeit, getrennt prüfen |
| `account-avatar.js` | `faffeb6588b77c71f6e76eddc641eb7ef56ed5ab` | 404 | Pilot-/Account-Abhängigkeit, getrennt prüfen |
| `account-confirmations.css` | `7196e56d33f1549cd90f834c0f02df81b4bc595e` | 404 | Kandidat nach Funktionsprüfung |
| `app-overview-counter.css` | `29b6e2fa115ae77e5077edd1225872c70fe944eb` | 404 | Produktions-App-Counter nicht aktivieren |
| `app-overview-counter.js` | `b2b0b4716f0e7f73ddaef0c90adb7ccc39622b7a` | 404 | Produktions-App-Counter nicht aktivieren |
| `app.js` | `bb1101119136e1bc4f0ed0880d035fed6bee9a9d` | `5f107c0fa2d3bfee315c608daa920460d04a9a81` | Sicherheitsblocker, gezielt integrieren |
| `cannabis-law-course.js` | `7bfc6e49e140454243e49d0dfce7deca03db7310` | 404 | Kandidat nach Funktionsprüfung |
| `cloud-config.js` | `af2de41bc9d20a206d3fe5eb1eb3c3b639a9ae78` | `af2de41bc9d20a206d3fe5eb1eb3c3b639a9ae78` | Produktionsfassung erhalten |
| `cloud-data.js` | `fe4142e7f688006fadb999ec5127ae036ddf2500` | 404 | Sicherheitsblocker, gezielt integrieren |
| `cloud-media-migration.js` | `e7a47d34fe5cad40cf5504259e8237f7068df45c` | 404 | Sicherheitsblocker, gezielt integrieren |
| `cloud-media-resolver.js` | `a13fda14576dcf17d2d1ead91fc9f41f3e617774` | 404 | Sicherheitsblocker, gezielt integrieren |
| `cloud-media.js` | `ed7674226dd7d4635b67d0420a4383f327bd6078` | 404 | Sicherheitsblocker, gezielt integrieren |
| `cloud-migration-codec.js` | `236d83af344900d71be8af1c3f76f1c52ccc2d15` | 404 | Sicherheitsblocker, gezielt integrieren |
| `cloud-migration.js` | `1fff16cb86b6c8bd894e34893d1b0da1bb4a164f` | 404 | Sicherheitsblocker, gezielt integrieren |
| `cloud-recovery-store.js` | `c433325b2a548a2e03cadf71987d0dc845829339` | 404 | Sicherheitsblocker, gezielt integrieren |
| `community-account.js` | `040ee509987f030ebfdacf8b792897d1036db678` | 404 | Pilot-/Account-Abhängigkeit, getrennt prüfen |
| `community-app.js` | `b774c80faf06213527ea94d1bcf49ecd0ec9d5cc` | 404 | Pilot-/Account-Abhängigkeit, getrennt prüfen |
| `community.css` | `735b5f6d1df0e7f5db62ea43c19c9fc89679e037` | 404 | Pilot-/Account-Abhängigkeit, getrennt prüfen |
| `community.js` | `ebb5e8995d64bd2f9e58ad8782618fb0a3d5b48b` | 404 | Pilot-/Account-Abhängigkeit, getrennt prüfen |
| `controlled-vaping-step12.css` | `56916e98c46bf9a3e22684fc316abf95fcf2f744` | 404 | Kandidat nach Funktionsprüfung |
| `controlled-vaping-step12.js` | `5d910b1914a622bcaa39a93e9e4ee121ced63591` | 404 | Kandidat nach Funktionsprüfung |
| `controlled-vaping-step9.css` | `a128cc8a53e9d85f0c35e0e3aea650dace9c6dcd` | 404 | Kandidat nach Funktionsprüfung |
| `controlled-vaping-step9.js` | `fbe9926f97ddb0185332e50acab4cb530168c000` | 404 | Kandidat nach Funktionsprüfung |
| `controlled-vaping-utils.js` | `0f95d331d657b3c4bb7693490f962e5dde13e2bf` | 404 | Kandidat nach Funktionsprüfung |
| `education-foundations.js` | `25d55bd95f9560b74a268d09142f0266e1044001` | 404 | Kandidat nach Funktionsprüfung |
| `help.js` | `c9896643fd44affeb96a2bff0ae872d4beaf9df5` | `9a5ecd3602a1a593ccf1c507b0b45669978554ad` | Gezielt integrieren |
| `i18n.js` | `a78a6e34f67b41c2f13a2ff0f795f9cedc534eb3` | `64252495daff309d6ba1a4793da7c85dc492ffda` | Gezielt integrieren |
| `liquid-learning.js` | `39f07be8bdff3ae39a2236917e0da0e57e3b39c2` | 404 | Kandidat nach Funktionsprüfung |
| `locales.js` | `95c218d4f2b6122d35a88bc2633ca25c1170e02e` | 404 | Kandidat nach Funktionsprüfung |
| `private-reports.css` | `76f235273ddc9ba8cc574b69e258c1a2984ba377` | 404 | Nur private Funktion nach Abnahme |
| `private-reports.js` | `6a436ffc2bb28b0b872328e97cb910b3667bd4c9` | 404 | Nur private Funktion nach Abnahme |
| `registration-release-gate.js` | `5d136105c02d461d9376576f08dd787dfa6d7e30` | `5d136105c02d461d9376576f08dd787dfa6d7e30` | Produktionsfassung erhalten |
| `style.css` | `5d13fcb8859ef682e3c2879b6d0bc352af861a6c` | `461191a8168d53e89ddf93ca82de21f5aea6ed55` | Gezielt integrieren |

## Indirekte Pfade

Die 21 Howto-Screenshots wurden aus der aktuellen `guideScreenshots`-Struktur abgeleitet, die 18 Originaltafeln und ihre Navigation aus dem Kurs und den HTML-Dateien. Datei-Existenz und Blob-SHA sind bestätigt, nicht die visuelle Darstellung, inhaltliche Eignung oder Rechte.

| Pfad | Preview-Blob | Produktions-Blob | Behandlung |
|---|---|---|---|
| `Bilder/adventure-nav.webp` | `205413e34ea40a2ba16fe5efd1b3c9144e073c99` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/01-orientierung.jpg` | `0ee53289e5fa3fca3e751761c5441c8f7bfa3af8` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/02-anmeldung-einstellungen.jpg` | `2fdc0e17ebebc158e0f417756bcc872c51e6b31d` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/02-anmeldung-formular.jpg` | `ce85eeec71a64ee5526c3af0c38f8c0022ef240a` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/03-speicherort.jpg` | `f6ff41362021a3ff72b98458753a04f3b43d40c9` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/04-neuer-eintrag.jpg` | `0de920a75fca3a48e7d8462cc0174c950cea7301` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/05-eintrag-bearbeiten.jpg` | `193087998203557d22dff36de0b9429238e22066` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/06-wochenuebersicht.jpg` | `d0cbff31374a372814db001f4e3b05f8f0209ab9` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/07-geraet.jpg` | `53d8c870364247a585a260364d11c7c8ae79032b` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/08-sammlung-formular.jpg` | `6272d3589f0dbbbb0c4ca359776dff1aefbe8515` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/08-sammlung.jpg` | `7f72549015c92b5fa9c47eb7b85e6772d185246e` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/09-fotogalerie.jpg` | `383987475331b598d4093d1ab83becbf9e8fcf4b` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/10-kontrolliert.jpg` | `a6af2b13eec5c6247caf07758581804924c37d28` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/11-education.jpg` | `d506322f15b9a94244fef775caaf43192321ede8` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/12-adventure.jpg` | `3b36be7f6c2168f83c37005dba3a47ca78d22112` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/13-design.jpg` | `31be4c5b29af840e16aec4eb5dbc02730447efea` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/13-kategorien.jpg` | `052bb4dc7e4d3ceb59087e4b4aa3196abe4af74d` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/13-sprache-design.jpg` | `4764c1dc322dcfe1b1663284582e1856e0d60194` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/14-json-export.jpg` | `47e30996b3fd82eade8e661d8e6640fb6658aaee` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/14-json-import.jpg` | `ccbf7ea9d8dfd21f36a17b843a2deb42bc8d1b25` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/15-druck-pdf.jpg` | `560cf601eaac68b1f4d63f2bb4a9f152388e79c1` | 404 | Kandidat nach Prüfung |
| `Bilder/education-howto/16-hilfe.jpg` | `185188b5a19b2e0f26e3396aaec620c380cd1bd7` | 404 | Kandidat nach Prüfung |
| `Bilder/links-backup-nav.webp` | `bd7361d9f377568b00fc536c7a19cbffe0333837` | 404 | Kandidat nach Prüfung |
| `Bilder/mva-education-logo.webp` | `fd8e05f253e9d136ef21566c9b20941e6dfdd85a` | 404 | Kandidat nach Prüfung |
| `Bilder/personal-nav.webp` | `984758d1b8d8c3b7479b227ce4307ec59b6c2d35` | 404 | Kandidat nach Prüfung |
| `Bilder/vaanimat.gif` | `5f3bdcfe97b4d9f5e422299d1eada3ae984bb4ed` | `5f3bdcfe97b4d9f5e422299d1eada3ae984bb4ed` | identisch |
| `agb.html` | `7e52664c66c7f943e675b01eb2ea02d3956b32e2` | `2fd47ad3fd6ed8a0a2d3db5d51191cedbcdc0347` | Produktionsseite erhalten |
| `datenschutz.html` | `54515b8528d019d4d948b84d87d67fefdda1e042` | `ef907fed26d467e54ddc02e2a557dc6ca04e00f1` | Produktionsseite erhalten |
| `datensicherheit.html` | `786a04847e443befbcd662598f4fb6a5c87eec02` | `3a35676e8a01716515c9e1d1f8979b5178f102a1` | Produktionsseite erhalten |
| `downloads/kleingedruckte-hanfmarkt-originalfolien.pdf` | `77a15a7b71d6125240f423dd50d6f62b897147bf` | 404 | Kandidat nach Prüfung |
| `impressum.html` | `0f924d790677598310fd5e97d71d6ebe9abcdc81` | `c14d7086625342be2178edec2ab3397ce324be4a` | Produktionsseite erhalten |
| `info.html` | `9c65e4c61674c7037d7485f5b369b3f1fc5d4799` | `ff2858d8ccae33c2638c4fb7cbbd3ec0a541066f` | Produktionsseite erhalten |
| `websitecang/Fazit.html` | 404 | nicht abgefragt | Defekter Link |
| `websitecang/Start.html` | `d48bf06602f24015e03a7df9b3399ea4db0f1893` | `d48bf06602f24015e03a7df9b3399ea4db0f1893` | identisch |
| `websitecang/Tafe14.html` | 404 | nicht abgefragt | Defekter Link |
| `websitecang/Tafel1.html` | `3e849b6ebf51fe75ff97d5e41ab3fe5567b72720` | `3e849b6ebf51fe75ff97d5e41ab3fe5567b72720` | identisch |
| `websitecang/Tafel10.html` | `02541fdfa556cce7762ed4f9adc13972f18a9e19` | `02541fdfa556cce7762ed4f9adc13972f18a9e19` | identisch |
| `websitecang/Tafel11.html` | `42f9d248b0633c722b22d945cf06a29b0367aa4c` | `42f9d248b0633c722b22d945cf06a29b0367aa4c` | identisch |
| `websitecang/Tafel12.html` | `5da9ad579dce6a9d1aa37ab2d479b2208b5ed021` | `5da9ad579dce6a9d1aa37ab2d479b2208b5ed021` | identisch |
| `websitecang/Tafel13.html` | `c47434c94fa1c0a8c64420ffee44339928551be4` | `c47434c94fa1c0a8c64420ffee44339928551be4` | identisch |
| `websitecang/Tafel14.html` | `14881d3fb78ea0d9cbc44261f7aed0262fea1c66` | `14881d3fb78ea0d9cbc44261f7aed0262fea1c66` | identisch |
| `websitecang/Tafel15.html` | `ef59b05d866a26866bf1cea3ca9cf0be665a4b37` | `ef59b05d866a26866bf1cea3ca9cf0be665a4b37` | identisch |
| `websitecang/Tafel16.html` | `4c158274a653df1ca75890b3c307c7ece1948599` | `4c158274a653df1ca75890b3c307c7ece1948599` | identisch |
| `websitecang/Tafel17.html` | `7cd3e81a80e11f612c9b9d6d26e1a8b94eed0406` | `7cd3e81a80e11f612c9b9d6d26e1a8b94eed0406` | identisch |
| `websitecang/Tafel18.html` | `51b2502e7884c4b94eb40f90c65679ce4e274e36` | `51b2502e7884c4b94eb40f90c65679ce4e274e36` | identisch |
| `websitecang/Tafel2.html` | `851fb6154e1998a16042feb42e33d0e8ada6e4b1` | `851fb6154e1998a16042feb42e33d0e8ada6e4b1` | identisch |
| `websitecang/Tafel3.html` | `64a4b7545e55f7b7bf81a2e8b654769a32504f00` | `64a4b7545e55f7b7bf81a2e8b654769a32504f00` | identisch |
| `websitecang/Tafel4.html` | `fc526b8db7f5a0e64ca045db5f93e2cc8405cffa` | `fc526b8db7f5a0e64ca045db5f93e2cc8405cffa` | identisch |
| `websitecang/Tafel5.html` | `b11beb3f631ae254067b564c509c38f93761de24` | `b11beb3f631ae254067b564c509c38f93761de24` | identisch |
| `websitecang/Tafel6.html` | `51f8ef9c62641c420387b6eda307f7c1d24da9f3` | `51f8ef9c62641c420387b6eda307f7c1d24da9f3` | identisch |
| `websitecang/Tafel7.html` | `1d19e9a7b2b9f7e7526360a63836ef408f1f0285` | `1d19e9a7b2b9f7e7526360a63836ef408f1f0285` | identisch |
| `websitecang/Tafel8.html` | `17fbb31d421c89c7c56067b7e9b37964285af7c0` | `17fbb31d421c89c7c56067b7e9b37964285af7c0` | identisch |
| `websitecang/Tafel9.html` | `85b490c4fd2496c61699d4108f35acf09f41393e` | `85b490c4fd2496c61699d4108f35acf09f41393e` | identisch |
| `websitecang/index.html` | 404 | nicht abgefragt | Defekter Link |

## Befunde und Freigabegrenzen

1. **Drei defekte Links in bestehenden Kurstafeln:** Tafel 1 verlinkt auf fehlende `websitecang/index.html` (vorhandene Übersicht ist `Start.html`); Tafel 13 verlinkt auf `Tafe14.html` statt `Tafel14.html`; Tafel 18 verlinkt auf fehlende `Fazit.html`. Die ersten beiden sind eindeutige Pfadkorrekturen, für das Fazit ist eine inhaltliche Entscheidung nötig (vorhandenen Abschluss nutzen oder bereitgestellten Fazittext ergänzen). Keine Änderung an den Tafeln vorgenommen.
2. **Cloud weiter Release-Blocker:** Pfad- und Kontomarker für neue Runtime sowie Legacy-Schreibsperre müssen zusammen mit atomarer Freigabe, Rückweg und Medien isoliert geprüft werden. Keine Übernahme von Preview-Konfiguration in Produktion.
3. **Community:** Der Pilot-Schalter ist inzwischen nicht mehr pauschal false: `MVA_COMMUNITY_LIVE_ENABLED` hängt von isolierter Umgebung oder `MVACommunityAccount.enabled` ab. Preview-Pfad und Einladung sind zu berücksichtigen; Forum getrennt prüfen. Keine Pilotkonten/Community-Freigaben oder Testoberflächen in Produktion übernehmen.
4. **App-Counter:** Fail-closed Preview-Pfadsperre liegt vor. Produktions-App-Counter bleibt aus; öffentliche Info-Seite samt bestehendem Info-Counter und SEO bleibt unverändert.
5. Externe Laufzeitabhängigkeiten: Cloudflare Turnstile (Kontakt), PDF.js und sein Worker über jsDelivr (Version 4.10.38), Hauptlogo über raw.githubusercontent.com. Externe Erreichbarkeit, Caching, tatsächliche Browserfunktion und Sicherheits-/Datenschutzprüfung sind offen. Keine externen Zugriffe für diesen Abgleich ausgeführt.
6. Rechts-/Infoseiten der Produktion sowie produktionsspezifische Metadaten erhalten; keine pauschale Kopie. Weitere statische/dynamische Referenzen, vollständige Repo-Dateibäume, CI-/Migrationsdateien und sensible Inhalte der Screenshots noch prüfen.

## Nächster Schritt
- [x] Drei Tafelnavigationsziele bereinigt, statische Regression durchgeführt (siehe Nachtrag unten); Browserkontrolle offen.
- [ ] Atomare Cloud-Schreibfreigabe und Rückweg ausschließlich isoliert testen.
- [ ] Danach minimalen Release-Kandidaten mit vollständiger Regression erstellen. Erst ausdrückliche Betreiberfreigabe ermöglicht eine gezielte Produktionsübernahme. Registrierung separat gesperrt halten.


## Nachtrag – Tafelnavigation korrigiert (23.12.2026)
- Zwei eindeutige Pfadfehler korrigiert: Tafel 1 → `Start.html` und Tafel 13 → `Tafel14.html`.
- Tafel 18: Den nicht verfügbaren Fazit-Link durch den nicht verlinkten Hinweis „Ende der Ausstellung“ ersetzt. Die Rückkehr zur Übersicht und zur vorherigen Tafel bleiben erhalten. Kein Fazittext erfunden; eine spätere separate Fazitseite kann nach Vorlage ergänzt werden.
- Statische Prüfung am geplanten Code-Stand: 19 HTML-Seiten, 71 lokale Link-/Assetreferenzen und die Vor-/Zurück-Navigationsfolge aller 18 Tafeln erfolgreich geprüft. Kein gehosteter Browser-Test. Nur Preview; Produktion bleibt unverändert.
