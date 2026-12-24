# Alpha 1.4.1 – Produktions-Übernahmeplan (24.12.2026)

**GESPERRTER Review, kein Produktionspaket und kein Kopierauftrag.** 296 eindeutige Dateipfade des vollständigen Git-Tree-Vergleichs. Die aufgeführten SHA-Werte sind Blob-SHAs; nach einer Änderung erneut abgleichen. Dateien mit gleicher SHA müssen nicht übertragen werden. Die Auswahl ist eine technische Arbeitsliste, nicht die fachliche Freigabe. Kein Einsatz von Preview-Testseiten, Backend-SQL oder Gegenständen aus QA als Release-Assets.

- Preview-App: `92caaea111f910c872fdb3406391fa170dddfc1a`
- Produktion: `2cd9fe435f99ec64b857d81ec72ddfea173abde9`
- 34 direkte JS/CSS-Abhängigkeiten im vorgeschlagenen Shell-Review nach Ausschluss des Preview-Counters sind vorhanden. Diese Liste wurde lokal am vollständigen Preview-Quellstand geprüft, nicht auf einer produktiven Website installiert.
- Produktions-Shell: bestehendes Google-Verifizierungs-Meta, App-noindex und Registrierungssperre bewahren. Cloud-Konfiguration / öffentlicher Info-Counter, SEO, Sitemap, Logo und Kontaktfunktion aus Produktion beibehalten; keine pauschale Überschreibung.
- Kategorie A: explizite Integration; B/C/D: Freigabeblocker, nicht unverändert kopieren. E/F: Kandidat, erst nach fachlicher Funktions- bzw. Rechteprüfung freigeben. G: Produktion behalten. H: kein Transfer als Teil dieser App – Testdateien/SQL/Preview-Konfiguration/Entwürfe ggf. separat betrachten.
- Produktions-Cloud: drei Konten haben Preview-Marker=true und Legacy-Sperrmarker=false und jeweils vollständige Legacy- und Gruppenstände. Derzeit lassen die installierten Trigger beide Schreibwege für diese Kombination zu. Zwei weitere Konten haben beide Marker true und vollständige Gruppen; die bestehende Produktions-Shell kann den Gruppenruntime nicht benutzen. Kein automatischer Zeitstempelvergleich, keine Markeränderung, kein Zusammenführen oder Überschreiben.
- Migrations-Gate: beide Zustände und Referenzen je Konto mit eigener bestätigter Sitzung lesend sichern; Identität, Gruppenrevisionen, vollständige Medien und Entschlüsselbarkeit nachweisen. Unterschiede vom Betreiber/jeweiligen Konto entscheiden lassen. Erst danach die exklusiven Schreibmodi und atomare Übergänge nach Freigabe aktivieren; getrennte Produktion-Runtime-Erlaubnis und aktualisierte Clients testen, zunächst nur Pilot. Inkonsistente Konten müssen vor jeder Umschaltung bewusst geklärt sein.
- Rechtsdokumente, DE/EN/FR-Fassungen und Versions-/Bestätigungslogik zusammen freigeben; der lokale Shell-Test ist kein rechtlicher Freigabenachweis.
- Die Produktions-Registrierung bleibt gesperrt. Kein produktives Deployment im Review.

## Prüfbare Shell-Abhängigkeiten (34)
- `style.css`
- `community.css`
- `controlled-vaping-step9.css`
- `controlled-vaping-step12.css`
- `private-reports.css`
- `account-confirmations.css`
- `account-avatar.css`
- `cloud-config.js`
- `locales.js`
- `i18n.js`
- `liquid-learning.js`
- `academy-courses.js`
- `education-foundations.js`
- `cannabis-law-course.js`
- `cloud-media.js`
- `cloud-media-migration.js`
- `cloud-data.js`
- `cloud-migration.js`
- `cloud-migration-codec.js`
- `controlled-vaping-utils.js`
- `cloud-media-resolver.js`
- `cloud-recovery-store.js`
- `community.js`
- `account-avatar.js`
- `community-account.js`
- `community-app.js`
- `controlled-vaping-step9.js`
- `controlled-vaping-step12.js`
- `private-reports.js`
- `legal-translations.js`
- `app-legal.js`
- `app.js`
- `help.js`
- `registration-release-gate.js`

## Vollständige Klassifizierung (296 Pfade)

### A. Merge required (5)

| Pfad | Preview-Blob | Produktions-Blob | Behandlung |
|---|---|---|---|
| `app.js` | `82946c203cd448909cc6a66bf156a970c337c690` | `5f107c0fa2d3bfee315c608daa920460d04a9a81` | App-Integration, nicht blind ersetzen |
| `help.js` | `c9896643fd44affeb96a2bff0ae872d4beaf9df5` | `9a5ecd3602a1a593ccf1c507b0b45669978554ad` | App-Integration, nicht blind ersetzen |
| `i18n.js` | `a78a6e34f67b41c2f13a2ff0f795f9cedc534eb3` | `64252495daff309d6ba1a4793da7c85dc492ffda` | App-Integration, nicht blind ersetzen |
| `index.html` | `4cd927ca9e9fb380fd615c2980ff4171129c7c3d` | `2ad14566482a68113305d2e5f0665dc466722009` | App-Integration, nicht blind ersetzen |
| `style.css` | `5d13fcb8859ef682e3c2879b6d0bc352af861a6c` | `461191a8168d53e89ddf93ca82de21f5aea6ed55` | App-Integration, nicht blind ersetzen |

### B. Legal release gate (7)

