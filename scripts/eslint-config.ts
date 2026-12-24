import type { Linter } from 'eslint';

import { defineEslintConfigs } from '@mnaoumov/obsidian-dev-toolkit/linters/eslint-config';
import { defineConfig } from 'eslint/config';

export const configs: Linter.Config[] = defineEslintConfigs({
  customConfigs() {
    return defineConfig(
      {
        rules: {
          'obsidianmd/ui/sentence-case': [
            'error',
            {
              brands: [
                'React',
                'Svelte'
              ]
            }
          ]
        }
      },
      {
        files: ['demo-vault/_assets/CodeScriptToolkit/demoSetup.ts'],
        rules: {
          // The demo buttons write `status` as another plugin would: it is the note's own data, not a setting.
          'obsidian-dev-toolkit/note-settings-under-plugin-key': ['error', { allowedKeys: ['status'] }]
        }
      }
    );
  }
});
