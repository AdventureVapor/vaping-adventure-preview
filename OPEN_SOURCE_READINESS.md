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

The current application bundles learning content inside `app.js`. Code and editorial materials therefore need a clearer inventory and, where practical, separation before a license is applied.

## Rights review required

The Preview currently refers to or uses third-party materials and services that need an item-by-item rights and notice review, including:

- course references to Wikipedia, the German Federal Institute for Risk Assessment (BfR), the German Cancer Research Center (DKFZ), and AOK;
- plant-catalogue material credited to Magische Pflanzen.de;
- the Deutscher Hanfverband logo and the MVA logo loaded from the production repository;
- PDF.js loaded from jsDelivr and any other bundled or remotely loaded dependencies.

A citation or source link is not by itself permission to redistribute the source material under AGPLv3. Keep third-party materials under their own license or permission, or replace them with material MVA is allowed to publish.

## Security review required

The Preview README documents that the browser uses a public Supabase publishable/anon key and requires Row Level Security. The cloud setup guide says never to include a service-role key, secret key, database password, or other server-side credential in browser code. Before opening the source, complete a repository-wide secret scan and verify the current Supabase policies and deployment configuration.

## Readiness checklist

- [ ] Inventory every source file, image, font, library, course text, and other media.
- [ ] Confirm ownership or compatible redistribution permission for each item.
- [ ] Separate MVA-authored code from course and media content where practical.
- [ ] Complete and review the repository-wide secrets and configuration audit.
- [ ] Add the selected license and clear notices only after the review is complete.
- [ ] Keep production unchanged until a separately reviewed release is approved.
