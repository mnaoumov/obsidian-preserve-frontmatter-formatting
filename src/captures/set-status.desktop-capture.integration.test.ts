/**
 * @file
 *
 * Records the README's hero film: the same property write made by another plugin, once with this plugin
 * disabled and once with it enabled, on two copies of one hand-formatted note shown side by side.
 *
 * It writes PNG frames and a manifest into `demo-films/set-status/` through `startFilm()`, and
 * `npm run capture:films` then encodes them into `images/films/` with `encode-demo-films`. The frames are
 * ignored by git; the GIF, the MP4 and the poster are committed.
 *
 * **The plugin renders nothing**, so the film shows what it changes: the stored TEXT of the notes, in Source
 * mode, since Live Preview's Properties table hides every character this plugin keeps. The writes are real
 * `app.fileManager.processFrontMatter()` calls, the route every other plugin takes, and the plugin is toggled
 * with `disablePlugin` / `enablePlugin` around the left note's write, the switch a reader flips in Settings.
 *
 * **The film ends on the frame it began with**, so the GIF does not jump when it repeats: the last step puts
 * both notes' text back. The panes are opened once and reused, so no tab gains a history, and the editor is
 * blurred before each still, so no caret blink tells two frames apart.
 *
 * Excluded from `npm run test:integration` by its file name, and routed by file to the
 * `capture-films:desktop` project in `scripts/vitest-config.ts`.
 */

import { startFilm } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import dedent from 'dedent';
import { join } from 'node:path';
import process from 'node:process';
// Renamed on purpose: a module-scope `sleep` would shadow the Obsidian runtime global the closures call.
import { setTimeout as sleepInNode } from 'node:timers/promises';
import {
  applyObsidianTheme,
  captureObsidianScreenshot,
  evalInObsidian,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

const PLUGIN_ID = 'preserve-frontmatter-formatting';

/**
 * The README film shape: 1200x720 CSS pixels, shown at width 600.
 */
const WIDTH_IN_PIXELS = 1200;
const HEIGHT_IN_PIXELS = 720;

const FILMS_DIRECTORY = join(process.cwd(), 'demo-films');
const FILM_NAME = 'set-status';

const TEST_TIMEOUT_IN_MILLISECONDS = 600_000;

/**
 * A render settle: an awaited write says the text has arrived, never that its pixels have.
 */
const SETTLE_DELAY_IN_MILLISECONDS = 1500;

/*
 * Hand-formatted the way people actually keep front matter: a heading comment, a trailing comment, deliberate
 * quotes, an inline list and a blank line. Obsidian's own rewrite changes every one of those.
 */
const FORMATTED_NOTE = dedent`
  ---
  # Recipe card: kept by hand, edited by plugins.
  title: "Blueberry pancakes"
  tags: [breakfast, sweet]   # inline on purpose

  servings: 4
  prep: '15 min'
  status: draft
  ---

  Mix, rest for ten minutes, fry.\n
`;

const WITHOUT_PLUGIN_NOTE_PATH = 'Without the plugin.md';
const WITH_PLUGIN_NOTE_PATH = 'With the plugin.md';

beforeAll(async () => {
  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });

  await evalInObsidian({
    async callback({
      app,
      FORMATTED_NOTE: note,
      WITH_PLUGIN_NOTE_PATH: withPath,
      WITHOUT_PLUGIN_NOTE_PATH: withoutPath
    }) {
      // The notes are the picture: both sidebars would only take width from them.
      app.workspace.leftSplit.collapse();
      app.workspace.rightSplit.collapse();

      for (const path of [withoutPath, withPath]) {
        if (!app.vault.getFileByPath(path)) {
          await app.vault.create(path, note);
        }
      }

      const previousLeaves = [...app.workspace.getLeavesOfType('markdown'), ...app.workspace.getLeavesOfType('empty')];
      const leftLeaf = app.workspace.getLeaf('tab');
      await leftLeaf.setViewState({
        state: { file: withoutPath, mode: 'source', source: true },
        type: 'markdown'
      });
      for (const previousLeaf of previousLeaves) {
        if (previousLeaf !== leftLeaf) {
          previousLeaf.detach();
        }
      }
      const rightLeaf = app.workspace.createLeafBySplit(leftLeaf, 'vertical');
      await rightLeaf.setViewState({
        state: { file: withPath, mode: 'source', source: true },
        type: 'markdown'
      });
      app.workspace.setActiveLeaf(rightLeaf, { focus: false });
    },
    input: { FORMATTED_NOTE, WITH_PLUGIN_NOTE_PATH, WITHOUT_PLUGIN_NOTE_PATH },
    vaultPath: vaultPath()
  });

  await settle();
}, TEST_TIMEOUT_IN_MILLISECONDS);

