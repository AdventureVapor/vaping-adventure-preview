# Alpha 1.4.1 – vollständiger Dateibaum-Abgleich und Übernahmeplan (24.12.2026)

**Arbeitsstand, keine Freigabe und kein ausführbares Transfer-Manifest.** Nur Leseprüfung der Code-Repositories; kein Produktions-Commit, keine Datenbank-/Kontenänderung und keine Öffnung der Registrierung. Die frühere [statische Liste vom 23.12.](release-file-inventory-2026-12-23.md) bleibt als historischer Nachweis erhalten.

## Prüfbasis und Ergebnisse

- Preview: `78d5229f88d5099387b651273a8e9392a8551c93` (main, Stand vor diesem Dokumentationscommit).
- Produktion: `2cd9fe435f99ec64b857d81ec72ddfea173abde9` (main).
- GitHub Git-Trees jeweils rekursiv und vollständig (truncated=false). 319 Preview-Dateien, 56 Produktionsdateien, 325 eindeutige Pfade im Vergleich (nur Git-Blobs, keine Ordner): 269 nur Preview, 22 gemeinsame mit geändertem Blob, 28 identisch, 6 nur Produktion.
- Direkt in der aktuellen Preview-Shell verlinkt: 42 lokale JS-/CSS-Dateien (31 JS, 11 CSS); alle 42 Pfade vorhanden und beim Lesen per Blob-SHA bestätigt. 31/31 JS-Syntaxprüfungen erfolgreich (Parsing, nicht ausgeführt). Produktions-Shell direkt: 6 Dateien; Cloud-Konfiguration und Registrierungssperre identisch, übrige App-/UI-Pfade unterschiedlich. Neue 3D-Navigationsgrafiken, Info-Globus und Education-Logo per Pfad im aktuellen Dateibaum vorhanden. Die 21 Screenshot-Pfade, Download und älteren Nav-Grafiken sind ebenfalls vorhanden; Bildinhalte/Rechte nicht erneut visuell geprüft.
- GitHub-Pages und drei zugehörige Workflows am Preview-Commit `78d5229f` erfolgreich (App overview counter, Private experience reports, Cloud release session guard). Keine vollständige gemeinsame End-to-End-Abnahme.
- Betreiber meldet am 24.12. erfolgreich sichtbaren Button „Zur Moderation einreichen“ und erfolgreiche Einreichungsbestätigung für den vereinbarten Test. Moderation, Sichtbarkeit für anderes berechtigtes Konto, Rücknahme/Löschung, offizieller Einzelversand und zwei weitere Cloud-Konten bleiben offen; keine eigenständige Browser-/Backend-Verifikation dieses Betreiber-Praxistests.

## Geplanter Umfang – noch nicht ausführen

| Einstufung | Dateien | Bedeutung |
|---|---:|---|
| KANDIDAT | 51 | App-/Asset-Kandidat, nur erforderliche Abhängigkeiten nach Freigabe und Prüfung übernehmen |
| INTEGRIEREN | 23 | gezielt zusammenführen/an Betriebsumgebung anpassen, nicht unverändert kopieren |
| BEHALTEN | 40 | vorhandene Produktion unverändert lassen; bei Info-/Kontaktseiten nur später ausdrücklich bestimmte Inhaltsänderung zusammenführen |
| AUSSCHLUSS | 70 | keinesfalls in Produktions-Weblaufzeit übernehmen (Preview-Counter, Test-/Staging-Oberflächen, Review-Tools, staging-only-SQL) |
| SEPARAT | 141 | Entwicklungs-/CI-/Datenbank-/Dokumentationsmaterial, Spezialpfade, Medien und nicht direkt referenzierte Hilfsdateien: gesonderte Entscheidung, nicht in produktiver Weblaufzeit veröffentlichen |
| Gesamt | 325 | jede Datei genau einmal eingestuft |

Diese Einstufung ist eine vorsichtige Vorbereitung anhand der aktuellen Pfade und Quelltexte; **keine Datei ist dadurch zur Produktion freigegeben**. Insbesondere Kandidaten für Bildung, PDF und Übersetzungen benötigen weiterhin die dafür geltenden Inhalts-/Lizenz- und Funktionstests. Der komplette Vergleich umfasst auch Dateien, die keinesfalls übertragen werden sollen.

## Konkrete Integrationsbarrieren

1. **Cloud (P0):** `app.js` bindet Gruppen-Runtime an den Preview-Pfad und `mva_preview_runtime`; `mva_legacy_writes_blocked` kann außerhalb des erlaubten Runtime-Kontexts zum Abbruch führen. Keine bloße Pfad-/Flag-Änderung. Zwei verbleibende Konten getrennt sichern und entscheiden, aktueller Datenstand und Medien verifizieren, exklusiven atomaren Schreib-/Rückweg mit alten Sitzungen und Legacy-Compatibility abschließen; genau ein genehmigter Pilotübergang samt Read-back vor Produktion. [Cloud-Übernahmeplan](cloud-production-rollout-1.4.1.md).
2. **Nachrichten und Berichte (P0):** `community-account.js`, `community-app.js`, `official-mailbox.js` und `publication-reports.js` enthalten Preview-/Isolationspfad- und Projektprüfungen; bloßes Kopieren macht sie nicht in Produktion verfügbar. Die aktuellen gemeinsamen RPCs sind Preview-freigegeben, nicht hier als produktionsfertig nachgewiesen. Produktionsfähige, fail-closed Umgebungsprüfung, explizite Serverfreigabe und Gate/Tenant-/Rollen-/Sitzungstests gemeinsam planen; keine Freigabe der isolierten Testumgebung. Nur bestätigte registrierte Konten, offizieller Absender und Moderation rollenbasiert, lokal/Gast nur bestehende eingebettete Demo ohne echten Nachrichtenverkehr. `community-app.js` enthält den eingebetteten Demo-Modus, sodass die getrennte Demo-HTML-Datei nicht automatisch übertragen wird. Private Originale bleiben verschlüsselt; ausschließlich einzeln bestätigte Kopie zur Moderation.
3. **App-Shell:** Produktions-`index.html` trägt Google-Verifizierung und noindex,nofollow. Beides erhalten; neue JS-/CSS-Reihenfolge und Cache-Versionen gezielt integrieren. Preview-Counter-Skripte, Stylesheet, Footer-Container und Aufrufe bewusst ausschließen (keine Produktions-App-Counter-Funktion 1.4.1). Gleiches gilt für Staging-/QA-Routen und deren Links; notwendige Sicherheitslogik nicht versehentlich entfernen. Produktionsversion und Info-Link prüfen.
4. **Info, SEO, Kontakte, Recht:** Produktions-`info.html`, `info-i18n.js`, `info-counter.js`, bestehende Kontakt-/Admin-Dateien, `contact-form.js`, `sitemap.xml`, Info-Counter-Function/Migration und `Bilder/logo.png` erhalten. Keine Preview-SEO-/Tracking-Konfiguration übernehmen. DE/EN/FR-App-Rechtsseiten samt aktuellen genehmigten Inhalten gezielt mit den produktiven autoritativen Seiten synchronisieren, Übersetzungsversionsprüfung erhalten; kein pauschales Überschreiben der produktiven Standalone-Seiten. Abweichenden Kontaktpfad separat prüfen. `cloud-config.js` und `registration-release-gate.js` sind identisch; produktive Fassung und Registrierungssperre unangetastet lassen.
5. **Assets und Laufzeit:** drei bekannte Tafelnavigationsfehler in Preview bereits statisch korrigiert (Tafel 1/13/18); diese drei Änderungen gezielt prüfen und aufnehmen, übrige vorhandene identische Tafeln bewahren. Direkte JS-/CSS-Referenzen geprüft; dynamische Optionen, Assetinhalte, PDF.js/Worker, externe URLs, tatsächliche Browserfunktion und Sicherheitsregression müssen am späteren Integrationscommit bestätigt werden.
6. **Datenbank/CI:** keine pauschale Übernahme von SQL, Staging-Projekten, Testkonten oder Build-/Deploy-Workflows. Versionierten Backend-Plan und einzelne genehmigte Änderungen separat prüfen; Entwicklungstests nur in isolierter Umgebung, nicht als öffentlich ausgelieferte Testoberflächen.

