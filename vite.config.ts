import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|avif)$/i;

function scanPublicImages(rootDir: string): string[] {
  const imagesRoot = path.resolve(rootDir, 'public/images');
  if (!fs.existsSync(imagesRoot)) return [];
  const results: string[] = [];

  const walk = (dir: string, relPrefix: string) => {
    const entries = fs.readdirSync(dir, {withFileTypes: true});
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(dir, entry.name);
      const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(fullPath, relPath);
      } else if (entry.isFile() && IMAGE_EXT_RE.test(entry.name)) {
        results.push(relPath);
      }
    }
  };

  walk(imagesRoot, '');
  results.sort();
  return results;
}

export default defineConfig(() => {
  const virtualId = 'virtual:promilia-static-media';
  const resolvedVirtualId = `\0${virtualId}`;

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Auto-discovers any character, kibo, or banner image files dropped into public/images/
      // so GitHub drag-and-drop uploads publish live on Netlify with zero DB/API configuration.
      {
        name: 'promilia-static-media-manifest',
        resolveId(id: string) {
          if (id === virtualId) return resolvedVirtualId;
          return null;
        },
        load(id: string) {
          if (id !== resolvedVirtualId) return null;
          const files = scanPublicImages(__dirname);
          return `export const STATIC_MEDIA_FILES = ${JSON.stringify(files)};`;
        },
      },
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