describe('desktop demo film', () => {
  it('set-status - one property set by another plugin, without and with this plugin', async () => {
    await resetNotes();

    const film = await startFilm({ filmsFolder: FILMS_DIRECTORY, name: FILM_NAME, theme: 'dark' });

    await film.shot(await shoot(), { caption: 'One hand-formatted note, twice. A plugin will set status: done', hold: 2.5 });

    const withoutText = await setStatusDone(WITHOUT_PLUGIN_NOTE_PATH, false);
    expect(withoutText).not.toContain('#');
    await film.shot(await shoot(), { caption: 'Without this plugin: comments, quotes and the inline list are gone', hold: 3 });

    const withText = await setStatusDone(WITH_PLUGIN_NOTE_PATH, true);
    expect(withText).toBe(FORMATTED_NOTE.replace('status: draft', 'status: done'));
    await film.shot(await shoot(), { caption: 'With it: only status changes, every other character stays', hold: 3.5 });

    await resetNotes();
    await film.shot(await shoot(), { caption: 'One hand-formatted note, twice. A plugin will set status: done', hold: 0.5 });

    const manifest = await film.finish();
    expect(manifest.frames).toHaveLength(4);
  }, TEST_TIMEOUT_IN_MILLISECONDS);
});

/**
 * Puts both notes' text back to the hand-formatted original.
 */
async function resetNotes(): Promise<void> {
  await evalInObsidian({
    async callback({
      app,
      FORMATTED_NOTE: note,
      WITH_PLUGIN_NOTE_PATH: withPath,
      WITHOUT_PLUGIN_NOTE_PATH: withoutPath
    }) {
      for (const path of [withoutPath, withPath]) {
        const file = app.vault.getFileByPath(path);
        if (!file) {
          throw new Error(`The note is missing: ${path}`);
        }
        await app.vault.modify(file, note);
      }
    },
    input: { FORMATTED_NOTE, WITH_PLUGIN_NOTE_PATH, WITHOUT_PLUGIN_NOTE_PATH },
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Sets `status` to `done` through `app.fileManager.processFrontMatter()`, as another plugin would.
 *
 * @param path - The note to write.
 * @param isPluginEnabled - Whether this plugin is enabled during the write.
 * @returns The stored text of the note after the write.
 */
async function setStatusDone(path: string, isPluginEnabled: boolean): Promise<string> {
  const text = await evalInObsidian({
    async callback({ app, isPluginEnabled: shouldEnable, path: notePath, PLUGIN_ID: pluginId }): Promise<string> {
      const file = app.vault.getFileByPath(notePath);
      if (!file) {
        throw new Error(`The note is missing: ${notePath}`);
      }

      if (!shouldEnable) {
        await app.plugins.disablePlugin(pluginId);
      }
      try {
        await app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
          frontmatter['status'] = 'done';
        });
      } finally {
        if (!shouldEnable) {
          await app.plugins.enablePlugin(pluginId);
        }
      }
      return await app.vault.read(file);
    },
    input: { isPluginEnabled, path, PLUGIN_ID },
    vaultPath: vaultPath()
  });
  await settle();
  return text;
}

/**
 * Waits for the render, then takes the focus out of the editor, so no caret blink differs between frames.
 */
async function settle(): Promise<void> {
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
  await evalInObsidian({
    callback() {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    vaultPath: vaultPath()
  });
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
}

async function shoot(): Promise<Uint8Array> {
  const bytes = await captureObsidianScreenshot({
    heightInPixels: HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: WIDTH_IN_PIXELS
  });

  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  return bytes;
}

function vaultPath(): string {
  return getTemporaryVault().path;
}