| Pfad | Preview-Blob | Produktions-Blob | Behandlung |
|---|---|---|---|
| `account-confirmations.css` | `7196e56d33f1549cd90f834c0f02df81b4bc595e` | `—` | Dokumentversionen, Übersetzungen und Bestätigung gemeinsam prüfen |
| `agb.html` | `6d49f66b96c8bfe29e57e309967b91a68c93df6b` | `2fd47ad3fd6ed8a0a2d3db5d51191cedbcdc0347` | Dokumentversionen, Übersetzungen und Bestätigung gemeinsam prüfen |
| `app-legal.js` | `77f738e4089a915d116bc6d02ef276a7179c453e` | `—` | Dokumentversionen, Übersetzungen und Bestätigung gemeinsam prüfen |
| `datenschutz.html` | `a51d8bbceaf18dfadce7b0c1b37096d99bcd3b4b` | `ef907fed26d467e54ddc02e2a557dc6ca04e00f1` | Dokumentversionen, Übersetzungen und Bestätigung gemeinsam prüfen |
| `datensicherheit.html` | `9dbcc9c4d78a37f0feeab7a900db4389ddd85ef4` | `3a35676e8a01716515c9e1d1f8979b5178f102a1` | Dokumentversionen, Übersetzungen und Bestätigung gemeinsam prüfen |
| `impressum.html` | `0f924d790677598310fd5e97d71d6ebe9abcdc81` | `c14d7086625342be2178edec2ab3397ce324be4a` | Dokumentversionen, Übersetzungen und Bestätigung gemeinsam prüfen |
| `legal-translations.js` | `95bc4fe2c2cdb2e7ce2ad1d4faca4902f4a03139` | `—` | Dokumentversionen, Übersetzungen und Bestätigung gemeinsam prüfen |

### C. Cloud release gate (7)

| Pfad | Preview-Blob | Produktions-Blob | Behandlung |
|---|---|---|---|
| `cloud-data.js` | `dcaecfc0eaade99abebbfc69a5b3708d789f84d9` | `—` | Gruppen-/Legacy-Kompatibilität, Runtime und Rückweg |
| `cloud-media-migration.js` | `e7a47d34fe5cad40cf5504259e8237f7068df45c` | `—` | Gruppen-/Legacy-Kompatibilität, Runtime und Rückweg |
| `cloud-media-resolver.js` | `a13fda14576dcf17d2d1ead91fc9f41f3e617774` | `—` | Gruppen-/Legacy-Kompatibilität, Runtime und Rückweg |
| `cloud-media.js` | `ed7674226dd7d4635b67d0420a4383f327bd6078` | `—` | Gruppen-/Legacy-Kompatibilität, Runtime und Rückweg |
| `cloud-migration-codec.js` | `236d83af344900d71be8af1c3f76f1c52ccc2d15` | `—` | Gruppen-/Legacy-Kompatibilität, Runtime und Rückweg |
| `cloud-migration.js` | `1fff16cb86b6c8bd894e34893d1b0da1bb4a164f` | `—` | Gruppen-/Legacy-Kompatibilität, Runtime und Rückweg |
| `cloud-recovery-store.js` | `c433325b2a548a2e03cadf71987d0dc845829339` | `—` | Gruppen-/Legacy-Kompatibilität, Runtime und Rückweg |

### D. Pilot dependency (6)

| Pfad | Preview-Blob | Produktions-Blob | Behandlung |
|---|---|---|---|
| `account-avatar.css` | `8a12475ef1bb557bb3f9d9cc8b5dbaab822dc222` | `—` | Nur nötige Abhängigkeit; Produktionspostfach nicht freischalten |
| `account-avatar.js` | `faffeb6588b77c71f6e76eddc641eb7ef56ed5ab` | `—` | Nur nötige Abhängigkeit; Produktionspostfach nicht freischalten |
| `community-account.js` | `2e8006191156ad5f652589ffc2bb51137f2a804c` | `—` | Nur nötige Abhängigkeit; Produktionspostfach nicht freischalten |
| `community-app.js` | `b774c80faf06213527ea94d1bcf49ecd0ec9d5cc` | `—` | Nur nötige Abhängigkeit; Produktionspostfach nicht freischalten |
| `community.css` | `735b5f6d1df0e7f5db62ea43c19c9fc89679e037` | `—` | Nur nötige Abhängigkeit; Produktionspostfach nicht freischalten |
| `community.js` | `a02d93d7f8bfcefceab18b677cc60fab0ec8d84d` | `—` | Nur nötige Abhängigkeit; Produktionspostfach nicht freischalten |

### E. Candidate copy (15)

| Pfad | Preview-Blob | Produktions-Blob | Behandlung |
|---|---|---|---|
| `academy-courses.js` | `d786ddc4fcd6137b611e1b4cad79794672e94022` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `cannabis-law-course.js` | `7bfc6e49e140454243e49d0dfce7deca03db7310` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `controlled-vaping-step12.css` | `56916e98c46bf9a3e22684fc316abf95fcf2f744` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `controlled-vaping-step12.js` | `5d910b1914a622bcaa39a93e9e4ee121ced63591` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `controlled-vaping-step9.css` | `a128cc8a53e9d85f0c35e0e3aea650dace9c6dcd` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `controlled-vaping-step9.js` | `fbe9926f97ddb0185332e50acab4cb530168c000` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `controlled-vaping-utils.js` | `0f95d331d657b3c4bb7693490f962e5dde13e2bf` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `education-foundations.js` | `25d55bd95f9560b74a268d09142f0266e1044001` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `liquid-learning.js` | `39f07be8bdff3ae39a2236917e0da0e57e3b39c2` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `locales.js` | `d59134f7342d6e48095a927d0bc97bf194d1ab80` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `private-reports.css` | `76f235273ddc9ba8cc574b69e258c1a2984ba377` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `private-reports.js` | `6a436ffc2bb28b0b872328e97cb910b3667bd4c9` | `—` | Funktions- und Integrationsprüfung vor Übernahme |
| `websitecang/Tafel1.html` | `b868d4fd09e57807ecdeb5f3ba6880b0805399e1` | `3e849b6ebf51fe75ff97d5e41ab3fe5567b72720` | Geprüfte Tafelnavigation; getrennt portieren |
| `websitecang/Tafel13.html` | `5f2d51ebb73f017198b8258b0f99c82264e88586` | `c47434c94fa1c0a8c64420ffee44339928551be4` | Geprüfte Tafelnavigation; getrennt portieren |
| `websitecang/Tafel18.html` | `244821ade91795c136260ceebf66b014c191136d` | `51b2502e7884c4b94eb40f90c65679ce4e274e36` | Geprüfte Tafelnavigation; getrennt portieren |

