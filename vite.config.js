import { defineConfig } from 'vite';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';
import { resolve } from 'path';

export default defineConfig({
  plugins: [cssInjectedByJsPlugin()],
  server: {
    host: true,
    allowedHosts: ['localhost', '127.0.0.1']
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'DrumBibliography',
      formats: ['es', 'umd'],
      fileName: (format) => `drum-bibliography.${format === 'es' ? 'js' : 'umd.cjs'}`
    },
    rollupOptions: {
      output: {
        assetFileNames: 'drum-bibliography.[ext]'
      }
    }
  }
});