## Freigabereihenfolge und Rückweg

- [x] Vollständige rekursive Dateibäume und 42 direkte Abhängigkeiten dokumentiert; geprüfte Basis-Commits gepinnt.
- [ ] Die offenen P0-Browserabnahmen, zwei Cloud-Konten, verifizierte Wiederherstellung und exklusiven atomaren Schreibweg abschließen.
- [ ] Einen **separaten Integrationszweig** auf der dann aktuellen Produktionsbasis erstellen; nur einzeln bestätigte Kandidaten und erforderliche Integrationsänderungen übernehmen. Alle Bedingungen oben erfüllen; aktualisierte endgültige Allowlist des tatsächlichen Diffs mit neuen Blob-SHAs erstellen. Keine unkontrollierte Repo-Kopie, keine Produktions-Mutation bis zur ausdrücklichen Freigabe.
- [ ] Am exakt festgelegten Integrationscommit: direkte/indirekte Links, Syntax, DE/EN/FR, responsive Shell, Registrierungs-/SEO- und Demo-Gates, echte Auth-/Storage-/Rollenprüfungen einschließlich PC/iPhone-Smoke-Test. Keine fremden oder echten privaten Inhalte als Tests verwenden.
- [ ] Vor Deployment aktuellen Produktions-Commit, Konfiguration, Datenbank-Sicherungszustand und unabhängig geprüften Rückweg festhalten; zusätzliche Freigabe erforderlich. Code-Rückkehr zum vorigen geprüften Commit ersetzt keinen Datenrückweg. Bei Versionskonflikt, unbestätigter Speicherung, Abweichung von Baseline oder Rechtefehler stoppen. Keine Marker oder Benutzerdaten bei einem Code-Rollback automatisch umschalten.
- [ ] Erst nach Betreiberabnahme gezieltes Produktionsdeployment, Live-Kurzprüfung und getrennte Entscheidung zur öffentlichen Registrierung.

## Vollständige Vergleichsliste nach Einstufung

Die SHA-Spalten sind Git-Blob-SHAs der oben festgehaltenen Stände. „—“ bedeutet Pfad im jeweiligen vollständigen Tree nicht vorhanden. Keine Löschanweisung.

### KANDIDAT (51)