### F. Asset approval (26)

| Pfad | Preview-Blob | Produktions-Blob | Behandlung |
|---|---|---|---|
| `Bilder/adventure-nav.webp` | `205413e34ea40a2ba16fe5efd1b3c9144e073c99` | `—` | Grafikpfad, Recht und Inhalt prüfen |
| `Bilder/education-howto/01-orientierung.jpg` | `0ee53289e5fa3fca3e751761c5441c8f7bfa3af8` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/02-anmeldung-einstellungen.jpg` | `2fdc0e17ebebc158e0f417756bcc872c51e6b31d` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/02-anmeldung-formular.jpg` | `ce85eeec71a64ee5526c3af0c38f8c0022ef240a` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/03-speicherort.jpg` | `f6ff41362021a3ff72b98458753a04f3b43d40c9` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/04-neuer-eintrag.jpg` | `0de920a75fca3a48e7d8462cc0174c950cea7301` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/05-eintrag-bearbeiten.jpg` | `193087998203557d22dff36de0b9429238e22066` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/06-wochenuebersicht.jpg` | `d0cbff31374a372814db001f4e3b05f8f0209ab9` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/07-geraet.jpg` | `53d8c870364247a585a260364d11c7c8ae79032b` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/08-sammlung-formular.jpg` | `6272d3589f0dbbbb0c4ca359776dff1aefbe8515` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/08-sammlung.jpg` | `7f72549015c92b5fa9c47eb7b85e6772d185246e` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/09-fotogalerie.jpg` | `383987475331b598d4093d1ab83becbf9e8fcf4b` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/10-kontrolliert.jpg` | `a6af2b13eec5c6247caf07758581804924c37d28` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/11-education.jpg` | `d506322f15b9a94244fef775caaf43192321ede8` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/12-adventure.jpg` | `3b36be7f6c2168f83c37005dba3a47ca78d22112` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/13-design.jpg` | `31be4c5b29af840e16aec4eb5dbc02730447efea` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/13-kategorien.jpg` | `052bb4dc7e4d3ceb59087e4b4aa3196abe4af74d` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/13-sprache-design.jpg` | `4764c1dc322dcfe1b1663284582e1856e0d60194` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/14-json-export.jpg` | `47e30996b3fd82eade8e661d8e6640fb6658aaee` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/14-json-import.jpg` | `ccbf7ea9d8dfd21f36a17b843a2deb42bc8d1b25` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/15-druck-pdf.jpg` | `560cf601eaac68b1f4d63f2bb4a9f152388e79c1` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/education-howto/16-hilfe.jpg` | `185188b5a19b2e0f26e3396aaec620c380cd1bd7` | `—` | Screenshot auf private Daten/Freigabe prüfen |
| `Bilder/links-backup-nav.webp` | `bd7361d9f377568b00fc536c7a19cbffe0333837` | `—` | Grafikpfad, Recht und Inhalt prüfen |
| `Bilder/mva-education-logo.webp` | `fd8e05f253e9d136ef21566c9b20941e6dfdd85a` | `—` | Grafikpfad, Recht und Inhalt prüfen |
| `Bilder/personal-nav.webp` | `984758d1b8d8c3b7479b227ce4307ec59b6c2d35` | `—` | Grafikpfad, Recht und Inhalt prüfen |
| `downloads/kleingedruckte-hanfmarkt-originalfolien.pdf` | `77a15a7b71d6125240f423dd50d6f62b897147bf` | `—` | Verlinkte Originalfolien, Rechte/Freigabe prüfen |

### G. Keep production (43)

