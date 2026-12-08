import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const rootImg = path.resolve(__dirname, 'img');
          const distImg = path.resolve(distDir, 'img');
          if (fs.existsSync(distDir) && fs.existsSync(rootImg)) {
            fs.cpSync(rootImg, distImg, {recursive: true, force: true});
          }
          const rootLang = path.resolve(__dirname, 'lang');
          const distLang = path.resolve(distDir, 'lang');
          if (fs.existsSync(distDir) && fs.existsSync(rootLang)) {
            fs.cpSync(rootLang, distLang, {recursive: true, force: true});
          }
          const rootList = path.resolve(__dirname, 'list');
          const distList = path.resolve(distDir, 'list');
          if (fs.existsSync(distDir) && fs.existsSync(rootList)) {
            fs.cpSync(rootList, distList, {recursive: true, force: true});
          }
          const rootAd = path.resolve(__dirname, 'ad');
          const distAd = path.resolve(distDir, 'ad');
          if (fs.existsSync(distDir) && fs.existsSync(rootAd)) {
            fs.cpSync(rootAd, distAd, {recursive: true, force: true});
          }
          const rootJs = path.resolve(__dirname, 'js');
          const distJs = path.resolve(distDir, 'js');
          if (fs.existsSync(distDir) && fs.existsSync(rootJs)) {
            fs.cpSync(rootJs, distJs, {recursive: true, force: true});
          }
          const rootZip = path.resolve(__dirname, 'listed-shopping-list.zip');
          const distZip = path.resolve(distDir, 'listed-shopping-list.zip');
          if (fs.existsSync(distDir) && fs.existsSync(rootZip)) {
            fs.copyFileSync(rootZip, distZip);
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
