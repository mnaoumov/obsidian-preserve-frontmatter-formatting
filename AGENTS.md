# AGENTS.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/issues/new/choose), not as blank issues.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## Overview

`Preserve Frontmatter Formatting` makes every front matter write in the vault keep the author's formatting — comments, quoting, blank lines, indentation, inline versus block sequences — by routing it through `@mnaoumov/obsidian-lib`' CST-splice engine (`@mnaoumov/obsidian-lib/frontmatter-formatting`). It has no settings and no commands beyond the shared ones: `Open demo vault`, and `Report a bug`, `Request a feature` and `Start a discussion`, which `PluginBase` registers from `getGitHubRepo()`. **Installing it is the consent**: nobody's writes change without an install, and disabling it reverses everything.

The plugin is deliberately thin. The engine, its fallback guarantee and its differential fuzz all live in `@mnaoumov/obsidian-lib`, and changes to how a block is spliced belong there, not here. This repo owns the two routes into that engine, and the contract of Obsidian's own method.

## The two routes a front matter write takes

- **Plugins built on `@mnaoumov/obsidian-lib`** never call Obsidian's `processFrontMatter()`: the library reimplements it and writes through its own `setFrontmatter()`, which consults a preserver held in the library's realm-wide state bag on `globalThis.__obsidianLib`. Every bundled copy of the library from `6.0.0` on reads the same bag under the same `frontmatterFormattingPreserver` key (checked in `obsidian-lib` 6.0.2 on 2026-10-21), so ONE `enableFrontmatterFormattingPreservation()` here reaches every such plugin in the vault. That is how "the library detects whether this plugin is enabled" is satisfied without any change to the library: the registration IS the detection. A plugin on an `obsidian-lib` copy before `6.0.0` reads a different bag, so it is reached only through the `processFrontMatter()` route below when it calls that. **A rename of the bag or the key in `obsidian-lib` silently drops every plugin still on the old name.**
- **Every other plugin**, and some of Obsidian's own edits (`updateProperty` / `deleteProperty` and a Bases card move all call it), goes through `app.fileManager.processFrontMatter()`, which `FrontmatterFormattingComponent` patches on the `FileManager` PROTOTYPE.

Both are undone on unload: the preserver is unregistered and the patch removed.

## The seam, measured rather than assumed

Measured in `obsidian-versions/obsidian.asar/app.js` (1.14.x public build) on 2026-09-23. **Re-measure before changing `process-front-matter-content.ts`; do not re-derive it from the typings.**

