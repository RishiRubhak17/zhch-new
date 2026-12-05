import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'src/**/*', '*.ts', '*.tsx', 'vite.config.ts'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
