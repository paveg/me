import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

export default defineConfig(async (env) =>
  mergeConfig(await viteConfig(env), {
    test: {
      include: ['tests/unit/**/*.test.{ts,tsx}'],
    },
  }),
);