- `FileManager.prototype.processFrontMatter(file, fn, options)` resolves without doing anything when `file.extension !== 'md'`, and otherwise awaits `this.vault.process(file, (data) => transform(data, fn), options)`. All I/O, write queueing and cache invalidation are in `vault.process` and are not touched here.
- The transform: `getFrontMatterInfo(data)`; parse the block with `parseYaml` when it exists, else `{}`; **anything that is not an object becomes `{}`**; call `fn(object)`; if the object has no keys, return the note from `contentStart` (block deleted) — or the note unchanged when there was no block; otherwise splice a `stringifyYaml` of the object into `[from, to)`, or prepend `---\n<yaml>---\n` when there was no block.
- `process-front-matter-content.ts` mirrors that step for step. **Its one deliberate departure is the no-op guard**: if the callback leaves the object deep-equal to what was parsed, the content is returned unchanged. Obsidian re-stringifies unconditionally, so without the guard a read-only callback reformats the block — measured on the original prototype, `parseDocument` → `toString()` with zero mutation still changed 9 of 21 corpus samples. **"Deep-equal" includes key order, at every depth** (issue #1): the guard is `checkIsSameFrontmatter()` from `@mnaoumov/obsidian-lib/frontmatter`, not `isDeepEqual`, which ignores key order. With `isDeepEqual` a callback that only reorders keys (such as a "Reorder properties" button in another plugin) writes nothing while Obsidian writes the new order. The engine then splices the reorder, nested ones included: a key takes the comment lines directly above it and its trailing comment along, and a comment that a blank line separates from the first key stays at the top. This needs `obsidian-lib` 15.0.0 or later. The guard also changes two edge cases, both toward losing less: an empty block, or one whose YAML is not a mapping, is deleted by Obsidian even when the callback does nothing, and is left alone here.

**A repro of `processFrontMatterContent()` must register the engine first** (`enableFrontmatterFormattingPreservation()`, as the test file's `beforeEach` does). Without it `setFrontmatter()` takes Obsidian's parse-and-stringify path, and the repro reports every comment lost when the engine loses none.

## Invariants that are easy to break

- **Non-Markdown files go to `fallback()`, never to this plugin's own path.** Obsidian's method is a silent no-op for them; calling through keeps that exact rather than re-implementing it.
- **The patch REPLACES the method for Markdown files; it cannot wrap it.** The loss happens between the callback and the write, inside the method, where no wrapper reaches. A patch another plugin installed BEFORE this one is therefore bypassed for Markdown files, and one installed AFTER wraps this one as usual. The patch carries `Symbol.for('preserve-frontmatter-formatting:processFrontMatter')` as its `patchToken`, so a later patch can detect it and defer.
- **Conflicts: none declared, and that was decided (2026-09-23).** `@mnaoumov/obsidian-lib`' conflict machinery (`PluginGateComponent` via `getPluginConflicts()`) is keyed on plugin ids, and no plugin is known to patch `processFrontMatter`. When one is found, declare it there with `PluginConflictSeverity.Warn` rather than inventing a new mechanism.
- **Unload unregisters the realm's preserver outright** (`registerFrontmatterFormattingPreserver(null)`). The library exposes no getter to restore a previous one, and no other plugin registers one today. If one ever does, this needs a save-and-restore seam in the library first.
- **Nothing in this repo may emit YAML itself.** Every write goes through `setFrontmatter()`, so the library's fallback — which is what guarantees no note comes out worse than Obsidian would write it — is never bypassed.

## Deviations from the standard plugin architecture

Plugins in this workspace share one architecture; intentional deviations are documented here.

- **No settings, no settings tab, no `src/plugin-settings*.ts`.** The plugin's enabled state is the only switch, by the owner's decision: installing it is the consent. The demo-vault coverage suite is registered with `rootFolder` alone accordingly.
- **No `src/styles/`.** The plugin renders nothing, so no empty `styles.css` asset is produced.

## Screenshots

Four frames — `images/screenshots/screenshot-desktop-{1,2}.png` at 1200x800 and `screenshot-mobile-{1,2}.png` at 900x1600 — captured by `src/screenshots.desktop-capture.integration.test.ts` and `src/screenshots.android-capture.integration.test.ts`, and written **only** by `npm run capture:screenshots`. Their `*-capture.` infix matches none of the standard project globs on purpose, so `npm run test:integration` never rewrites the PNGs. The mobile pair needs the `obsidian_screenshots` AVD (see `scripts/vitest-config.ts`).

The desktop suite sets the dark theme with `obsidian-integration-testing`'s `applyObsidianTheme`, never a bare `app.changeTheme`: that only schedules the config save, and a config reload landing first drops the theme and shoots every frame light. `captureObsidianScreenshot` then refuses a frame that has left the theme. The Android suite keeps `changeTheme`, because no host watcher feeds `app.json` events on a device.

**The decision, 2026-09-24.** The plugin renders nothing, so the frames are of what it changes: the stored TEXT of one hand-formatted note, in **Source mode** (Live Preview shows the Properties table, which hides every character this plugin keeps), after a real `app.fileManager.processFrontMatter()` write made exactly as another plugin would make it. Desktop puts two copies side by side — left written with this plugin disabled, right with it enabled — once for a write that sets `status: done` and once for a read-only callback. A phone cannot hold two panes, so the mobile pair splits the same comparison across its two frames. Captions were measured with `measureLabelCaption`, not counted.

## The README hero film

`src/captures/set-status.desktop-capture.integration.test.ts` records it, and `npm run capture:films` encodes it into `images/films/` (`npm run build` first: the stale-build guard refuses an older build). It shows the same two notes as the store screenshots, side by side in Source mode: a real `processFrontMatter()` write sets `status: done` on the left with the plugin disabled, then on the right with it enabled, and the last step puts both notes' text back so `encode-demo-films --loop=fail` sees the last frame equal the first. The `capture-films:desktop` and `capture-screenshots:desktop` projects in `scripts/vitest-config.ts` each name their own files, so one capture never re-records the other.

## The documentation site

- **`https://mnaoumov.dev/obsidian-preserve-frontmatter-formatting/` is the demo vault, built by `npm run docs:build`** (`@mnaoumov/obsidian-dev-toolkit`'s `buildPluginDocsSite`, configured in `scripts/docs-site-config.ts`). `00 Start.md` is the index and every other root note a guide page, so the README's `More:` and Documentation links point at `guides/<slug>/`, the slug being the note name without its number. Rename a note and those links break.
- **`.github/workflows/ci.yml` runs the gate, then `npm run docs:build`, on every push to `main` and every pull request**, so a documentation page that does not build fails there and not after a release. It calls the toolkit's `obsidian-plugin-ci.yml`.
- **`.github/workflows/build-pages.yml` deploys it** on a published release and on a manual dispatch from `main` (`gh workflow run build-pages.yml --ref main`). Pages takes its source from `GitHub Actions`. The build owns `docs/src/content/docs/index.md`, `guides/`, `vault/`, `docs/public/vault-files/` and `docs/public/og/`, all gitignored.

## Traps

- **The plugin id `preserve-frontmatter-formatting` can never be renamed once the community registry lists it.** It was chosen by the owner and checked free against the registry on 2026-09-24, right before the 1.0.0 submission.
- **The demo-vault asset is `preserve-frontmatter-formatting-demo-vault.zip`, unversioned**, and it unzips into one `preserve-frontmatter-formatting-demo-vault-<version>` folder.
- **`scripts/version.ts` carries no template-release guard, and must stay that way.**

## Releasing

- **A release is cut on CI**, by `.github/workflows/release.yml`, the thin `workflow_dispatch` caller of `obsidian-dev-toolkit`'s `obsidian-plugin-release.yml`: `gh workflow run release.yml -f bump=patch` (add `-f dry-run=true` to run the gate, the desktop integration suite on a Linux runner and the release script's dry run, and push nothing). The local script is `npm run release` (`scripts/version.ts`); `typescript-dev-toolkit` 14's preflight refuses a script named `version`.
- **The workflow pins follow the installed toolkit.** After floating `@mnaoumov/obsidian-dev-toolkit`, run `npx update-workflow-pins`, or `workflow-pin-version-mismatch` fails the lint.
