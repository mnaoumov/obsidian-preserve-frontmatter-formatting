# Edit a property from any plugin

Every plugin that edits properties the documented way calls `app.fileManager.processFrontMatter()`. Obsidian parses the block into an object, lets the plugin change it, and then writes out the **whole** object again from scratch. That last step is where the formatting goes. Some of Obsidian's own edits go through the same method, so they lose it the same way.

With this plugin enabled, the write puts in only what changed. Every property the change does not reach keeps its exact characters.

## Try it

[The sample note](<./Materials/Sample note.md>) has a hand-formatted block: a comment line, a quoted dish name with a comment after it, an inline tag list, a blank line and extra spaces. Open it in **Source mode** beside this note, then press:

```codescript-toolkit-button
---
caption: Mark the sample note done
---
await require('/demoSetup.ts').toggleSampleNoteStatus(app);
```

The button calls `app.fileManager.processFrontMatter()` exactly as any other plugin would, and flips `status` between `draft` and `done`. Only that line changes. Press it again to flip it back.

Manual equivalent: change **status** in the note's **Properties** view.

To see what Obsidian does on its own, disable `Preserve Frontmatter Formatting` in **Settings -> Community plugins** and press the button again. The block comes back reformatted: no comments, no quotes, one tag per line. Put the note back the way it was with:

```codescript-toolkit-button
---
caption: Reset the sample note
---
await require('/demoSetup.ts').resetSampleNote(app);
```

## A change that changes nothing writes nothing

Obsidian rewrites the block even when the callback only **reads** it. So a plugin that merely looks at your properties can reformat them.

%% docs-site: vault-only %%

This button reads the sample note's properties through the same method and changes nothing:

```codescript-toolkit-button
---
caption: Read the sample note's properties
---
await require('/demoSetup.ts').readSampleNoteProperties(app);
```

%% docs-site: end %%

With this plugin enabled, a read-only call leaves the note byte for byte as it was.

## Which plugins it covers

- **Plugins that call `app.fileManager.processFrontMatter()`**, which is the documented API and what most plugins use.
- **Plugins built on `@mnaoumov/obsidian-lib`**, which write properties through their own copy of that library. They are covered while this plugin is enabled, with no change on their side. This needs a copy from 6.0.0 onwards.

It does not cover a plugin that writes the note's text itself, bypassing both.

## When it steps back

It never makes a note worse than Obsidian would have. If a block uses YAML that it cannot splice faithfully, for example anchors and aliases, the write falls back to Obsidian's own rewrite, exactly as if the plugin were not installed.

## What it leaves to Obsidian

- **A value that does change is written in the default style.** A changed quoted string comes back unquoted, the same as Obsidian would write it. Only the lines the change does not reach keep their characters.
- **It replaces `processFrontMatter()` for Markdown files rather than wrapping it**, because the formatting is lost inside that method, where a wrapper cannot reach. Another plugin that patched the same method **before** this one loaded is therefore not called for Markdown files; one that patches it **after** wraps this plugin as usual.
- **It keeps comments as well as the `yaml` library can place them, which is not perfectly.** That library documents its own comment handling as not completely stable, in particular for trailing comments. Comments on lines the change does not reach are never re-emitted at all, so they are safe. A comment beside a property that is removed or rewritten may go with it. When properties are reordered, each one takes the comment lines directly above it and the comment on its own line along.
