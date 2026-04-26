import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        exclude: ['dist/**', '**/node_modules/**'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            include: ['src/services/**/*.ts'],
            exclude: [],
            thresholds: {
                branches: 60,
                functions: 70,
                lines: 70,
            },
        },
    },
});
