import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      '.expo/**',
      'dist/**',
      '.agents/**',
      'ari-sten-or-gestao-fisioterapica/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['**/*.{ts,tsx}'], rules: { 'no-undef': 'off' } },
  {
    files: ['qa-web/**/*.mjs'],
    languageOptions: {
      globals: {
        document: 'readonly',
        TextEncoder: 'readonly',
        performance: 'readonly',
        window: 'readonly',
      },
    },
  },
);
