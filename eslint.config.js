import { defineConfig } from 'eslint/config'
import js from '@eslint/js'
import globals from 'globals'
import eslintPluginPrettier from 'eslint-plugin-prettier'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import playwright from 'eslint-plugin-playwright'

export default defineConfig([
  {
    ignores: ['playwright-report/', 'test-results/', 'docker/', 'node_modules/']
  },

  js.configs.recommended,

  {
    ...playwright.configs['flat/recommended'],
    files: ['test/**/*.spec.js'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/expect-expect': [
        'warn',
        {
          assertFunctionNames: [
            'assertInvitationSent',
            'assertInvitationDetails',
            'assertInvitationAccepted',
            'assertInvitationDeclined',
            'assertDelegatedHoldings'
          ]
        }
      ]
    }
  },

  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node
      }
    },
    plugins: {
      prettier: eslintPluginPrettier
    },
    rules: {
      'prettier/prettier': 'error',
      'no-console': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }]
    }
  },

  eslintConfigPrettier
])
