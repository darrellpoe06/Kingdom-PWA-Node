// Test-only build of the Academy page as it will be on launch day: the one launch switch is turned on in the
// built copy (never in the source). The build fails if the switch is not where it is expected.
import { defineConfig, loadConfigFromFile, mergeConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('./', import.meta.url));
const SWITCH = 'export const LAUNCHED = false;';

const launched = () => {
  let seen = false;
  return {
    name: 'academy-launched',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/modules/academy/launch.js')) return null;
      if (!code.includes(SWITCH)) throw new Error('the launch switch moved');
      seen = true;
      return code.replace(SWITCH, 'export const LAUNCHED = true;');
    },
    buildEnd() {
      if (!seen) throw new Error('the launch switch was never built');
    },
  };
};

export default defineConfig(async (env) => {
  const base = (await loadConfigFromFile(env, `${app}vite.config.js`, app)).config;
  const config = mergeConfig(base, { root: app, plugins: [launched()], build: { emptyOutDir: true } });
  // The service-worker stamp expects the normal output folder; this throwaway build installs no worker.
  config.plugins = config.plugins.flat().filter((p) => p?.name !== 'sw-version-stamp');
  config.build.rollupOptions = { ...config.build.rollupOptions, input: { academy: `${app}academy/index.html` } };
  return config;
});
