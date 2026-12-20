import { parseFrontmatter } from '@mnaoumov/obsidian-lib/frontmatter';
import { enableFrontmatterFormattingPreservation } from '@mnaoumov/obsidian-lib/frontmatter-formatting';
import {
  beforeEach,
  describe,
  expect,
  it
} from 'vitest';

import { processFrontMatterContent } from './process-front-matter-content.ts';

const BODY = 'Body text\n';

describe('processFrontMatterContent', () => {
  beforeEach(() => {
    // The component registers the engine before this transform is ever reached; `@mnaoumov/obsidian-dev-toolkit/vitest-setup`
    // resets the registration between tests.
    enableFrontmatterFormattingPreservation();
  });

  it('should keep the comments, quoting, blank lines and inline lists of every property the change does not reach', () => {
    const content = `---\ntitle: "Old"   # the working title\ntags: [a, b]\n\nstatus: 'draft'\n---\n${BODY}`;

    const result = processFrontMatterContent(content, (frontmatter) => {
      frontmatter['status'] = 'done';
    });

    expect(result).toBe(`---\ntitle: "Old"   # the working title\ntags: [a, b]\n\nstatus: done\n---\n${BODY}`);
  });

  it('should return the content unchanged when the callback changes nothing', () => {
    const content = `---\ntitle:    "Old"   # spacing a re-stringify would lose\n---\n${BODY}`;

    expect(processFrontMatterContent(content, () => {
      // A read-only callback.
    })).toBe(content);
  });

  it('should write a change that only reorders the keys', () => {
    const content = `---\na: 1   # first\nb: 2\nc: 3\n---\n${BODY}`;

    const result = processFrontMatterContent(content, (frontmatter) => {
      const entries = Object.entries(frontmatter);
      for (const [key] of entries) {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- The reorder idiom deletes every key.
        delete frontmatter[key];
      }
      for (const [key, value] of entries.reverse()) {
        frontmatter[key] = value;
      }
    });

    expect(Object.keys(parseFrontmatter(result))).toEqual(['c', 'b', 'a']);
    expect(result).toContain('# first');
  });

  // The engine of `@mnaoumov/obsidian-lib` up to 14.0.1 leaves the comments above the FIRST key at the top of the block
  // on a reorder, above whichever key became first; every other comment already moves with its key. Turn this into a
  // plain `it` once the dependency carries the engine fix.
  it.fails('should move every key of a reorder together with its own-line and trailing comments', () => {
    const content = `---\n# echo\nalpha: bravo # foxtrot\n# golf\ncharlie: delta # hotel\n---\n${BODY}`;

    const result = processFrontMatterContent(content, (frontmatter) => {
      delete frontmatter['alpha'];
      delete frontmatter['charlie'];
      frontmatter['charlie'] = 'delta';
      frontmatter['alpha'] = 'bravo';
    });

    expect(result).toBe(`---\n# golf\ncharlie: delta # hotel\n# echo\nalpha: bravo # foxtrot\n---\n${BODY}`);
  });

  // The guard lets a nested reorder through, but `@mnaoumov/obsidian-lib`' engine still keeps a deep-equal nested
  // mapping's old node, order included. Turn this into a plain `it` once the engine writes nested reorders.
  it.fails('should write a change that only reorders the keys of a nested mapping', () => {
    const content = `---\nnested:\n  a: 1\n  b: 2\n---\n${BODY}`;

    const result = processFrontMatterContent(content, (frontmatter) => {
      frontmatter['nested'] = Object.fromEntries(Object.entries(frontmatter['nested'] as object).reverse());
    });

    expect(Object.keys(parseFrontmatter(result)['nested'] as object)).toEqual(['b', 'a']);
  });

  it('should return the content unchanged when the callback leaves a list of mappings as it was', () => {
    const content = `---\nitems:\n  - a:   1\n    b: 2\n---\n${BODY}`;

    expect(processFrontMatterContent(content, () => {
      // A read-only callback.
    })).toBe(content);
  });

  it('should leave an empty block alone when the callback changes nothing', () => {
    const content = `---\n---\n${BODY}`;

    expect(processFrontMatterContent(content, () => {
      // A read-only callback.
    })).toBe(content);
  });

  it('should hand the callback an empty object when the block is not a mapping', () => {
    const content = `---\njust a scalar\n---\n${BODY}`;
    let received: unknown;

    const result = processFrontMatterContent(content, (frontmatter) => {
      received = { ...frontmatter };
    });

    expect(received).toEqual({});
    expect(result).toBe(content);
  });

  it('should replace a non-mapping block when the callback adds a property', () => {
    const content = `---\njust a scalar\n---\n${BODY}`;

    const result = processFrontMatterContent(content, (frontmatter) => {
      frontmatter['title'] = 'New';
    });

    // The engine declines a block it cannot read as a mapping, so this one takes the whole-block rewrite.
    expect(parseFrontmatter(result)).toEqual({ title: 'New' });
    expect(result.endsWith(`---\n${BODY}`)).toBe(true);
  });

  it('should delete the whole block when the callback empties it', () => {
    const content = `---\ntitle: Old\n---\n${BODY}`;

    const result = processFrontMatterContent(content, (frontmatter) => {
      delete frontmatter['title'];
    });

    expect(result).toBe(BODY);
  });

  it('should create a block when the note has none', () => {
    const result = processFrontMatterContent(BODY, (frontmatter) => {
      frontmatter['title'] = 'New';
    });

    expect(result).toBe(`---\ntitle: New\n---\n${BODY}`);
  });

  it('should leave a note with no block unchanged when the callback adds nothing', () => {
    expect(processFrontMatterContent(BODY, () => {
      // A read-only callback.
    })).toBe(BODY);
  });

  it('should let an error thrown by the callback propagate', () => {
    const content = `---\ntitle: Old\n---\n${BODY}`;

    expect(() =>
      processFrontMatterContent(content, () => {
        throw new Error('callback failed');
      })
    ).toThrow('callback failed');
  });
});
