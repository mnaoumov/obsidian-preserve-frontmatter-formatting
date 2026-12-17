# Start here

%% docs-site: vault-only %%

Welcome to the [Preserve Frontmatter Formatting](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/) demo vault.

%% docs-site: end %%

%% docs-site: site-only

[Preserve Frontmatter Formatting](https://github.com/mnaoumov/obsidian-preserve-frontmatter-formatting/) is an [Obsidian](https://obsidian.md/) plugin that keeps your properties exactly as you typed them when another plugin, or Obsidian itself, changes one of them.

%%

**The problem.** When a plugin changes a single property, Obsidian rewrites all of the note's properties (the YAML frontmatter at the top of the note). Comments disappear, quotes are dropped, blank lines go, and inline lists such as `[a, b]` become one item per line. That happens even to the properties the plugin never touched, and even when it changed nothing at all.

**What this plugin does.** While it is enabled, a property change rewrites only the property that changed, and a change that changes nothing writes nothing. Everything else in the block keeps the exact characters you typed. It has no settings: installing it is the switch, and disabling it gives you Obsidian's own behavior back.

%% docs-site: vault-only %%

**Your first success, in under a minute.** Open [01 Edit a property from any plugin](<./01 Edit a property from any plugin.md>). Its buttons are code buttons: each one shows up as a captioned rectangle, **clicking it runs the code**, and any result appears as a notice. The `</>` toggle beside a button reveals the code it runs. Press **Mark the sample note done**, then open [the sample note](<./Materials/Sample note.md>) in Source mode. The comments, the quotes and the inline list are all still there.

%% docs-site: end %%

%% docs-site: site-only

**See it for yourself.** [Edit a property from any plugin](<./01 Edit a property from any plugin.md>) explains what happens to a hand-formatted note when a plugin changes one of its properties, which plugins are covered, and when the plugin steps back.

%%

## Features

- [01 Edit a property from any plugin](<./01 Edit a property from any plugin.md>)
