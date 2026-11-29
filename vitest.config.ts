import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

// Solo para las pruebas de M03 (test/m03). No modifica vite.config.ts ni el build.
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      include: ['test/m03/**/*.test.{ts,tsx}'],
      setupFiles: ['test/m03/setup.ts'],
      restoreMocks: true,
    },
  }),
);
