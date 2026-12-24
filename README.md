# Preserve Frontmatter Formatting

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-preserve-frontmatter-formatting)](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27preserve-frontmatter-formatting%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/preserve-frontmatter-formatting) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-preserve-frontmatter-formatting?label=Obsidian)](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/main/manifest.json) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting)

Keeps the YAML formatting of your properties - comments, quoting, blank lines, indentation and inline lists - when any plugin edits them.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/HEAD/images/films/set-status.mp4"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/mnaoumov/obsidian-preserve-frontmatter-formatting/HEAD/images/films/set-status.png"><img src="images/films/set-status.gif" alt="Another plugin sets status: done on two copies of one hand-formatted note. Without this plugin the comments, quotes and inline list are gone; with it only the status line changes" width="600"></picture></a>

<!-- markdownlint-enable MD033 -->

- Only the property that changed is rewritten: comments, quotes, blank lines, indentation and inline `[a, b]` lists elsewhere in the block keep their exact characters.
- A write that changes nothing writes nothing, so a plugin that only reads your properties no longer reformats them.
- Covers every plugin that calls `app.fileManager.processFrontMatter()`, and plugins built on `@mnaoumov/obsidian-lib` 6.0.0 or later, with no change on their side.
- Never makes a note worse than Obsidian would: a block it cannot splice faithfully falls back to Obsidian's own rewrite.
- No settings: installing it is the switch, and disabling it gives you Obsidian's own behavior back.

## Quick start

1. Install the plugin from [the official Community Plugins repository](https://community.obsidian.md/plugins/preserve-frontmatter-formatting) and enable it.
2. Open a note whose properties you formatted by hand, in Source mode.
3. Change one property from the note's **Properties** view, or let any plugin change one: only that line changes.

The documentation is an interactive demo vault, with buttons that edit a sample note's properties the way other plugins do. You can open it by:

1. [Browsing it online](https://mnaoumov.dev/obsidian-preserve-frontmatter-formatting/), with nothing installed.
2. Running the `Preserve Frontmatter Formatting: Open demo vault` command, on desktop.
3. Downloading `preserve-frontmatter-formatting-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/releases).

## Feature tour

### Only the changed property is rewritten

When a plugin changes one property, Obsidian writes the whole block out again from scratch, so every property loses its formatting, including the ones the plugin never touched. With this plugin enabled, the write puts in only what changed. A value that does change is written in the default style, as Obsidian would write it.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/HEAD/images/screenshots/screenshot-desktop-1.png"><img src="images/screenshots/screenshot-desktop-1.png" alt="A plugin sets status: done. Left: Obsidian. Right: this plugin" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Edit a property from any plugin](https://mnaoumov.dev/obsidian-preserve-frontmatter-formatting/guides/edit-a-property-from-any-plugin/)

### A change that changes nothing writes nothing

Obsidian rewrites the block even when a plugin only reads the properties, so merely reading your properties can reformat them. With this plugin enabled, the note is left byte for byte as it was.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="A read-only plugin. Left: rewritten anyway. Right: kept" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [A change that changes nothing writes nothing](https://mnaoumov.dev/obsidian-preserve-frontmatter-formatting/guides/edit-a-property-from-any-plugin/#a-change-that-changes-nothing-writes-nothing)

### Every plugin, without its cooperation

Plugins that call `app.fileManager.processFrontMatter()`, the documented API, are covered by a patch of that method, which also covers some of Obsidian's own edits. Plugins built on `@mnaoumov/obsidian-lib` 6.0.0 or later write through their own copy of the library, and this plugin switches that copy's formatting-preserving mode on for as long as it is enabled. A plugin that writes the note's text itself is not covered.

More: [Which plugins it covers](https://mnaoumov.dev/obsidian-preserve-frontmatter-formatting/guides/edit-a-property-from-any-plugin/#which-plugins-it-covers)

### Never worse than Obsidian

When it cannot prove that a change can be spliced into the block faithfully, for example because the block uses YAML anchors and aliases, it falls back to Obsidian's own rewrite for that one change, exactly as if it were not installed.

More: [When it steps back](https://mnaoumov.dev/obsidian-preserve-frontmatter-formatting/guides/edit-a-property-from-any-plugin/#when-it-steps-back)

## Documentation

- [Documentation](https://mnaoumov.dev/obsidian-preserve-frontmatter-formatting/): the demo vault as a website.
- [Edit a property from any plugin](https://mnaoumov.dev/obsidian-preserve-frontmatter-formatting/guides/edit-a-property-from-any-plugin/): what changes and why, which plugins are covered, and when it steps back.
- [What it leaves to Obsidian](https://mnaoumov.dev/obsidian-preserve-frontmatter-formatting/guides/edit-a-property-from-any-plugin/#what-it-leaves-to-obsidian): changed values, other patches of `processFrontMatter()`, and comment placement.
- [Debugging](https://mnaoumov.dev/obsidian-lib/guides/debugging/): debug messages for this plugin (id: `preserve-frontmatter-formatting`) are hidden by default.
- [Changelog](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/HEAD/CHANGELOG.md)
- [Contributing](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/HEAD/CONTRIBUTING.md)
- [Beta versions](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/releases): install the latest beta with [BRAT](https://community.obsidian.md/plugins/obsidian42-brat), by clicking [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting).

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin | Features | How `Preserve Frontmatter Formatting` differs |
| --- | --- | --- |
| [`yaml-comments`](https://github.com/alangrainger/obsidian-yaml-comments) | Unlisted BRAT starter; restores whole-line comments after `processFrontMatter()` | Same goal as `yaml-comments`; adds: inline comments, quotes, blank lines, indentation and inline lists; covers `obsidian-lib` writes |

Last searched for similar plugins on 2026-11-22.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `Preserve Frontmatter Formatting: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in. `Preserve Frontmatter Formatting: Request a feature` opens the feature request form with the plugin version filled in, and `Preserve Frontmatter Formatting: Start a discussion` opens a new question in the repository's Discussions.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
