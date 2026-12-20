import tseslint from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
export default tseslint.config({ignores:['dist','node_modules','playwright-report','test-results','artifacts/phase902/dist-before/**','artifacts/phase92/dist-before/**','artifacts/phase921/dist-before/**','artifacts/phase932/dist-before/**']},...tseslint.configs.recommended,{files:['src/**/*.{ts,tsx}'],languageOptions:{globals:globals.browser},plugins:{'react-hooks':hooks},rules:{'react-hooks/rules-of-hooks':'error','react-hooks/exhaustive-deps':'warn'}});