| Pfad | Preview-Blob | Produktions-Blob |
|---|---|---|
| `academy-courses.js` | d786ddc4fcd6137b611e1b4cad79794672e94022 | — |
| `account-avatar.css` | a34d2113234883c1caa3e931b727f32807f8e704 | — |
| `account-avatar.js` | 45615af868c655edf9ab71f57b2f2bcda234acce | — |
| `account-confirmations.css` | 7196e56d33f1549cd90f834c0f02df81b4bc595e | — |
| `Bilder/adventure-nav.webp` | 205413e34ea40a2ba16fe5efd1b3c9144e073c99 | — |
| `Bilder/education-howto/01-orientierung.jpg` | 0ee53289e5fa3fca3e751761c5441c8f7bfa3af8 | — |
| `Bilder/education-howto/02-anmeldung-einstellungen.jpg` | 2fdc0e17ebebc158e0f417756bcc872c51e6b31d | — |
| `Bilder/education-howto/02-anmeldung-formular.jpg` | ce85eeec71a64ee5526c3af0c38f8c0022ef240a | — |
| `Bilder/education-howto/03-speicherort.jpg` | f6ff41362021a3ff72b98458753a04f3b43d40c9 | — |
| `Bilder/education-howto/04-neuer-eintrag.jpg` | 0de920a75fca3a48e7d8462cc0174c950cea7301 | — |
| `Bilder/education-howto/05-eintrag-bearbeiten.jpg` | 193087998203557d22dff36de0b9429238e22066 | — |
| `Bilder/education-howto/06-wochenuebersicht.jpg` | d0cbff31374a372814db001f4e3b05f8f0209ab9 | — |
| `Bilder/education-howto/07-geraet.jpg` | 53d8c870364247a585a260364d11c7c8ae79032b | — |
| `Bilder/education-howto/08-sammlung-formular.jpg` | 6272d3589f0dbbbb0c4ca359776dff1aefbe8515 | — |
| `Bilder/education-howto/08-sammlung.jpg` | 7f72549015c92b5fa9c47eb7b85e6772d185246e | — |
| `Bilder/education-howto/09-fotogalerie.jpg` | 383987475331b598d4093d1ab83becbf9e8fcf4b | — |
| `Bilder/education-howto/10-kontrolliert.jpg` | a6af2b13eec5c6247caf07758581804924c37d28 | — |
| `Bilder/education-howto/11-education.jpg` | d506322f15b9a94244fef775caaf43192321ede8 | — |
| `Bilder/education-howto/12-adventure.jpg` | 3b36be7f6c2168f83c37005dba3a47ca78d22112 | — |
| `Bilder/education-howto/13-design.jpg` | 31be4c5b29af840e16aec4eb5dbc02730447efea | — |
| `Bilder/education-howto/13-kategorien.jpg` | 052bb4dc7e4d3ceb59087e4b4aa3196abe4af74d | — |
| `Bilder/education-howto/13-sprache-design.jpg` | 4764c1dc322dcfe1b1663284582e1856e0d60194 | — |
| `Bilder/education-howto/14-json-export.jpg` | 47e30996b3fd82eade8e661d8e6640fb6658aaee | — |
| `Bilder/education-howto/14-json-import.jpg` | ccbf7ea9d8dfd21f36a17b843a2deb42bc8d1b25 | — |
| `Bilder/education-howto/15-druck-pdf.jpg` | 560cf601eaac68b1f4d63f2bb4a9f152388e79c1 | — |
| `Bilder/education-howto/16-hilfe.jpg` | 185188b5a19b2e0f26e3396aaec620c380cd1bd7 | — |
| `Bilder/links-backup-nav.webp` | bd7361d9f377568b00fc536c7a19cbffe0333837 | — |
| `Bilder/mva-education-logo.webp` | fd8e05f253e9d136ef21566c9b20941e6dfdd85a | — |
| `Bilder/mva-info-globe.webp` | f68941b4f9e9d495d25063ee3a4f8f9613e51e9b | — |
| `Bilder/mva-nav-icons.webp` | 0cfdafbea9963a65934c48f5cf84c4952ab40478 | — |
| `Bilder/personal-nav.webp` | 984758d1b8d8c3b7479b227ce4307ec59b6c2d35 | — |
| `cannabis-law-course.js` | 7bfc6e49e140454243e49d0dfce7deca03db7310 | — |
| `community.css` | 735b5f6d1df0e7f5db62ea43c19c9fc89679e037 | — |
| `controlled-vaping-step12.css` | 56916e98c46bf9a3e22684fc316abf95fcf2f744 | — |
| `controlled-vaping-step12.js` | 5d910b1914a622bcaa39a93e9e4ee121ced63591 | — |
| `controlled-vaping-step9.css` | a128cc8a53e9d85f0c35e0e3aea650dace9c6dcd | — |
| `controlled-vaping-step9.js` | fbe9926f97ddb0185332e50acab4cb530168c000 | — |
| `controlled-vaping-utils.js` | 0f95d331d657b3c4bb7693490f962e5dde13e2bf | — |
| `downloads/kleingedruckte-hanfmarkt-originalfolien.pdf` | 77a15a7b71d6125240f423dd50d6f62b897147bf | — |
| `education-foundations.js` | 25d55bd95f9560b74a268d09142f0266e1044001 | — |
| `liquid-learning.js` | 39f07be8bdff3ae39a2236917e0da0e57e3b39c2 | — |
| `locales.js` | 88a23c05a0f39bf2ac059b543344292397a46139 | — |
| `navigation-icons.css` | 5903f5d7e5ebf1742bc3a4f2b35f649b155a62cd | — |
| `official-mailbox.css` | 618dd5dd40f57a1eb2b90ca5fb415a17e4ce7a35 | — |
| `private-reports.css` | 76f235273ddc9ba8cc574b69e258c1a2984ba377 | — |
| `private-reports.js` | ba5e69631630464951c030f85fc4fd3f617ec0da | — |
| `published-reports.css` | 84d29737781b9ab4956db5d289ab6fa95321ecf4 | — |
| `published-reports.js` | b91d5f8098700795288353a257362b0b41f3eced | — |
| `websitecang/Tafel1.html` | b868d4fd09e57807ecdeb5f3ba6880b0805399e1 | 3e849b6ebf51fe75ff97d5e41ab3fe5567b72720 |
| `websitecang/Tafel13.html` | 5f2d51ebb73f017198b8258b0f99c82264e88586 | c47434c94fa1c0a8c64420ffee44339928551be4 |
| `websitecang/Tafel18.html` | 244821ade91795c136260ceebf66b014c191136d | 51b2502e7884c4b94eb40f90c65679ce4e274e36 |

### INTEGRIEREN (23)

| Pfad | Preview-Blob | Produktions-Blob |
|---|---|---|
| `agb.html` | 6d49f66b96c8bfe29e57e309967b91a68c93df6b | 2fd47ad3fd6ed8a0a2d3db5d51191cedbcdc0347 |
| `app-legal.js` | 77f738e4089a915d116bc6d02ef276a7179c453e | — |
| `app.js` | bd179fd72bd43872ee5c8d2c9090fc954ba464de | 5f107c0fa2d3bfee315c608daa920460d04a9a81 |
| `cloud-data.js` | dcaecfc0eaade99abebbfc69a5b3708d789f84d9 | — |
| `cloud-media-migration.js` | e7a47d34fe5cad40cf5504259e8237f7068df45c | — |
| `cloud-media-resolver.js` | a13fda14576dcf17d2d1ead91fc9f41f3e617774 | — |
| `cloud-media.js` | ed7674226dd7d4635b67d0420a4383f327bd6078 | — |
| `cloud-migration-codec.js` | 236d83af344900d71be8af1c3f76f1c52ccc2d15 | — |
| `cloud-migration.js` | 1fff16cb86b6c8bd894e34893d1b0da1bb4a164f | — |
| `cloud-recovery-store.js` | c433325b2a548a2e03cadf71987d0dc845829339 | — |
| `community-account.js` | 98646b9ce5a295dc13230a3d2070edd5d3003697 | — |
| `community-app.js` | 71631bc32fa2f74cbb5829e54545e3e830967052 | — |
| `community.js` | c2862d01f805573a3ebf647eb77b76d2ad47bb65 | — |
| `datenschutz.html` | a51d8bbceaf18dfadce7b0c1b37096d99bcd3b4b | ef907fed26d467e54ddc02e2a557dc6ca04e00f1 |
| `datensicherheit.html` | 9dbcc9c4d78a37f0feeab7a900db4389ddd85ef4 | 3a35676e8a01716515c9e1d1f8979b5178f102a1 |
| `help.js` | c9896643fd44affeb96a2bff0ae872d4beaf9df5 | 9a5ecd3602a1a593ccf1c507b0b45669978554ad |
| `i18n.js` | a78a6e34f67b41c2f13a2ff0f795f9cedc534eb3 | 64252495daff309d6ba1a4793da7c85dc492ffda |
| `impressum.html` | 0f924d790677598310fd5e97d71d6ebe9abcdc81 | c14d7086625342be2178edec2ab3397ce324be4a |
| `index.html` | bd453b70d7c9c251b66ae312f29419e3885c7e04 | 2ad14566482a68113305d2e5f0665dc466722009 |
| `legal-translations.js` | 95bc4fe2c2cdb2e7ce2ad1d4faca4902f4a03139 | — |
| `official-mailbox.js` | e1e40c8fa658f2bd2af4e8c94c1ff4be5b3a41fc | — |
| `publication-reports.js` | 89c32c9a2a306f46b8c71e6bdb39fec83901fad6 | — |
| `style.css` | 5d13fcb8859ef682e3c2879b6d0bc352af861a6c | 461191a8168d53e89ddf93ca82de21f5aea6ed55 |

### BEHALTEN (40)

