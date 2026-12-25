'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const errors = [];
const check = (condition, file, reason) => { if (!condition) errors.push(file + ': ' + reason); };

const workflows = fs.readdirSync(path.join(root,'.github/workflows')).filter(name => /\.ya?ml$/.test(name));
for (const name of workflows) {
  const file = '.github/workflows/' + name;
  const source = read(file);
  check(/^permissions:\s*\n\s+contents:\s*read\s*$/m.test(source), file, 'explicit read-only contents permission required');
  check(!/^\s+pull_request_target\s*:/m.test(source), file, 'privileged pull request trigger needs a separate reviewed design');
  check(/^\s+timeout-minutes:\s*\d+/m.test(source), file, 'bounded job runtime required');
  for (const match of source.matchAll(/^\s*-?\s*uses:\s*([^\s#]+)/gm)) {
    const use = match[1];
    if (use.startsWith('./')) continue;
    check(/^[^@]+@[0-9a-f]{40}$/i.test(use), file, 'external action must use an immutable commit');
    if (use.startsWith('actions/checkout@')) {
      const after = source.slice(match.index + match[0].length).split(/\n\s{6}- /, 1)[0];
      check(/^\s+persist-credentials:\s*false\s*$/m.test(after), file, 'checkout credentials must not persist');
    }
  }
  check(!/npm install --no-save playwright(?=\s|$)/m.test(source), file, 'browser test dependency must use a version');
}

// Only public status documents are inspected here, not legal notices, license
// attributions, or technical source files containing synthetic fixture values.
const publicDocs = [
  "docs/cloud-existing-groups-adoption-review-2026-12-24.md",
  "docs/cloud-offline-recovery-2026-12-24.md",
  "docs/cloud-production-rollout-1.4.1.md",
  "docs/cloud-write-mode-proposal-2026-12-23.md",
  "docs/community-datenbank-stand.md",
  "docs/community-forum-identity-staging.md",
  "docs/community-forum-mobile-offline.md",
  "docs/community-http-test.md",
  "docs/community-operator-staging.md",
  "docs/community-preview-rollout.md",
  "docs/community-session-security.md",
  "docs/community-staging-page.md",
  "docs/experience-reports-preview-release.md",
  "docs/legacy-account-first-migration-runbook.md",
  "docs/release-candidate-1.4.1.md",
  "docs/release-file-inventory-2026-12-23.md",
  "docs/release-file-inventory-2026-12-24.md",
  "cloud-legacy-account-migration-plan.md",
  "roadmap.md"
];
const credentialShapes = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\b(?:ghp_|github_pat_|sb_secret_)[A-Za-z0-9_-]{20,}\b/,
  /\beyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b/
];
for (const file of publicDocs) {
  const source = read(file);
  const emails = source.match(/[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}/g) || [];
  check(emails.every(value => /@(?:example\.(?:com|org|net)|test\.invalid)$/i.test(value)), file, 'non-example email in public status document');
  check(!/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i.test(source), file, 'identifier requires private review');
  check(credentialShapes.every(pattern => !pattern.test(source)), file, 'credential-shaped content requires private review');
}
if (errors.length) {
  // Report only file locations and categories, never matching values.
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Repository hygiene checks passed: ' + workflows.length + ' workflows, ' + publicDocs.length + ' public status documents.');
}
