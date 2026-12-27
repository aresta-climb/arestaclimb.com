import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.js'],
      exclude: ['src/main.js'], // Temporariamente excluído até o saneamento do PR 2
      thresholds: {
        lines: 99,
        functions: 100,
        branches: 86,
        statements: 99,
        'src/validadorArquiteturaTestes.js': {
          lines: 100,
          functions: 100,
          branches: 100,
          statements: 100,
        },
        'src/fakes/**/*.js': {
          lines: 100,
          functions: 100,
          branches: 100,
          statements: 100,
        },
      },
    },
  },
})
