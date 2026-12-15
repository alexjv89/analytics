import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MOCK_PREFIX = '\0storybook-action-mock:';
const SRC_DIR = fileURLToPath(new URL('../src/', import.meta.url));

/**
 * Stories run in the browser, so server actions can't reach the database. Every import of an
 * `action.js` from `src/` resolves to a module with the same export names, each a `fn()` mock.
 * @returns {import('vite').Plugin}
 */
function mockServerActions() {
  return {
    name: 'mock-server-actions',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (!/\/action(?:\.js)?$/.test(source) || !importer || importer.startsWith(MOCK_PREFIX)) return null;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      return resolved?.id.startsWith(SRC_DIR) ? MOCK_PREFIX + resolved.id : null;
    },
    load(id) {
      if (!id.startsWith(MOCK_PREFIX)) return null;
      const source = readFileSync(id.slice(MOCK_PREFIX.length), 'utf8');
      const names = [...source.matchAll(/export\s+(?:async\s+)?(?:function\s*\*?|const|let)\s+(\w+)/g)].map((m) => m[1]);
      return [
        `import { createMockAction } from ${JSON.stringify(fileURLToPath(new URL('./mocks/action.js', import.meta.url)))};`,
        ...names.map((name) => `export const ${name} = createMockAction(${JSON.stringify(name)});`),
      ].join('\n');
    },
  };
}

/** @type {import('@storybook/nextjs-vite').StorybookConfig} */
const config = {
  framework: '@storybook/nextjs-vite',
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  staticDirs: ['../public'],
  viteFinal: async (vite_config) => {
    vite_config.plugins = [mockServerActions(), ...(vite_config.plugins || [])];
    // jsconfig.json's `@/*` path: the Next.js Vite plugin reads tsconfig.json only.
    const alias = vite_config.resolve?.alias || [];
    vite_config.resolve = {
      ...vite_config.resolve,
      alias: [
        { find: /^@\//, replacement: SRC_DIR },
        ...(Array.isArray(alias) ? alias : Object.entries(alias).map(([find, replacement]) => ({ find, replacement }))),
      ],
    };
    // Vite finds prop-types and react-dom late on a cold cache, and the reload it causes fails the test run.
    vite_config.optimizeDeps = {
      ...vite_config.optimizeDeps,
      include: [...(vite_config.optimizeDeps?.include || []), 'prop-types', 'react-dom'],
    };
    return vite_config;
  },
};

export default config;
