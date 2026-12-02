import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'course-glossary',
    transformIndexHtml() {
      const source = readFileSync(new URL('../../courses/glossary.js', import.meta.url), 'utf8');
      if (/<\/script/i.test(source)) throw new Error('Glossary contains an inline script terminator');
      return [{ tag: 'script', attrs: { 'data-course': 'circuits' }, children: source, injectTo: 'body' }];
    },
  }],
  build: {
    outDir: 'dist',
    rollupOptions: { input: { workbench: 'index.html', classic: 'classic.html' } },
    sourcemap: false,
  },
});
