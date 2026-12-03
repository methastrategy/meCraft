# Standalone release migration

The meCraft portal and catalog remain in this repository. The public Launcher repository publishes the shell consumed by the portal. Studio repositories publish web builds independently. Legacy installer releases and the stable updater URLs remain available on their original hosts.

## Rollback baseline

- Portal and catalog commit: `81719ed9337b7fa18698e73125ce729e6514e15c`.
- [Portal deployment at baseline](https://vercel.com/metha-treepraphankijs-projects/mecraft/EW1sZpNP6HazGCsVCGwNebvwRKR2).
- [Manual Launcher 1.14.2 release](https://github.com/methastrategy/meCraft/releases/tag/1.14.2). Installer SHA-256: `f1e7def91c437194877df9882153d880ee82fac741fced4731833954b7c13161`.
- Stable updater baseline: `1.0.13`, with the original `public/updates/launcher/stable.json` and `.sig` pair. Keep these two files byte-identical during the web rollout.

## Release sequence

1. Merge each publisher's standalone CI after a clean checkout passes. Push a new `web-v*` tag to publish the ID-specific ZIP and JSON provenance. Use a new tag for changes. Do not overwrite assets selected in the portal lockfile.
2. Update `catalog/web-artifacts.lock.json` as one PR. The lock selects every app's public repo, tag, commit, ZIP name, size, and SHA-256. Verify tag commits and downloaded bytes before accepting the lock. Run `npm run build:web:artifacts` in a checkout with no `apps/`, and test the preview routes and catalog.
3. Use the Launcher Windows workflow to produce a signed NSIS installer and its manifest pair. Configure the Actions environment with the existing trusted updater identity and publisher. Prove clean install, upgrade, uninstall and old-client catalog compatibility before publishing a new manual Windows channel. Do not advertise signing or update verification until it passes.
4. Keep the production stable updater feed unchanged when switching the portal and manual link. Confirm the Vercel deployment and published bytes. Switch the separately deployed meDocs project to the studio repository after its standalone preview passes. Retire legacy release jobs and remove `apps/` only after both websites and the Windows release path succeed independently.
5. Switch the stable manifest and signature together only after testing a signed update from existing installations. Roll the website back to its previous deployment and revert the portal lock/catalog PR if the new release fails. Return the stable manifest and signature together if the feed was changed. An installation already upgraded needs a verified repair installer.

Signing and Vercel project credentials belong in their respective deployment environments. Keep them out of the repository and CI artifacts.