| Pfad | Preview-Blob | Produktions-Blob |
|---|---|---|
| `Bilder/.gitkeep` | 8b137891791fe96927ad78e64b0aad7bded08bdc | 8b137891791fe96927ad78e64b0aad7bded08bdc |
| `Bilder/DHV_logo.jpg` | 779f1692f71ed4d84d9462ff42c89292fa50c04d | 779f1692f71ed4d84d9462ff42c89292fa50c04d |
| `Bilder/flag-de.svg` | 94683f029107437f45b8a74ac5177970f7e7d814 | 94683f029107437f45b8a74ac5177970f7e7d814 |
| `Bilder/flag-gb.svg` | a84436a21f1581af2475dfce07410eff9b25c3ce | a84436a21f1581af2475dfce07410eff9b25c3ce |
| `Bilder/logo.png` | — | bca19c12c6ece3e8b9a3987d639add65c36a979f |
| `Bilder/vaanimat.gif` | 5f3bdcfe97b4d9f5e422299d1eada3ae984bb4ed | 5f3bdcfe97b4d9f5e422299d1eada3ae984bb4ed |
| `cloud-config.js` | af2de41bc9d20a206d3fe5eb1eb3c3b639a9ae78 | af2de41bc9d20a206d3fe5eb1eb3c3b639a9ae78 |
| `contact-admin-v2.js` | 6fcce339cb0939d507d0a35703041fa53ae4966d | 8d15f7e70a5d3209dbd1c626ed0623cafb4d100f |
| `contact-admin.html` | 4ed845cb010f199b88cb16dc9aede5660a3ee0b0 | 94d7985d2c108681b62fe3a05dc51fa7c23a2cf0 |
| `contact-form.js` | — | 32fd2e75bfb89d8d7d1a36ea35846bc53d7a0b67 |
| `contact.html` | 591a99821dccf4d4650cf3205ead4b19c5523f19 | 1b967fd69abae299dc93cb7ec2831c6816defc3b |
| `info-counter.js` | 610c403f6a24c25c2a8c6437ffd7b8e423668c05 | c0f94aece8383f1ca37503dd941712a0016ae66f |
| `info-i18n.js` | 0177f4132277abda8a596d286be806d10674f82c | 1559683e9475de4c3b786faf4f9dac1337f9b8aa |
| `info.css` | 6e03456e8eb0f2af63e317a5f7c1799ecf56d664 | 6e03456e8eb0f2af63e317a5f7c1799ecf56d664 |
| `info.html` | 9c65e4c61674c7037d7485f5b369b3f1fc5d4799 | ff2858d8ccae33c2638c4fb7cbbd3ec0a541066f |
| `LICENSE` | 307e21b92406a7d633f6f9daebc3909a4a795dd2 | 307e21b92406a7d633f6f9daebc3909a4a795dd2 |
| `registration-release-gate.js` | 5d136105c02d461d9376576f08dd787dfa6d7e30 | 5d136105c02d461d9376576f08dd787dfa6d7e30 |
| `ROADMAP.md` | — | 4a60fa6663495ac209d7dbe6a951d2950fee22da |
| `sitemap.xml` | — | 77bdb4d49d519c3230bb2111bed720808876f7c2 |
| `supabase/functions/mva-info-counter/index.ts` | — | 65a7cc4547f9e6b0adc2297e45a68bdd946281cf |
| `supabase/migrations/20261221104350_mva_info_counter.sql` | — | 3d5a0d4e65ddaace3f51f65cec2b4690a3b6b7b6 |
| `THIRD_PARTY_NOTICES.md` | 7a2895f4071ae74141f3ac49d7303a0560a9e395 | 7a2895f4071ae74141f3ac49d7303a0560a9e395 |
| `websitecang/Index.html` | d48bf06602f24015e03a7df9b3399ea4db0f1893 | d48bf06602f24015e03a7df9b3399ea4db0f1893 |
| `websitecang/Start.html` | d48bf06602f24015e03a7df9b3399ea4db0f1893 | d48bf06602f24015e03a7df9b3399ea4db0f1893 |
| `websitecang/Tafel10.html` | 02541fdfa556cce7762ed4f9adc13972f18a9e19 | 02541fdfa556cce7762ed4f9adc13972f18a9e19 |
| `websitecang/Tafel11.html` | 42f9d248b0633c722b22d945cf06a29b0367aa4c | 42f9d248b0633c722b22d945cf06a29b0367aa4c |
| `websitecang/Tafel12.html` | 5da9ad579dce6a9d1aa37ab2d479b2208b5ed021 | 5da9ad579dce6a9d1aa37ab2d479b2208b5ed021 |
| `websitecang/Tafel14.html` | 14881d3fb78ea0d9cbc44261f7aed0262fea1c66 | 14881d3fb78ea0d9cbc44261f7aed0262fea1c66 |
| `websitecang/Tafel15.html` | ef59b05d866a26866bf1cea3ca9cf0be665a4b37 | ef59b05d866a26866bf1cea3ca9cf0be665a4b37 |
| `websitecang/Tafel16.html` | 4c158274a653df1ca75890b3c307c7ece1948599 | 4c158274a653df1ca75890b3c307c7ece1948599 |
| `websitecang/Tafel17.html` | 7cd3e81a80e11f612c9b9d6d26e1a8b94eed0406 | 7cd3e81a80e11f612c9b9d6d26e1a8b94eed0406 |
| `websitecang/Tafel2.html` | 851fb6154e1998a16042feb42e33d0e8ada6e4b1 | 851fb6154e1998a16042feb42e33d0e8ada6e4b1 |
| `websitecang/Tafel3.html` | 64a4b7545e55f7b7bf81a2e8b654769a32504f00 | 64a4b7545e55f7b7bf81a2e8b654769a32504f00 |
| `websitecang/Tafel4.html` | fc526b8db7f5a0e64ca045db5f93e2cc8405cffa | fc526b8db7f5a0e64ca045db5f93e2cc8405cffa |
| `websitecang/Tafel5.html` | b11beb3f631ae254067b564c509c38f93761de24 | b11beb3f631ae254067b564c509c38f93761de24 |
| `websitecang/Tafel6.html` | 51f8ef9c62641c420387b6eda307f7c1d24da9f3 | 51f8ef9c62641c420387b6eda307f7c1d24da9f3 |
| `websitecang/Tafel7.html` | 1d19e9a7b2b9f7e7526360a63836ef408f1f0285 | 1d19e9a7b2b9f7e7526360a63836ef408f1f0285 |
| `websitecang/Tafel8.html` | 17fbb31d421c89c7c56067b7e9b37964285af7c0 | 17fbb31d421c89c7c56067b7e9b37964285af7c0 |
| `websitecang/Tafel9.html` | 85b490c4fd2496c61699d4108f35acf09f41393e | 85b490c4fd2496c61699d4108f35acf09f41393e |
| `websitecang/Test.txt` | 8b137891791fe96927ad78e64b0aad7bded08bdc | 8b137891791fe96927ad78e64b0aad7bded08bdc |

