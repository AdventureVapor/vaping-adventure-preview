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

An initial file and source scan was completed on 6 December 2026. It is a preliminary inventory, not a complete rights clearance. The project owner clarified that the 18 boards in `websitecang/` were created by the owner together with the assistant. The folder name and source references alone do not establish that the board text was copied.

| Repository item | Initial finding | Required follow-up |
| --- | --- | --- |
| `websitecang/` and `cannabis-law-course.js` | Contains 18 course-board HTML files and a related course module. The project owner reports that the boards were created together with the assistant. | No separate permission request identified for the original MVA-authored boards. Check only for any third-party images or text incorporated into them. |
| `plant-catalog.js` | Contains the plant catalogue used by the app; the app credits Magische Pflanzen.de. | Ask the catalogue rights holder for permission to use and redistribute the catalogue in MVA, including in an open-source repository and commercially, or replace the material. |
| Controlled Vaping content | The app includes the Controlled Vaping program and related materials. | Ask the relevant rights holder for permission to publish and redistribute those materials, including in an open-source repository and commercially, or replace them with original MVA content. |
| `academy-courses.js` and `app.js` | Include links to AOK, Wikipedia, BfR and DKFZ sources. The links are recorded as factual/source references, not presumed evidence of copied content. | Keep useful citations. If any passages or images are reproduced rather than independently written, check the relevant rights for those specific materials. |
| `Bilder/DHV_logo.jpg` | Contains the Deutscher Hanfverband logo. | Confirm permission for repository redistribution and app display, or remove it. |
| MVA logo | Loaded from the production repository. | Confirm its provenance and keep trademark/logo rights separate from the software license. |
| PDF.js | Loaded from jsDelivr in the app. | Document the exact version and include its required license/notice. Review other external libraries and fonts too. |
| `cloud-config.js` | Contains a Supabase publishable browser key. | This is intended to be public; complete a repository-wide secret/configuration review and recheck RLS before opening the source. |

The initial scan did not identify a root `LICENSE` file in Preview or Production. It did not establish rights for the plant catalogue, Controlled Vaping materials, logos or libraries, and it did not complete a security audit.

## Rights review required

A citation or source link is not by itself permission to redistribute source material under AGPLv3. Keep third-party materials under their own compatible license or permission, or replace them with material MVA is allowed to publish.

The cleanest boundary is to license original application code under AGPLv3 and give MVA-authored educational content a separate license only if that is what the project owner wants. Third-party content must remain excluded unless its license permits redistribution on compatible terms.

## Security and privacy review required

The Preview README documents that the browser uses a public Supabase publishable/anon key and requires Row Level Security. The cloud setup guide says never to include a service-role key, secret key, database password, or other server-side credential in browser code. Before opening the source, complete and review a repository-wide secret/configuration scan and verify the current Supabase policies and deployment configuration.

Private user data, account data, cloud saves, recovery codes, photos and backups are never part of the source-code license and must not be committed to the repository.

## Readiness checklist

- [x] Make an initial inventory of visible source files and known source references.
- [x] Record the owner's provenance statement for the 18 course boards.
- [ ] Ask permission for the plant catalogue and Controlled Vaping materials, or replace them.
- [ ] Confirm provenance/permission for images and logos, and required notices for libraries and fonts.
- [ ] Separate MVA-authored code from course and media content where practical.
- [ ] Complete and review the repository-wide secrets, configuration, privacy, and dependency audit.
- [ ] Add the selected license and clear notices only after the review is complete.
- [ ] Keep production unchanged until a separately reviewed release is approved.
