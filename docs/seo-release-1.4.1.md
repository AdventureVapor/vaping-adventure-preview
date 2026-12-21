# SEO – Release Alpha 1.4.1 (21.12.2026)

Zieltermin 24.12., Reserve 25.–26.12. Keine Produktionsübernahme ohne ausdrückliche Freigabe und sichere Cloud-/Backup-Regression.

## Preview
- Die vorhandenen statischen HTML-Seiten enthalten noindex,nofollow, einschließlich Testoberflächen, Infoseiten und Lernmaterialien. Neue HTML-Seiten müssen dies ebenfalls erhalten. Kein Crawling-Verbot, das das Lesen der Meta-Anweisung verhindert. Dies ist keine Zugriffskontrolle: Authentifizierung, RLS und private Storage-Regeln bleiben zwingend.
- Info: individuelle Beschreibung und Titel DE/EN/FR; Canonical und Social-Metadaten beziehen sich auf die Preview, WebSite-JSON-LD ohne Bewertungen oder Wirkversprechen. Keine hreflang-Links, weil der Sprachwechsel ohne eigene URLs erfolgt. Social-Metadaten sind statisch deutsch.
- Der Suchwort-Fokus ist Konsumtagebuch, Vaping-Tagebuch, Gewohnheiten reflektieren, Vaping-Aufklärung, kontrolliert vapen. Keine Suchvolumenmessung oder Ranking-Garantie.

## Produktion (erst nach Freigabe)
- Nur freigegebene sachliche Infoseite indexierbar: https://adventurevapor.github.io/vaping-adventure/info.html. Kontakt und Rechtstexte sind erreichbar, aber zunächst nicht in der Sitemap; Entwürfe, App-Shell, Betreiber-/Testseiten und private Daten bleiben noindex. Keine Test-/Staging-Dateien mitdeployen. Für veröffentlichte Erfahrungsberichte später gesonderte Freigabe und Moderation.
- Bei Übernahme NUR für freigegebene Info-Seite noindex,nofollow entfernen und Preview-Basis in canonical, og:url und JSON-LD durch Produktionsbasis ersetzen. Produktionsspezifische Inhalte, Links, Counter und Konfigurationen beibehalten; nicht ganze Preview-Dateien ungeprüft kopieren.
- Diese Sitemap als sitemap.xml im Produktionsprojekt bereitstellen (nicht in Preview):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://adventurevapor.github.io/vaping-adventure/info.html</loc></url>
</urlset>
```

- robots.txt gilt ausschließlich an der Hostwurzel https://adventurevapor.github.io/robots.txt; eine Datei in einem GitHub-Pages-Projektunterordner ist dafür nicht wirksam. Falls Hostwurzel administrierbar: bestehende Regeln zuerst prüfen und Sitemap-Zeile ergänzen, nicht überschreiben: `Sitemap: https://adventurevapor.github.io/vaping-adventure/sitemap.xml`. Andernfalls Sitemap direkt in den Webmaster-Tools einreichen; Meta-Robots bleibt maßgeblich für HTML.
- Google Search Console: URL-Präfix https://adventurevapor.github.io/vaping-adventure/ anmelden, Eigentum z. B. über Verifizierungsdatei bestätigen, Sitemap einreichen, Info-URL prüfen und Indexierung beantragen. Bing Webmaster Tools analog. Keine Tokens/Verifizierungscodes erfinden. Nutzerkonto und Eigentumsnachweis erforderlich.
- QA: HTML-Metadaten und Canonical in ausgelieferter HTML prüfen, HTTP 200 für Info/Sitemap/Logo, DE/EN/FR und Mobilansicht, Links und Ladezeiten prüfen; private App- und Testoberflächen auf noindex sowie echte Zugriffsschutztests prüfen. Keine Produktwerbung, keine medizinischen Wirkversprechen. Indexierung kann nach Weihnachten erfolgen.

Quelle: https://developers.google.com/search/docs/crawling-indexing/block-indexing
