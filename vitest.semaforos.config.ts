import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

export default mergeConfig(viteConfig, defineConfig({
  test: {
    environment: 'jsdom',
    include: ['test/semaforos/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
}));