### AUSSCHLUSS (70)

| Pfad | Preview-Blob | Produktions-Blob |
|---|---|---|
| `account-stage/avatar.js` | 5b2b8e24cf5f8820f413a8f7cdcdbd85584ba505 | — |
| `account-stage/index.html` | 94a0cbb27d9caef95c3c2875745818e72d6863a1 | — |
| `account-stage/stage.css` | 82f38af9d83f23801d6551817d6a2f0b6fccbfa3 | — |
| `account-stage/stage.js` | 5a00d009f4f176a0401f4504f25341b84de1c4b6 | — |
| `app-overview-counter.css` | 29b6e2fa115ae77e5077edd1225872c70fe944eb | — |
| `app-overview-counter.js` | b2b0b4716f0e7f73ddaef0c90adb7ccc39622b7a | — |
| `community-preview.html` | c5f04c9099677fca5e7c3fd370bfc7892a86433a | — |
| `community-preview.js` | ecacdaac63d2d2002ed1921fd9137065a0b93dbc | — |
| `community-staging/avatar.css` | da86203791c47bdeef44f8c0fc9c4bdc066e4bac | — |
| `community-staging/avatar.js` | 1c6bf192a8e4deaa6190378735b0b0018d7d7a67 | — |
| `community-staging/index.html` | f2dbab0b84b07c3dbb400407629854ca0c7c5c55 | — |
| `community-staging/staging.css` | 22fd8c0d5c96ae9a2e97a647a26b150ed6e1cffe | — |
| `community-staging/staging.js` | 496424b0657660163ce9b2a27320f6e61c5d27e9 | — |
| `contact-form-test.html` | cf4b0bbe57ec86fc4c45217659616bb5538fca09 | — |
| `contact-inbox-demo.html` | ced39e9433fc0ea29ad51224ab0746de2363e1ed | — |
| `diary-invite-test.html` | b72b76a3fde3a4dae3641af61df398c4b42596bf | — |
| `diary-invite-test.js` | ec1be59d8cf79c9852e020cd7f650958929e9c21 | — |
| `invite-test/index.html` | c7f4b1a1ca97e75736df751ec222e4b70406ec82 | — |
| `invite-test/test.css` | 8d120fdc1a021fe2ca0d16c01f14fd6a5a7b108c | — |
| `invite-test/test.js` | 6fc2e90c699dadc64e9912ac4523ca147a8ca5d7 | — |
| `operator-staging/index.html` | 2731e7a3882ed869c647a7933d191ecff12d58f0 | — |
| `operator-staging/operator-ui.js` | 04193128161348d9c96acac58f18398e059939cc | — |
| `operator-staging/operator.css` | a301244a147c4037695bbe7191f98dbc262b80a5 | — |
| `operator-staging/staging.js` | 5a3f70a889757e9da52298a9d10d76d9571cdf4a | — |
| `reports-staging/index.html` | 3ad475e1997c39ddde226e63d18741162a550bf7 | — |
| `reports-staging/reports.css` | 84d29737781b9ab4956db5d289ab6fa95321ecf4 | — |
| `reports-staging/reports.js` | aa8042b563a36768de593e6c4cf5571e338a69a0 | — |
| `reports-staging/staging.js` | dbe6d41c0d06c2025c0a8b9606d87314963800ab | — |
| `review/cloud-release/activate-groups-review.sql` | 4103c99765004ee07695cb64615250c429024e4e | — |
| `review/cloud-release/activate-groups-rollback-test.sql` | 33a8553ea80963a95ed6d5d5063f377f6fd59b94 | — |
| `review/cloud-release/atomic-transition-temp-test.sql` | 36415e53c25dcfb56b6cde61050bb759ce0d5d50 | — |
| `review/cloud-release/batch-canonical-order.sql` | 50251d5ae4ebc8645e3e30f8f8215340990dbcb3 | — |
| `review/cloud-release/compare-backups-ui.js` | 040e88cd686cde1a696e238a8c057475823596df | — |
| `review/cloud-release/compare-backups.html` | 79dc8696f574223dca9a11b93354a153495750e4 | — |
| `review/cloud-release/compare-backups.js` | 9ba4b6072414df96f9a2e2a3791f6e4527015dc6 | — |
| `review/cloud-release/double-export-ui.js` | 6b46d295281b0a5bb7d33bbff02887d54a2c6b90 | — |
| `review/cloud-release/double-export.html` | 1d775ca269cf94a317f3d1f37a2eb7e6cbac0a06 | — |
| `review/cloud-release/double-export.js` | a534823cf60b029fb82aebc6921542a58e8728c7 | — |
| `review/cloud-release/exclusive-write-guards-nowait-cascade.sql` | bed04471950e43635d140c46d3467af64d3960a2 | — |
| `review/cloud-release/exclusive-write-guards-nowait.sql` | 40ef063efa514df4d0dc65fd94469edbcbf87b73 | — |
| `review/cloud-release/exclusive-write-guards-temp-test.sql` | c36581dcb76cc555f6aed671f0b3981f1f39015a | — |
| `review/cloud-release/exclusive-write-guards.sql` | 8516cb173c6fd907bc5eba9d4036ae3b2b4180e5 | — |
| `review/cloud-release/guard-cascade-integration-rollback-test.sql` | 339ea051dcb63b45538fd806243e94486d21b369 | — |
| `review/cloud-release/owner-session-rls-fixture.sql` | d9bb5a4751b1707ab1cf5951c72fb2fb1a3c4e38 | — |
| `review/cloud-release/restore-groups-review.sql` | fa9c1a8097e8d838cdc3e1fb5e84deb504d4aa7e | — |
| `review/cloud-release/restore-groups-rollback-test.sql` | f3c0eb9662137a8fdccc0b9e13cb685aefcac6df | — |
| `review/cloud-release/rpc-write-cascade-rollback-test.sql` | a4354c5daa01f8b3fe3647269a728df58f1edfe7 | — |
| `review/cloud-release/storage-live-test.cjs` | 0ea095647f35b23287d39d466382d17d3195a285 | — |
| `review/cloud-release/storage-test-policies.sql` | bf46ba4bcbff330850eb5000a776a53d53254e2c | — |
| `review/cloud-release/transition-parallel-fixture-test.sql` | 156cd7cfc099aa0fdb65b442036217fcf1771a43 | — |
| `review/community-preview/candidate.sql` | 1427d11891461fa22e84154d82fc1739fc17e2df | — |
| `review/community-preview/contact-cooldown.sql` | 1859a3e741e7e8752ae40da189763b1ceb967f01 | — |
| `review/community-preview/diary-separation-rollback.sql` | 1aad0902cf0f9a444fffebb26e1def035d9f63ef | — |
| `review/community-preview/general-release-candidate.sql` | a73a5664c5870ce571b1f421c1c25c63eed8f0a8 | — |
| `review/community-preview/general-release-checks.sql` | 5e874bca6f69c1efa09d17e42f0fe7cb95bc5036 | — |
| `review/community-preview/official-lookup-candidate.sql` | c61e98d26b155d22ee35cea5a0c64cf2d34b2f51 | — |
| `review/community-preview/official-lookup-checks.sql` | f1de585d11272588e4651a663e4542e2bb20dbc5 | — |
| `review/community-preview/qa-diary-preflight.sql` | 563f227b16af329c530610041ddd7909bc35492c | — |
| `review/community-preview/qa-diary.sql` | e25018ba0984d84718ac165f2f563181245996f3 | — |
| `review/community-preview/test-rollback.sql` | fdd1a6ebb0dcd45dbb0453d095f2e898b72c0459 | — |
| `review/experience-reports/general-publication-candidate.sql` | 6cbe3bd83a6ff4630dcff4f16fc4c019e46c78f9 | — |
| `review/experience-reports/general-publication-checks.sql` | 9e34fa251426d1a114e3736e48eca9cc93c181e0 | — |
| `supabase/staging-only/community-avatar.sql` | 4038f1a54c3c14bc5d16dff5759f3b951af865f3 | — |
| `supabase/staging-only/community-operator-staging.sql` | deffcb519d8753eeed2666623389a2e4890bd189 | — |
| `supabase/staging-only/community-staging-gate.sql` | e1e296129fcc541972947644e977f8fcd9771ea8 | — |
| `supabase/staging-only/experience-reports-staging.sql` | 4e9b8f2a7e057ee0e5ba18e6e671fc712c820d97 | — |
| `supabase/staging-only/mva-preview-app-counter.sql` | 4e234f92c975ed24fabf39fd24ccfac595626237 | — |
| `supabase/staging-only/mva-preview-app-counter/index.ts` | 0900daeedf01e115f1130b2ee5ee1325f9e473fc | — |
| `supabase/staging-only/mva-preview-info-counter.sql` | b07d41a45743b85a6229568fcd7d1e5b1d1c27cd | — |
| `supabase/staging-only/mva-preview-info-counter/index.ts` | 2c6e8e97f2f0a0ebaa98325761c8f9394ce356aa | — |