| Pfad | Preview-Blob | Produktions-Blob | Behandlung |
|---|---|---|---|
| `Bilder/.gitkeep` | `8b137891791fe96927ad78e64b0aad7bded08bdc` | `8b137891791fe96927ad78e64b0aad7bded08bdc` | Live-Stand bewahren; keine automatische Übernahme |
| `Bilder/DHV_logo.jpg` | `779f1692f71ed4d84d9462ff42c89292fa50c04d` | `779f1692f71ed4d84d9462ff42c89292fa50c04d` | Live-Stand bewahren; keine automatische Übernahme |
| `Bilder/flag-de.svg` | `94683f029107437f45b8a74ac5177970f7e7d814` | `94683f029107437f45b8a74ac5177970f7e7d814` | Live-Stand bewahren; keine automatische Übernahme |
| `Bilder/flag-gb.svg` | `a84436a21f1581af2475dfce07410eff9b25c3ce` | `a84436a21f1581af2475dfce07410eff9b25c3ce` | Live-Stand bewahren; keine automatische Übernahme |
| `Bilder/logo.png` | `—` | `bca19c12c6ece3e8b9a3987d639add65c36a979f` | Live-Stand bewahren; keine automatische Übernahme |
| `Bilder/vaanimat.gif` | `5f3bdcfe97b4d9f5e422299d1eada3ae984bb4ed` | `5f3bdcfe97b4d9f5e422299d1eada3ae984bb4ed` | Live-Stand bewahren; keine automatische Übernahme |
| `CHANGELOG.md` | `76b2c7833b6aa544dd859736acdb65f14001597b` | `9253c519ee4d70200d6a58d0cf2d47391e03d788` | Live-Stand bewahren; keine automatische Übernahme |
| `LICENSE` | `307e21b92406a7d633f6f9daebc3909a4a795dd2` | `307e21b92406a7d633f6f9daebc3909a4a795dd2` | Live-Stand bewahren; keine automatische Übernahme |
| `README.md` | `4d6e2ee0daae41425a69df736923c05c312844c6` | `8a8d3de59e9b14993ad3f19929aa147ecd689716` | Live-Stand bewahren; keine automatische Übernahme |
| `ROADMAP.md` | `—` | `4a60fa6663495ac209d7dbe6a951d2950fee22da` | Live-Stand bewahren; keine automatische Übernahme |
| `THIRD_PARTY_NOTICES.md` | `7a2895f4071ae74141f3ac49d7303a0560a9e395` | `7a2895f4071ae74141f3ac49d7303a0560a9e395` | Live-Stand bewahren; keine automatische Übernahme |
| `cloud-config.js` | `af2de41bc9d20a206d3fe5eb1eb3c3b639a9ae78` | `af2de41bc9d20a206d3fe5eb1eb3c3b639a9ae78` | Live-Stand bewahren; keine automatische Übernahme |
| `cloud-setup.md` | `b02b4d7c31e401d826b570fb5af6abaa3f423225` | `827efe361d20435ff81bf304a0e0d7853343b3d3` | Live-Stand bewahren; keine automatische Übernahme |
| `contact-admin-v2.js` | `6fcce339cb0939d507d0a35703041fa53ae4966d` | `8d15f7e70a5d3209dbd1c626ed0623cafb4d100f` | Live-Stand bewahren; keine automatische Übernahme |
| `contact-admin.html` | `4ed845cb010f199b88cb16dc9aede5660a3ee0b0` | `94d7985d2c108681b62fe3a05dc51fa7c23a2cf0` | Live-Stand bewahren; keine automatische Übernahme |
| `contact-form.js` | `—` | `32fd2e75bfb89d8d7d1a36ea35846bc53d7a0b67` | Live-Stand bewahren; keine automatische Übernahme |
| `contact.html` | `591a99821dccf4d4650cf3205ead4b19c5523f19` | `1b967fd69abae299dc93cb7ec2831c6816defc3b` | Live-Stand bewahren; keine automatische Übernahme |
| `info-counter.js` | `610c403f6a24c25c2a8c6437ffd7b8e423668c05` | `c0f94aece8383f1ca37503dd941712a0016ae66f` | Live-Stand bewahren; keine automatische Übernahme |
| `info-i18n.js` | `0177f4132277abda8a596d286be806d10674f82c` | `1559683e9475de4c3b786faf4f9dac1337f9b8aa` | Live-Stand bewahren; keine automatische Übernahme |
| `info.css` | `6e03456e8eb0f2af63e317a5f7c1799ecf56d664` | `6e03456e8eb0f2af63e317a5f7c1799ecf56d664` | Live-Stand bewahren; keine automatische Übernahme |
| `info.html` | `9c65e4c61674c7037d7485f5b369b3f1fc5d4799` | `ff2858d8ccae33c2638c4fb7cbbd3ec0a541066f` | Live-Stand bewahren; keine automatische Übernahme |
| `registration-release-gate.js` | `5d136105c02d461d9376576f08dd787dfa6d7e30` | `5d136105c02d461d9376576f08dd787dfa6d7e30` | Live-Stand bewahren; keine automatische Übernahme |
| `sitemap.xml` | `—` | `77bdb4d49d519c3230bb2111bed720808876f7c2` | Live-Stand bewahren; keine automatische Übernahme |
| `supabase/functions/mva-info-counter/index.ts` | `—` | `65a7cc4547f9e6b0adc2297e45a68bdd946281cf` | Live-Stand bewahren; keine automatische Übernahme |
| `supabase/migrations/20261221104350_mva_info_counter.sql` | `—` | `3d5a0d4e65ddaace3f51f65cec2b4690a3b6b7b6` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Index.html` | `d48bf06602f24015e03a7df9b3399ea4db0f1893` | `d48bf06602f24015e03a7df9b3399ea4db0f1893` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Start.html` | `d48bf06602f24015e03a7df9b3399ea4db0f1893` | `d48bf06602f24015e03a7df9b3399ea4db0f1893` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel10.html` | `02541fdfa556cce7762ed4f9adc13972f18a9e19` | `02541fdfa556cce7762ed4f9adc13972f18a9e19` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel11.html` | `42f9d248b0633c722b22d945cf06a29b0367aa4c` | `42f9d248b0633c722b22d945cf06a29b0367aa4c` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel12.html` | `5da9ad579dce6a9d1aa37ab2d479b2208b5ed021` | `5da9ad579dce6a9d1aa37ab2d479b2208b5ed021` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel14.html` | `14881d3fb78ea0d9cbc44261f7aed0262fea1c66` | `14881d3fb78ea0d9cbc44261f7aed0262fea1c66` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel15.html` | `ef59b05d866a26866bf1cea3ca9cf0be665a4b37` | `ef59b05d866a26866bf1cea3ca9cf0be665a4b37` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel16.html` | `4c158274a653df1ca75890b3c307c7ece1948599` | `4c158274a653df1ca75890b3c307c7ece1948599` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel17.html` | `7cd3e81a80e11f612c9b9d6d26e1a8b94eed0406` | `7cd3e81a80e11f612c9b9d6d26e1a8b94eed0406` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel2.html` | `851fb6154e1998a16042feb42e33d0e8ada6e4b1` | `851fb6154e1998a16042feb42e33d0e8ada6e4b1` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel3.html` | `64a4b7545e55f7b7bf81a2e8b654769a32504f00` | `64a4b7545e55f7b7bf81a2e8b654769a32504f00` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel4.html` | `fc526b8db7f5a0e64ca045db5f93e2cc8405cffa` | `fc526b8db7f5a0e64ca045db5f93e2cc8405cffa` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel5.html` | `b11beb3f631ae254067b564c509c38f93761de24` | `b11beb3f631ae254067b564c509c38f93761de24` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel6.html` | `51f8ef9c62641c420387b6eda307f7c1d24da9f3` | `51f8ef9c62641c420387b6eda307f7c1d24da9f3` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel7.html` | `1d19e9a7b2b9f7e7526360a63836ef408f1f0285` | `1d19e9a7b2b9f7e7526360a63836ef408f1f0285` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel8.html` | `17fbb31d421c89c7c56067b7e9b37964285af7c0` | `17fbb31d421c89c7c56067b7e9b37964285af7c0` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Tafel9.html` | `85b490c4fd2496c61699d4108f35acf09f41393e` | `85b490c4fd2496c61699d4108f35acf09f41393e` | Live-Stand bewahren; keine automatische Übernahme |
| `websitecang/Test.txt` | `8b137891791fe96927ad78e64b0aad7bded08bdc` | `8b137891791fe96927ad78e64b0aad7bded08bdc` | Live-Stand bewahren; keine automatische Übernahme |

### H. Exclude from app transfer (187)

| Pfad | Preview-Blob | Produktions-Blob | Behandlung |
|---|---|---|---|
| `.github/workflows/app-overview-counter.yml` | `8c1c384e4b792459e21b7f85af9fb8233fafe1d2` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `.github/workflows/cloud-data-tests.yml` | `c99d4d247744f2d2d24795e3a6abdcfaeafe640c` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `.github/workflows/cloud-release-session-guard.yml` | `33f623fbe091a57d4f55ab2fe4fa919629ecc2d3` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `.github/workflows/community-auth-storage-e2e.yml` | `ad4a6be89a7ffc4f4b3e7d26dcceabc0825b7540` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `.github/workflows/community-operator-staging.yml` | `e156288a291c2abf43638846457c512d52d00ada` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `.github/workflows/community-staging-page.yml` | `dda1c2d3bc8b11a70340f45b6fce27a5545e43e3` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `.github/workflows/experience-reports-staging.yml` | `471f399e251a6669caa68997fee4f94e98a7bdb6` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `.github/workflows/private-reports.yml` | `510b80c2f079f6aab430b1d0736ab65d766872de` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `account-stage/avatar.js` | `5b2b8e24cf5f8820f413a8f7cdcdbd85584ba505` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `account-stage/index.html` | `94a0cbb27d9caef95c3c2875745818e72d6863a1` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `account-stage/stage.css` | `82f38af9d83f23801d6551817d6a2f0b6fccbfa3` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `account-stage/stage.js` | `5a00d009f4f176a0401f4504f25341b84de1c4b6` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `app-overview-counter.css` | `29b6e2fa115ae77e5077edd1225872c70fe944eb` | `—` | Preview-Counter; Produktion getrennt |
| `app-overview-counter.js` | `b2b0b4716f0e7f73ddaef0c90adb7ccc39622b7a` | `—` | Preview-Counter; Produktion getrennt |
| `cloud-auth-bound-recovery.js` | `b39c7ae827a495f8e02e9a4d713704f1be9a947a` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `cloud-legacy-account-migration-plan.md` | `8574358f58a56cf5190b7b808d3a8c8464b3f6c1` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `cloud-legacy-first-migration.js` | `a41ce8028bf78e49d8120688b292d1acd20c8bdc` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `cloud-media-storage-plan.md` | `ab330e2ee4142672571f5493429d9d5ddc781f7c` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `cloud-readonly-access.js` | `57bb897fae01a12ba491509895aea7340f3601c3` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `cloud-save-coordinator.js` | `14caf45a3d166586c5ef0dfa7b6684a9ac9e1569` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `cloud-save-pipeline.js` | `46c525d2c22f1e54ba319847ca53c116b28eb95a` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `cloud-sync-preflight.js` | `02f4bb021555c71a12818642b46fd7dfdd94a8ba` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `community-preview.html` | `c5f04c9099677fca5e7c3fd370bfc7892a86433a` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `community-preview.js` | `ecacdaac63d2d2002ed1921fd9137065a0b93dbc` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `community-staging/avatar.css` | `da86203791c47bdeef44f8c0fc9c4bdc066e4bac` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `community-staging/avatar.js` | `1c6bf192a8e4deaa6190378735b0b0018d7d7a67` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `community-staging/index.html` | `f2dbab0b84b07c3dbb400407629854ca0c7c5c55` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `community-staging/staging.css` | `22fd8c0d5c96ae9a2e97a647a26b150ed6e1cffe` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `community-staging/staging.js` | `496424b0657660163ce9b2a27320f6e61c5d27e9` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `contact-admin.js` | `641d3303d5f4e0448064057bcfdefd820eea9a59` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `contact-config.js` | `b16e454056087d00568aec514ffafe0c8cec9cd9` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `contact-form-test.html` | `cf4b0bbe57ec86fc4c45217659616bb5538fca09` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `contact-inbox-demo.html` | `ced39e9433fc0ea29ad51224ab0746de2363e1ed` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `diary-invite-test.html` | `b72b76a3fde3a4dae3641af61df398c4b42596bf` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `diary-invite-test.js` | `ec1be59d8cf79c9852e020cd7f650958929e9c21` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `docs/cloud-production-rollout-1.4.1.md` | `2e638f6009d84751f1b4595bddac26abbe3f1ca7` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/cloud-write-mode-proposal-2026-12-23.md` | `4a9c44cc1898620c9607dcdd4a4b709eee86194f` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-app-logout.md` | `bef1bc6b9f1e7d234207a01965510bfb9f4e5843` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-auth-storage-e2e.md` | `6762843d8027c2623bd9e593047a5c80cda0be4b` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-datenbank-stand.md` | `1f97f455089d3950fde089f23460aa22f0a22bfd` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-forum-identity-staging.md` | `d4f7d658db0b0045b02e3e1773fa8ce4c24f2db6` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-forum-mobile-offline.md` | `6c206d9db4007ad73d550a2593f88be81e37ddd0` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-http-test.md` | `cf2ae5c479b4d538dbfa7b0eca09db198e2aa13b` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-nachrichten-konzept.md` | `b9dafe1ed5d3413b5efe8d8c27535a9e61110bac` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-operator-staging.md` | `e40d3d97550d7c38d08cfcf5834ccdcf0830496a` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-preview-rollout.md` | `6898bccefaac8db186cfd23ccdb73cbcdc4e63ea` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-session-security.md` | `186268852e597f6423f196f6e794a40528647ba4` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-staging-page.md` | `764a579ebdc3994ae10b1b40e36f860287e85572` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/community-ui-preview.md` | `86a8e8122904e64e5eb6d4964ae77471f0b32e67` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/experience-reports-staging.md` | `7edcbd7122e4456b43df4e31ff64358724b67519` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/legacy-account-first-migration-runbook.md` | `c7e2e67b2beeeb26824d45bef90dd62dca870639` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/release-candidate-1.4.1.md` | `0f89824f4c5d117d2a056a84e9887d1e39005682` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/release-file-inventory-2026-12-23.md` | `76a521d5a1843f228cf26112be9b9509de3e1818` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `docs/seo-release-1.4.1.md` | `721640b6ff8eba4097216bf0d1b9640b9ab29443` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `email-templates/README.md` | `f724c5e393abc25ad33430e78720a386c5de2834` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `email-templates/master-template.html` | `5e9c9437f4e76a0a45020a13dafdc7b098f4b1b3` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `email-templates/supabase/email-change.html` | `fd1b4a0e92b976199f1ea57f391f79e94c3a968e` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `email-templates/supabase/email-change.txt` | `fa64bdfa1616e56439eb58c5bf6249f3913a3118` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `email-templates/supabase/password-reset.html` | `7451aa3116fbd5a7aa1a8043432300a16caecbdd` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `email-templates/supabase/password-reset.txt` | `d58974dfaea4138908dbd997994315f817b5b12d` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `email-templates/supabase/signup-confirmation.html` | `7dbf6a427a6277934c849a00fd688ddd86d7e083` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `email-templates/supabase/signup-confirmation.txt` | `cb6a4598a1b279f20f3442c02c41f66faf34990f` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `guestbook-setup.sql` | `c3abf9e875f501b929d95a1b451247da8a313771` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `invite-test/index.html` | `c7f4b1a1ca97e75736df751ec222e4b70406ec82` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `invite-test/test.css` | `8d120fdc1a021fe2ca0d16c01f14fd6a5a7b108c` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `invite-test/test.js` | `6fc2e90c699dadc64e9912ac4523ca147a8ca5d7` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `media/mva-neujahrsvorsaetze-poster.jpg` | `6bda3ea77caebb57435d6d9929708a069bc46f56` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `media/mva-neujahrsvorsaetze.mp4` | `cf0d2c035a407363b90f2c4c85d0e7ec58fc7e46` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `operator-staging/index.html` | `2731e7a3882ed869c647a7933d191ecff12d58f0` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `operator-staging/operator-ui.js` | `04193128161348d9c96acac58f18398e059939cc` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `operator-staging/operator.css` | `a301244a147c4037695bbe7191f98dbc262b80a5` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `operator-staging/staging.js` | `5a3f70a889757e9da52298a9d10d76d9571cdf4a` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `plant-catalog.js` | `620f97eb0b250f7134c9a8f2f8fb265fea7dbfc7` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `postfach-demo.html` | `feeb7ac532a2ed19b9f06ccc53023a605ca59499` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `reports-staging/index.html` | `3ad475e1997c39ddde226e63d18741162a550bf7` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `reports-staging/reports.css` | `84d29737781b9ab4956db5d289ab6fa95321ecf4` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `reports-staging/reports.js` | `aa8042b563a36768de593e6c4cf5571e338a69a0` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `reports-staging/staging.js` | `dbe6d41c0d06c2025c0a8b9606d87314963800ab` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `review/cloud-release/activate-groups-review.sql` | `4103c99765004ee07695cb64615250c429024e4e` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/activate-groups-rollback-test.sql` | `33a8553ea80963a95ed6d5d5063f377f6fd59b94` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/atomic-transition-temp-test.sql` | `36415e53c25dcfb56b6cde61050bb759ce0d5d50` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/batch-canonical-order.sql` | `50251d5ae4ebc8645e3e30f8f8215340990dbcb3` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/exclusive-write-guards-nowait-cascade.sql` | `bed04471950e43635d140c46d3467af64d3960a2` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/exclusive-write-guards-nowait.sql` | `40ef063efa514df4d0dc65fd94469edbcbf87b73` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/exclusive-write-guards-temp-test.sql` | `c36581dcb76cc555f6aed671f0b3981f1f39015a` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/exclusive-write-guards.sql` | `8516cb173c6fd907bc5eba9d4036ae3b2b4180e5` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/guard-cascade-integration-rollback-test.sql` | `339ea051dcb63b45538fd806243e94486d21b369` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/owner-session-rls-fixture.sql` | `d9bb5a4751b1707ab1cf5951c72fb2fb1a3c4e38` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/restore-groups-review.sql` | `fa9c1a8097e8d838cdc3e1fb5e84deb504d4aa7e` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/restore-groups-rollback-test.sql` | `f3c0eb9662137a8fdccc0b9e13cb685aefcac6df` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/rpc-write-cascade-rollback-test.sql` | `a4354c5daa01f8b3fe3647269a728df58f1edfe7` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/storage-live-test.cjs` | `0ea095647f35b23287d39d466382d17d3195a285` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/storage-test-policies.sql` | `bf46ba4bcbff330850eb5000a776a53d53254e2c` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/cloud-release/transition-parallel-fixture-test.sql` | `156cd7cfc099aa0fdb65b442036217fcf1771a43` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/community-preview/candidate.sql` | `1427d11891461fa22e84154d82fc1739fc17e2df` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/community-preview/contact-cooldown.sql` | `1859a3e741e7e8752ae40da189763b1ceb967f01` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/community-preview/diary-separation-rollback.sql` | `1aad0902cf0f9a444fffebb26e1def035d9f63ef` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/community-preview/qa-diary-preflight.sql` | `563f227b16af329c530610041ddd7909bc35492c` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/community-preview/qa-diary.sql` | `e25018ba0984d84718ac165f2f563181245996f3` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `review/community-preview/test-rollback.sql` | `fdd1a6ebb0dcd45dbb0453d095f2e898b72c0459` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `roadmap.md` | `2eae157999bd80c36481fd1b6a67d3e85a5034d8` | `—` | Nicht direkt in freigegebener App-Shell enthalten; gesondert beurteilen |
| `supabase/community-drafts/20261220153013_mva_community_foundation.sql` | `41c18088b380e3d024abea21c57db2ff09c24930` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/community-drafts/20261220182055_mva_community_active_session.sql` | `2d0583cd1d57a902e9533c5b46fad5093832c19d` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/community-drafts/20261220185500_mva_community_forum_author.sql` | `88184fb0a4a1bd4fead0b846da999ea3d359b03c` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/community-drafts/forum-identity-guard-draft.sql` | `1d2925ecb09b72c880c1086e33660f3b28978ad4` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/forum_schema.sql` | `9414aca3685ccc1c2c3d978d918d28e340140781` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/migrations/202612030001_guard_mva_legacy_writes.sql` | `9674ab43e464476080278f80c0fbf8827703d14c` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/migrations/202612080001_mva_restore_legacy_save.sql` | `6aaaa588aed36b4e395ab3585c5454ea82f620a8` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/staging-only/community-avatar.sql` | `4038f1a54c3c14bc5d16dff5759f3b951af865f3` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/staging-only/community-operator-staging.sql` | `deffcb519d8753eeed2666623389a2e4890bd189` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/staging-only/community-staging-gate.sql` | `e1e296129fcc541972947644e977f8fcd9771ea8` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/staging-only/experience-reports-staging.sql` | `4e9b8f2a7e057ee0e5ba18e6e671fc712c820d97` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/staging-only/mva-preview-app-counter.sql` | `4e234f92c975ed24fabf39fd24ccfac595626237` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/staging-only/mva-preview-app-counter/index.ts` | `0900daeedf01e115f1130b2ee5ee1325f9e473fc` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/staging-only/mva-preview-info-counter.sql` | `b07d41a45743b85a6229568fcd7d1e5b1d1c27cd` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `supabase/staging-only/mva-preview-info-counter/index.ts` | `2c6e8e97f2f0a0ebaa98325761c8f9394ce356aa` | `—` | Backend separat prüfen/freigeben; keine automatische Migration |
| `tests/account-avatar-confirmation.test.js` | `b8a089caa880995544f54f8a0d4ab89cc5d1babb` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/account-confirmations.test.js` | `53a74a9f0a9ca3f447cfbb0bf8b2e0ddd75cf9ef` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/account-stage-model.test.js` | `00d378515ef36271dc5e8e08d700cece8ba48fe4` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/app-overview-counter.test.cjs` | `b7f83bda0c9256b78370f269dbf2a3639c44ea3d` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/avatar-jpeg.test.js` | `71381bc275697e6269e43696a8adbe0096554c5e` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/backup-device-names.test.js` | `585a1d0cc055375afe97bf8101f28d61a41420af` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cang-panels-offline-logo.test.js` | `2e1dba4a02c8fb82dec2a2dbfd9bb8a06c10f4c6` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-auth-bound-recovery-test.html` | `cafed5526b57711ce2cbdf840ac779c7a04eb7b0` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-data-test.html` | `dc290a741439c091872ef5a66d5143230ee0cb92` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-encrypted-media-roundtrip.test.cjs` | `a8a04fdcce5469c0b01b37b1c1abe3a4c013ffb5` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-exit.test.cjs` | `738ddc257f88e25d07e062c217de798d434fbb64` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-legacy-account-migration.html` | `3911d624e4af9f14648efa8febca488e9898b120` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-legacy-account-preflight.html` | `bbf6994287b0d226489c1508db9212c9e97424ed` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-legacy-first-migration-test.html` | `b67e2e432b5245485bf961ffa983e1764637445d` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-legacy-rollback-crypto.test.js` | `5b0c66be927d7bb653ea27e47fc5488cf9ef8470` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-live-readonly-audit.html` | `2e70c54da95f730bf123c8f4f727acc8dcda683e` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-photos-media-readonly-verification.html` | `8a19773f1b9b605b1cd2848c1e34f2f53a68611e` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-photos-readonly-diagnosis.html` | `2a2c9efc28c78bb1b9784cb5cf98f13095f7b62e` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-readonly-auth-access.html` | `a965c0fcd14c7d63140cdd6a7db707a708a525e0` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-recovery-code-readonly.html` | `a90e707f7acffdb98d1afd4ba36b925f6f43c732` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-recovery-store-test.html` | `d0c93178f86e17b3921d8290338b2aec1449494a` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-release-session-guard.test.cjs` | `843e8cecf1c2d7e88893bd3df131e197ee5c5f6a` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-runtime-integration.test.js` | `531f2b03ec5ba02812c75ee6bee6ebb0a2e3a6b5` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-runtime.html` | `de246ba6164d5f231fca00597e4f062316144222` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-save-coordinator-test.html` | `bc1ecfaa54de5e4902961a6b254ccf4f0aef5d66` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-save-pipeline-test.html` | `764d37b4f35d8471283740b8598a50da587a4d5f` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-transition-client.test.cjs` | `265763bce87afced1638be8d18f1d07a9bf537b0` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/cloud-write-mode-proposal.test.cjs` | `2781a94cb2da09c5f0d95bd323716ab4a316534a` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/combined-preview.test.js` | `bd99e08db32f1d3075763fe2d4a034af53fb85a7` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-auth-storage-e2e.test.js` | `53095a0b3e583568852baaa74fa6f25bae197879` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-http.test.py` | `a269a2981cb3e78fb6e60be8b25e2270b3791750` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-model.test.js` | `bd3bb7264bba8d8de1af45e235a96bdeb162ab7a` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-operator-staging.test.js` | `6750703ef9bcc27620f7ed06ec98ea7989440bbd` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-operator-ui.test.js` | `eb54ba6eed5adc18ea0c8c34d687c6c6a110ee63` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-session-browser.test.js` | `f56208c19e877fc206e5bf20c7b3d19ef58f50ae` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-session-live.test.js` | `519cbcd64bedf06c808dfa08483b3eca369cf45b` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-session-scope.test.py` | `c9ad87986c83ab791741c76af917ab086042d5be` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-session-ui.test.js` | `c00990c615897a8552824fd87dc9b03e7e9e7682` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-staging-gate.test.js` | `79c988dec85552891f9afb289e43b3378b5d8aac` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-staging-page.test.js` | `65e94dfa44846e3bfdb25d4acb078fbdee925bbc` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/community-ui.test.js` | `e6ad316cc7ae928476265312d9be8d943c9e13b6` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/contact-cooldown.test.js` | `24d97f00c207698948521b1aad7d059a324c2591` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/controlled-vaping-step12-model.test.js` | `d7a4e5ba028b2e93caaaa1c16a23fd73b2ee068e` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/controlled-vaping-step12.test.js` | `dd25f1e18b087cef26a44ecedee3fcc751c57e6f` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/controlled-vaping-step9.test.js` | `e2c0beb691b9b66733ff20db97e2e13feeec6d9a` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/controlled-vaping-test.html` | `389d5ebc2df03fdc16ce8a72b2c05d96552e57c7` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/diary-invite.test.js` | `4a9d86b6880caea1a5b7e3a0ed3ab55664d1b1c1` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/education-model.test.js` | `1c2820c86bf8c1bab624b3adc9b77eae12a77d73` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/education-ui.test.js` | `4888099ecebed2977cfe3b81f78d71e6d3fb988a` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/experience-reports-staging.sql` | `a0f0d69d8257567db4d27085af4fa6c44cc70538` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/experience-reports-ui.test.cjs` | `005fb2414fc1f375edc31b90bb9be84071e2a4cb` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/inbox-preferences.test.cjs` | `0c211dc65f057edcc45ee7d383fafe157cee95e7` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/info-counter.test.cjs` | `ab7ffd090bc36ad5279e14d2189f9d35067c7244` | `8628cbdcf3eb37fad7853429af3fa9950f8c5ec6` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/invite-test.js` | `5905f3023f55bae02e107b135be15e4dca8bbe16` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/legal-release.test.cjs` | `7dc6453bdb437d5f706918ba9bda4026a5915b43` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/liquid-course-ui.test.js` | `ae0119953e2aea4b86f955d09efffaed4431c2d1` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/liquid-learning.test.js` | `15f30aa297491e23855deb44d30c46cb432be33e` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/media-recovery.test.cjs` | `bdacb23548ab3b3269d872934f0d2105b6979d1c` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/mva-crypto-adapters.test.js` | `51452fc1d21a71ff23a30a4d837f25a6ad39a83b` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/nicotine-course.test.js` | `c2347a9b1d087b2ca39a3796dd60e379fa515f88` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/normal-preview-community.test.js` | `f24e285efb8ca20f7899a93c658d72f691780e5f` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/private-reports.test.cjs` | `9f04e4b32ae3b7567af2b66efde04ead8b7405d2` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/qa-recovery.test.js` | `bf5ac6961ec20fbfc00d6bcd8dff7d1646356946` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/settings-ui.test.js` | `eaea83accc68fc7976caf9791397289e354bb421` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/sql/mva-community-ci-storage.sql` | `5264d7d7d7dcabef85c7744b2acf17524247186e` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/sql/mva-community-foundation.test.sql` | `e3ffb06c456e34995d14313301cc1f200b9b4ace` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/sql/mva-legacy-rollback.test.sql` | `b46c4451f98549a59feda4ca7cf902ada08ba503` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/sql/mva-legacy-write-guard-setup.sql` | `9a8cca3d32211963b1c3554957035ca676d44ab0` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/sql/mva-legacy-write-guard.test.sql` | `8ad91b90e0486dc184d1711a426391ef6656fe15` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/sql/mva-write-data.test.sql` | `4b36c4329a8ce2ab29389ae0111b8fc7aa22f366` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
| `tests/storage-simulation.test.cjs` | `1fd7601027ae5b2ea9ba1f0e9c1e7e8cda5d4817` | `—` | QA/Review/Dokumentation nicht als öffentliche App übertragen |
