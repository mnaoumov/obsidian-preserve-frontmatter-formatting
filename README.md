# Preserve Frontmatter Formatting

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-preserve-frontmatter-formatting)](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27preserve-frontmatter-formatting%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/preserve-frontmatter-formatting) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-preserve-frontmatter-formatting?label=Obsidian)](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/main/manifest.json) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting)

**Keeps your YAML front matter the way you wrote it when a plugin changes a property.** When any plugin edits a property of a note in [Obsidian](https://obsidian.md/), even through the documented API, Obsidian rewrites the note's whole front matter block. Comments disappear, quotes are dropped, blank lines go, and inline lists such as `[a, b]` are expanded to one item per line. That happens to every property in the block, including the ones the plugin never touched, and even when it changed nothing at all.

With this plugin enabled, a property change rewrites only the property that changed, and a change that changes nothing writes nothing. It covers every plugin that edits front matter through `app.fileManager.processFrontMatter()`, which includes some of Obsidian's own edits, and every plugin built on [`@mnaoumov/obsidian-lib`](https://github.com/mnaoumov/obsidian-lib) 6.0.0 or later. There are no settings: installing the plugin is the switch, and disabling it gives you Obsidian's own behavior back.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/HEAD/images/screenshots/screenshot-desktop-1.png"><img src="images/screenshots/screenshot-desktop-1.png" alt="A plugin sets status: done. Left: Obsidian. Right: this plugin" width="600"></a>

<details>
<summary>More screenshots</summary>

<div>
<a href="https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="A read-only plugin. Left: rewritten anyway. Right: kept" width="600"></a>
<a href="https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/HEAD/images/screenshots/screenshot-mobile-1.png"><img src="images/screenshots/screenshot-mobile-1.png" alt="A plugin sets status: done. Nothing else in the note moves" width="270"></a>
<a href="https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/blob/HEAD/images/screenshots/screenshot-mobile-2.png"><img src="images/screenshots/screenshot-mobile-2.png" alt="The same change without it: comments and quotes gone" width="270"></a>
</div>

</details>

<!-- markdownlint-enable MD033 -->

## Demo vault

**The documentation is a demo vault.** Its notes explain what changes and why, with buttons that edit a sample note's properties the same way other plugins do, so you can compare the stored text with the plugin on and off.

**[Start reading here](<./demo-vault/00 Start.md>)** — it is plain markdown, so it works on `GitHub` with nothing installed.

A copy of the vault ships with every release. You can access it via any of the following:

1. Running the **`Preserve Frontmatter Formatting`: Open demo vault** command, on desktop. The command is not available on mobile, so use the next option there.
2. Downloading `preserve-frontmatter-formatting-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/releases). It unzips into a single `preserve-frontmatter-formatting-demo-vault-<version>` folder.
3. Browsing its source in [`demo-vault/`](./demo-vault/README.md) in this repository.

## What it does

- **Only the changed property is rewritten.** Every other line of the block keeps its exact characters: comments, including the spacing before them, single and double quotes, blank lines, indentation, inline `[a, b]` lists, and folded or literal text. [01 Edit a property from any plugin](<./demo-vault/01 Edit a property from any plugin.md>)
- **A change that changes nothing writes nothing.** Obsidian rewrites the block even when a plugin only reads the properties, so a plugin that merely looks at your front matter can reformat it. With this plugin enabled, the note is left as it was. [01 Edit a property from any plugin](<./demo-vault/01 Edit a property from any plugin.md>)
- **It covers plugins without their cooperation.** Plugins that call `app.fileManager.processFrontMatter()` are covered by a patch of that method. Plugins built on `@mnaoumov/obsidian-lib` 6.0.0 or later write front matter through their own copy of the library, and this plugin switches that copy's formatting-preserving mode on for as long as it is enabled.

A value that **does** change is written in the default style, so a changed quoted string comes back unquoted, the same as Obsidian would write it.

## What it deliberately does not do

- **It never makes a note worse than Obsidian would.** When it cannot prove that a change can be spliced into the block faithfully, for example because the block uses YAML anchors and aliases, it falls back to Obsidian's own rewrite for that one change, exactly as if it were not installed.
- **It does not cover a plugin that writes the note's text itself**, bypassing both routes above.
- **It replaces `processFrontMatter()` for Markdown files rather than wrapping it**, because the formatting is lost inside that method, where a wrapper cannot reach. Another plugin that patched the same method **before** this one loaded is therefore not called for Markdown files; one that patches it **after** wraps this plugin as usual.
- **It keeps comments as well as the `yaml` library can place them, which is not perfectly.** That library documents its own comment handling as not completely stable, in particular for trailing comments. Comments on lines the change does not reach are never re-emitted at all, so they are safe. A comment beside a property that is removed or rewritten may go with it.

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin | Features | How `Preserve Frontmatter Formatting` differs |
| --- | --- | --- |
| [`yaml-comments`](https://github.com/alangrainger/obsidian-yaml-comments) | Unlisted BRAT starter; restores whole-line comments after `processFrontMatter()` | Same goal as `yaml-comments`; adds: inline comments, quotes, blank lines, indentation and inline lists; covers `obsidian-lib` writes |

Last searched for similar plugins on 2026-11-22.

## Installation

The plugin is available in [the official Community Plugins repository](https://community.obsidian.md/plugins/preserve-frontmatter-formatting).

### Beta versions

To install the latest beta release of this plugin (regardless if it is available in [the official Community Plugins repository](https://community.obsidian.md) or not), follow these steps:

1. Ensure you have the [BRAT plugin](https://community.obsidian.md/plugins/obsidian42-brat) installed and enabled.
2. Click [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting).
3. An Obsidian pop-up window should appear. In the window, click the `Add plugin` button once and wait a few seconds for the plugin to install.

## Debugging

By default, debug messages for this plugin (id: `preserve-frontmatter-formatting`) are hidden.

If you need to enable them refer to the [documentation](https://mnaoumov.dev/obsidian-lib/guides/debugging/).

## Changelog

All notable changes to this project will be documented in the [CHANGELOG](./CHANGELOG.md).

## Contributing

Contributions are welcome — see [CONTRIBUTING](./CONTRIBUTING.md) to get set up.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the **`Preserve Frontmatter Formatting`: Report a bug** command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