### SEPARAT (141)

| Pfad | Preview-Blob | Produktions-Blob |
|---|---|---|
| `.github/workflows/app-overview-counter.yml` | 8c1c384e4b792459e21b7f85af9fb8233fafe1d2 | — |
| `.github/workflows/cloud-data-tests.yml` | c99d4d247744f2d2d24795e3a6abdcfaeafe640c | — |
| `.github/workflows/cloud-release-session-guard.yml` | 33f623fbe091a57d4f55ab2fe4fa919629ecc2d3 | — |
| `.github/workflows/community-auth-storage-e2e.yml` | ad4a6be89a7ffc4f4b3e7d26dcceabc0825b7540 | — |
| `.github/workflows/community-operator-staging.yml` | e156288a291c2abf43638846457c512d52d00ada | — |
| `.github/workflows/community-staging-page.yml` | dda1c2d3bc8b11a70340f45b6fce27a5545e43e3 | — |
| `.github/workflows/experience-reports-staging.yml` | 471f399e251a6669caa68997fee4f94e98a7bdb6 | — |
| `.github/workflows/private-reports.yml` | 510b80c2f079f6aab430b1d0736ab65d766872de | — |
| `CHANGELOG.md` | 76b2c7833b6aa544dd859736acdb65f14001597b | 9253c519ee4d70200d6a58d0cf2d47391e03d788 |
| `cloud-auth-bound-recovery.js` | b39c7ae827a495f8e02e9a4d713704f1be9a947a | — |
| `cloud-legacy-account-migration-plan.md` | 8574358f58a56cf5190b7b808d3a8c8464b3f6c1 | — |
| `cloud-legacy-first-migration.js` | a41ce8028bf78e49d8120688b292d1acd20c8bdc | — |
| `cloud-media-storage-plan.md` | ab330e2ee4142672571f5493429d9d5ddc781f7c | — |
| `cloud-readonly-access.js` | 57bb897fae01a12ba491509895aea7340f3601c3 | — |
| `cloud-save-coordinator.js` | 14caf45a3d166586c5ef0dfa7b6684a9ac9e1569 | — |
| `cloud-save-pipeline.js` | 46c525d2c22f1e54ba319847ca53c116b28eb95a | — |
| `cloud-setup.md` | b02b4d7c31e401d826b570fb5af6abaa3f423225 | 827efe361d20435ff81bf304a0e0d7853343b3d3 |
| `cloud-sync-preflight.js` | 02f4bb021555c71a12818642b46fd7dfdd94a8ba | — |
| `contact-admin.js` | 641d3303d5f4e0448064057bcfdefd820eea9a59 | — |
| `contact-config.js` | b16e454056087d00568aec514ffafe0c8cec9cd9 | — |
| `docs/cloud-production-rollout-1.4.1.md` | 2e638f6009d84751f1b4595bddac26abbe3f1ca7 | — |
| `docs/cloud-write-mode-proposal-2026-12-23.md` | 4a9c44cc1898620c9607dcdd4a4b709eee86194f | — |
| `docs/community-app-logout.md` | bef1bc6b9f1e7d234207a01965510bfb9f4e5843 | — |
| `docs/community-auth-storage-e2e.md` | 6762843d8027c2623bd9e593047a5c80cda0be4b | — |
| `docs/community-datenbank-stand.md` | 1f97f455089d3950fde089f23460aa22f0a22bfd | — |
| `docs/community-forum-identity-staging.md` | d4f7d658db0b0045b02e3e1773fa8ce4c24f2db6 | — |
| `docs/community-forum-mobile-offline.md` | 6c206d9db4007ad73d550a2593f88be81e37ddd0 | — |
| `docs/community-http-test.md` | cf2ae5c479b4d538dbfa7b0eca09db198e2aa13b | — |
| `docs/community-nachrichten-konzept.md` | b9dafe1ed5d3413b5efe8d8c27535a9e61110bac | — |
| `docs/community-operator-staging.md` | e40d3d97550d7c38d08cfcf5834ccdcf0830496a | — |
| `docs/community-preview-rollout.md` | 76a5a4fc9559df372b624eb52a67acff894ee6c7 | — |
| `docs/community-session-security.md` | 186268852e597f6423f196f6e794a40528647ba4 | — |
| `docs/community-staging-page.md` | 764a579ebdc3994ae10b1b40e36f860287e85572 | — |
| `docs/community-ui-preview.md` | 86a8e8122904e64e5eb6d4964ae77471f0b32e67 | — |
| `docs/experience-reports-preview-release.md` | c6abffbef77dc10dcebed5ba31696daaf9091b62 | — |
| `docs/experience-reports-staging.md` | 7edcbd7122e4456b43df4e31ff64358724b67519 | — |
| `docs/legacy-account-first-migration-runbook.md` | c7e2e67b2beeeb26824d45bef90dd62dca870639 | — |
| `docs/release-candidate-1.4.1.md` | 0f89824f4c5d117d2a056a84e9887d1e39005682 | — |
| `docs/release-file-inventory-2026-12-23.md` | 76a521d5a1843f228cf26112be9b9509de3e1818 | — |
| `docs/seo-release-1.4.1.md` | 721640b6ff8eba4097216bf0d1b9640b9ab29443 | — |
| `email-templates/master-template.html` | 5e9c9437f4e76a0a45020a13dafdc7b098f4b1b3 | — |
| `email-templates/README.md` | f724c5e393abc25ad33430e78720a386c5de2834 | — |
| `email-templates/supabase/email-change.html` | fd1b4a0e92b976199f1ea57f391f79e94c3a968e | — |
| `email-templates/supabase/email-change.txt` | fa64bdfa1616e56439eb58c5bf6249f3913a3118 | — |
| `email-templates/supabase/password-reset.html` | 7451aa3116fbd5a7aa1a8043432300a16caecbdd | — |
| `email-templates/supabase/password-reset.txt` | d58974dfaea4138908dbd997994315f817b5b12d | — |
| `email-templates/supabase/signup-confirmation.html` | 7dbf6a427a6277934c849a00fd688ddd86d7e083 | — |
| `email-templates/supabase/signup-confirmation.txt` | cb6a4598a1b279f20f3442c02c41f66faf34990f | — |
| `guestbook-setup.sql` | c3abf9e875f501b929d95a1b451247da8a313771 | — |
| `media/mva-neujahrsvorsaetze-poster.jpg` | 6bda3ea77caebb57435d6d9929708a069bc46f56 | — |
| `media/mva-neujahrsvorsaetze.mp4` | cf0d2c035a407363b90f2c4c85d0e7ec58fc7e46 | — |
| `plant-catalog.js` | 620f97eb0b250f7134c9a8f2f8fb265fea7dbfc7 | — |
| `postfach-demo.html` | feeb7ac532a2ed19b9f06ccc53023a605ca59499 | — |
| `README.md` | 4d6e2ee0daae41425a69df736923c05c312844c6 | 8a8d3de59e9b14993ad3f19929aa147ecd689716 |
| `roadmap.md` | e97fe4b9ca72807c6a65d643fb64203156865091 | — |
| `supabase/community-drafts/20261220153013_mva_community_foundation.sql` | 41c18088b380e3d024abea21c57db2ff09c24930 | — |
| `supabase/community-drafts/20261220182055_mva_community_active_session.sql` | 2d0583cd1d57a902e9533c5b46fad5093832c19d | — |
| `supabase/community-drafts/20261220185500_mva_community_forum_author.sql` | 88184fb0a4a1bd4fead0b846da999ea3d359b03c | — |
| `supabase/community-drafts/forum-identity-guard-draft.sql` | 1d2925ecb09b72c880c1086e33660f3b28978ad4 | — |
| `supabase/forum_schema.sql` | 9414aca3685ccc1c2c3d978d918d28e340140781 | — |
| `supabase/migrations/202612030001_guard_mva_legacy_writes.sql` | 9674ab43e464476080278f80c0fbf8827703d14c | — |
| `supabase/migrations/202612080001_mva_restore_legacy_save.sql` | 6aaaa588aed36b4e395ab3585c5454ea82f620a8 | — |
| `tests/account-avatar-confirmation.test.js` | b8a089caa880995544f54f8a0d4ab89cc5d1babb | — |
| `tests/account-avatar-zoom-model.test.cjs` | 40eb95d5db0375ad0acaa2b4573464cfcd3c9a94 | — |
| `tests/account-avatar-zoom.test.cjs` | eaa16e4f70317fa7024df8a232167c01d88e345a | — |
| `tests/account-confirmations.test.js` | 53a74a9f0a9ca3f447cfbb0bf8b2e0ddd75cf9ef | — |
| `tests/account-stage-model.test.js` | 00d378515ef36271dc5e8e08d700cece8ba48fe4 | — |
| `tests/app-overview-counter.test.cjs` | b7f83bda0c9256b78370f269dbf2a3639c44ea3d | — |
| `tests/avatar-jpeg.test.js` | 71381bc275697e6269e43696a8adbe0096554c5e | — |
| `tests/backup-device-names.test.js` | 585a1d0cc055375afe97bf8101f28d61a41420af | — |
| `tests/cang-panels-offline-logo.test.js` | 2e1dba4a02c8fb82dec2a2dbfd9bb8a06c10f4c6 | — |
| `tests/cloud-auth-bound-recovery-test.html` | cafed5526b57711ce2cbdf840ac779c7a04eb7b0 | — |
| `tests/cloud-data-test.html` | dc290a741439c091872ef5a66d5143230ee0cb92 | — |
| `tests/cloud-encrypted-media-roundtrip.test.cjs` | a8a04fdcce5469c0b01b37b1c1abe3a4c013ffb5 | — |
| `tests/cloud-exit.test.cjs` | 738ddc257f88e25d07e062c217de798d434fbb64 | — |
| `tests/cloud-legacy-account-migration.html` | 3911d624e4af9f14648efa8febca488e9898b120 | — |
| `tests/cloud-legacy-account-preflight.html` | bbf6994287b0d226489c1508db9212c9e97424ed | — |
| `tests/cloud-legacy-first-migration-test.html` | b67e2e432b5245485bf961ffa983e1764637445d | — |
| `tests/cloud-legacy-rollback-crypto.test.js` | 5b0c66be927d7bb653ea27e47fc5488cf9ef8470 | — |
| `tests/cloud-live-readonly-audit.html` | 2e70c54da95f730bf123c8f4f727acc8dcda683e | — |
| `tests/cloud-photos-media-readonly-verification.html` | 8a19773f1b9b605b1cd2848c1e34f2f53a68611e | — |
| `tests/cloud-photos-readonly-diagnosis.html` | 2a2c9efc28c78bb1b9784cb5cf98f13095f7b62e | — |
| `tests/cloud-readonly-auth-access.html` | a965c0fcd14c7d63140cdd6a7db707a708a525e0 | — |
| `tests/cloud-recovery-code-readonly.html` | a90e707f7acffdb98d1afd4ba36b925f6f43c732 | — |
| `tests/cloud-recovery-store-test.html` | d0c93178f86e17b3921d8290338b2aec1449494a | — |
| `tests/cloud-release-session-guard.test.cjs` | 843e8cecf1c2d7e88893bd3df131e197ee5c5f6a | — |
| `tests/cloud-runtime-integration.test.js` | 531f2b03ec5ba02812c75ee6bee6ebb0a2e3a6b5 | — |
| `tests/cloud-runtime.html` | de246ba6164d5f231fca00597e4f062316144222 | — |
| `tests/cloud-save-coordinator-test.html` | bc1ecfaa54de5e4902961a6b254ccf4f0aef5d66 | — |
| `tests/cloud-save-pipeline-test.html` | 764d37b4f35d8471283740b8598a50da587a4d5f | — |
| `tests/cloud-transition-client.test.cjs` | 265763bce87afced1638be8d18f1d07a9bf537b0 | — |
| `tests/cloud-write-mode-proposal.test.cjs` | 2781a94cb2da09c5f0d95bd323716ab4a316534a | — |
| `tests/combined-preview.test.js` | bd99e08db32f1d3075763fe2d4a034af53fb85a7 | — |
| `tests/community-auth-storage-e2e.test.js` | 53095a0b3e583568852baaa74fa6f25bae197879 | — |
| `tests/community-general-release.test.js` | 9cf71cdd270d4f67c09f0fe0bf723c54875e3060 | — |
| `tests/community-http.test.py` | a269a2981cb3e78fb6e60be8b25e2270b3791750 | — |
| `tests/community-model.test.js` | bd3bb7264bba8d8de1af45e235a96bdeb162ab7a | — |
| `tests/community-operator-staging.test.js` | 6750703ef9bcc27620f7ed06ec98ea7989440bbd | — |
| `tests/community-operator-ui.test.js` | eb54ba6eed5adc18ea0c8c34d687c6c6a110ee63 | — |
| `tests/community-session-browser.test.js` | f56208c19e877fc206e5bf20c7b3d19ef58f50ae | — |
| `tests/community-session-live.test.js` | 519cbcd64bedf06c808dfa08483b3eca369cf45b | — |
| `tests/community-session-scope.test.py` | c9ad87986c83ab791741c76af917ab086042d5be | — |
| `tests/community-session-ui.test.js` | c00990c615897a8552824fd87dc9b03e7e9e7682 | — |
| `tests/community-staging-gate.test.js` | 79c988dec85552891f9afb289e43b3378b5d8aac | — |
| `tests/community-staging-page.test.js` | 65e94dfa44846e3bfdb25d4acb078fbdee925bbc | — |
| `tests/community-ui.test.js` | e6ad316cc7ae928476265312d9be8d943c9e13b6 | — |
| `tests/contact-cooldown.test.js` | 24d97f00c207698948521b1aad7d059a324c2591 | — |
| `tests/controlled-vaping-step12-model.test.js` | d7a4e5ba028b2e93caaaa1c16a23fd73b2ee068e | — |
| `tests/controlled-vaping-step12.test.js` | dd25f1e18b087cef26a44ecedee3fcc751c57e6f | — |
| `tests/controlled-vaping-step9.test.js` | e2c0beb691b9b66733ff20db97e2e13feeec6d9a | — |
| `tests/controlled-vaping-test.html` | 389d5ebc2df03fdc16ce8a72b2c05d96552e57c7 | — |
| `tests/diary-invite.test.js` | 4a9d86b6880caea1a5b7e3a0ed3ab55664d1b1c1 | — |
| `tests/education-model.test.js` | 1c2820c86bf8c1bab624b3adc9b77eae12a77d73 | — |
| `tests/education-ui.test.js` | 4888099ecebed2977cfe3b81f78d71e6d3fb988a | — |
| `tests/experience-reports-staging.sql` | a0f0d69d8257567db4d27085af4fa6c44cc70538 | — |
| `tests/experience-reports-ui.test.cjs` | 005fb2414fc1f375edc31b90bb9be84071e2a4cb | — |
| `tests/general-publication-model.test.cjs` | 235babeebbbe6aef0a638549d29d6b7b4fe31e03 | — |
| `tests/general-publication.test.cjs` | d671cb566a9a10de4c3d595a98091d24d99236a4 | — |
| `tests/inbox-preferences.test.cjs` | 0c211dc65f057edcc45ee7d383fafe157cee95e7 | — |
| `tests/info-counter.test.cjs` | ab7ffd090bc36ad5279e14d2189f9d35067c7244 | 8628cbdcf3eb37fad7853429af3fa9950f8c5ec6 |
| `tests/info-globe-link.test.cjs` | c911aebfe56b8f8a2a70f8b99628c63876085aa1 | — |
| `tests/invite-test.js` | 5905f3023f55bae02e107b135be15e4dca8bbe16 | — |
| `tests/legal-release.test.cjs` | 7dc6453bdb437d5f706918ba9bda4026a5915b43 | — |
| `tests/liquid-course-ui.test.js` | ae0119953e2aea4b86f955d09efffaed4431c2d1 | — |
| `tests/liquid-learning.test.js` | 15f30aa297491e23855deb44d30c46cb432be33e | — |
| `tests/media-recovery.test.cjs` | bdacb23548ab3b3269d872934f0d2105b6979d1c | — |
| `tests/mva-crypto-adapters.test.js` | 51452fc1d21a71ff23a30a4d837f25a6ad39a83b | — |
| `tests/navigation-icons.test.cjs` | 8caca3ae0e1d43110d4201121238afaf2dc74619 | — |
| `tests/nicotine-course.test.js` | c2347a9b1d087b2ca39a3796dd60e379fa515f88 | — |
| `tests/normal-preview-community.test.js` | f24e285efb8ca20f7899a93c658d72f691780e5f | — |
| `tests/official-mailbox.test.cjs` | d2d780c3908bd1ad582c8ba799e34e088cbb67da | — |
| `tests/private-reports.test.cjs` | 9f04e4b32ae3b7567af2b66efde04ead8b7405d2 | — |
| `tests/qa-recovery.test.js` | bf5ac6961ec20fbfc00d6bcd8dff7d1646356946 | — |
| `tests/settings-ui.test.js` | eaea83accc68fc7976caf9791397289e354bb421 | — |
| `tests/sql/mva-community-ci-storage.sql` | 5264d7d7d7dcabef85c7744b2acf17524247186e | — |
| `tests/sql/mva-community-foundation.test.sql` | e3ffb06c456e34995d14313301cc1f200b9b4ace | — |
| `tests/sql/mva-legacy-rollback.test.sql` | b46c4451f98549a59feda4ca7cf902ada08ba503 | — |
| `tests/sql/mva-legacy-write-guard-setup.sql` | 9a8cca3d32211963b1c3554957035ca676d44ab0 | — |
| `tests/sql/mva-legacy-write-guard.test.sql` | 8ad91b90e0486dc184d1711a426391ef6656fe15 | — |
| `tests/sql/mva-write-data.test.sql` | 4b36c4329a8ce2ab29389ae0111b8fc7aa22f366 | — |
| `tests/storage-simulation.test.cjs` | 1fd7601027ae5b2ea9ba1f0e9c1e7e8cda5d4817 | — |

