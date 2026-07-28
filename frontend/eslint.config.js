import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      react.configs.flat.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      // React 19 + the new JSX transform means React doesn't need to be
      // in scope, and prop-types aren't used in this codebase.
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      // This rule is very aggressive about the common "fetch on mount"
      // pattern (call an async loader from useEffect, which setStates on
      // resolve) — that pattern is intentional and used throughout the
      // data-fetching pages here, so it's disabled rather than rewritten
      // into more convoluted effects.
      'react-hooks/set-state-in-effect': 'off',
      // Contexts intentionally live alongside their providers in this
      // codebase rather than split into separate files.
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    files: ['src/test/**/*.{js,jsx}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node, vi: 'readonly' },
    },
  },
  {
    files: ['vite.config.js'],
    languageOptions: { globals: globals.node },
  },
])
