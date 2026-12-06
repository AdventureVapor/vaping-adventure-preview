# Open-source readiness proposal

**Status: proposal only. No software license has been granted by this document.**

## Proposed direction

The project owner is open to commercial use of MVA, provided that modifications to a version offered as an online service are also made available under the same license. The proposed candidate for original MVA application code is the GNU Affero General Public License v3.0 (AGPLv3).

This proposal is not an active license. A separate `LICENSE` file should be added only after the rights and scope review below is complete.

## Scope boundaries

The candidate license should cover only code and project material for which MVA has the necessary rights. It must not be read as licensing:

- user diaries, photos, account data, cloud saves, backups, or credentials;
- third-party course text, illustrations, photographs, logos, or other media;
- external libraries and services, which retain their own licenses and terms;
- the MVA name and logo as trademarks or brand assets, unless expressly stated.

The application currently stores some learning material inside JavaScript files, so source code and editorial content are not yet cleanly separated.

## Initial repository inventory

An initial file and source scan was completed on 6 December 2026. It is a preliminary inventory, not a complete rights clearance.

| Repository item | Initial finding | Required follow-up |
| --- | --- | --- |
| `websitecang/` | Contains Start/Index pages and 18 course-board HTML files. The repository history describes these as source material for a course copied into MVA. | Confirm written permission and license for reuse and redistribution, or remove/replace these files and the derived material. |
| `cannabis-law-course.js` | References the websitecang course material. | Trace which text and graphics derive from that material; confirm permission or replace them. |
| `academy-courses.js` | Includes a source link to AOK material on nicotine. | Check whether the course text is original/adapted or reproduces protected expression; retain source attribution and obtain permission where needed. |
| `app.js` | Includes course content and links to Wikipedia, BfR and DKFZ sources; links to Magische Pflanzen.de for plant-catalogue credit; loads the MVA logo from the production repository. | Trace the text, data and image provenance. A link or attribution alone does not grant redistribution rights. |
| `plant-catalog.js` | Contains the plant catalogue used by the app. | Verify the catalogue's permission/license and the scope of the credit currently shown in the app. |
| `Bilder/DHV_logo.jpg` | Contains the Deutscher Hanfverband logo. | Confirm permission for repository redistribution and app display, or remove it. |
| PDF.js | Loaded from jsDelivr in the app. | Document the exact version and include its required license/notice. Review other external libraries and fonts too. |
| `cloud-config.js` | Contains a Supabase publishable browser key. | This is intended to be public; complete a repository-wide secret/configuration review and recheck RLS before opening the source. |

The initial scan did not identify a root `LICENSE` file in Preview or Production. It did not establish rights for the listed materials or complete a security audit.

## Rights review required

A citation or source link is not by itself permission to redistribute source material under AGPLv3. Keep third-party materials under their own compatible license or permission, or replace them with material MVA is allowed to publish.

The cleanest boundary is to license original application code under AGPLv3 and give MVA-authored educational content a separate license only if that is what the project owner wants. Third-party content must remain excluded unless its license permits redistribution on compatible terms.

## Security and privacy review required

The Preview README documents that the browser uses a public Supabase publishable/anon key and requires Row Level Security. The cloud setup guide says never to include a service-role key, secret key, database password, or other server-side credential in browser code. Before opening the source, complete and review a repository-wide secret/configuration scan and verify the current Supabase policies and deployment configuration.

Private user data, account data, cloud saves, recovery codes, photos and backups are never part of the source-code license and must not be committed to the repository.

## Readiness checklist

- [x] Make an initial inventory of visible source files and known source references.
- [ ] Confirm ownership or compatible redistribution permission for each course, image, logo, font, and library.
- [ ] Resolve the websitecang 18-board course and other embedded course-content rights.
- [ ] Separate MVA-authored code from course and media content where practical.
- [ ] Complete and review the repository-wide secrets, configuration, privacy, and dependency audit.
- [ ] Add the selected license and clear notices only after the review is complete.
- [ ] Keep production unchanged until a separately reviewed release is approved.
