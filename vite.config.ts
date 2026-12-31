import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {
  SITEMAP_CANONICAL_ORIGIN,
  extractReadySlugsFromRegistrySource,
  generateRobotsTxt,
  generateSitemapXml,
} from './src/utils/sitemap';

function buildSitemapFromRegistry(rootDir: string): string {
  const registryPath = path.resolve(rootDir, 'src/data/experimentsRegistry.ts');
  const source = fs.existsSync(registryPath)
    ? fs.readFileSync(registryPath, 'utf-8')
    : '';
  const readySlugs = extractReadySlugsFromRegistrySource(source);
  const lastmod = new Date().toISOString().slice(0, 10);
  return generateSitemapXml(SITEMAP_CANONICAL_ORIGIN, readySlugs, lastmod);
}

function registrySitemapPlugin(): Plugin {
  return {
    name: 'registry-sitemap-generator',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        if (urlPath === '/sitemap.xml') {
          const xml = buildSitemapFromRegistry(__dirname);
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.statusCode = 200;
          res.end(xml);
          return;
        }
        if (urlPath === '/robots.txt') {
          const robotsPath = path.resolve(__dirname, 'public/robots.txt');
          const txt = fs.existsSync(robotsPath)
            ? fs.readFileSync(robotsPath, 'utf-8')
            : generateRobotsTxt(SITEMAP_CANONICAL_ORIGIN);
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.statusCode = 200;
          res.end(txt);
          return;
        }
        next();
      });
    },
    buildStart() {
      const publicDir = path.resolve(__dirname, 'public');
      fs.mkdirSync(publicDir, {recursive: true});
      const xml = buildSitemapFromRegistry(__dirname);
      fs.writeFileSync(path.resolve(publicDir, 'sitemap.xml'), xml, 'utf-8');
      const robotsPath = path.resolve(publicDir, 'robots.txt');
      if (!fs.existsSync(robotsPath)) {
        fs.writeFileSync(
          robotsPath,
          generateRobotsTxt(SITEMAP_CANONICAL_ORIGIN),
          'utf-8'
        );
      }
    },
    closeBundle(error?: Error) {
      if (error) return;
      const distDir = path.resolve(__dirname, 'dist');
      if (fs.existsSync(distDir)) {
        const xml = buildSitemapFromRegistry(__dirname);
        fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), xml, 'utf-8');
        const publicRobots = path.resolve(__dirname, 'public/robots.txt');
        const robotsTxt = fs.existsSync(publicRobots)
          ? fs.readFileSync(publicRobots, 'utf-8')
          : generateRobotsTxt(SITEMAP_CANONICAL_ORIGIN);
        fs.writeFileSync(path.resolve(distDir, 'robots.txt'), robotsTxt, 'utf-8');
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react({ jsxImportSource: 'formula-jsx' }),
      tailwindcss(),
      registrySitemapPlugin(),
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
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
      exclude: ['formula-jsx', 'formula-jsx/jsx-runtime', 'formula-jsx/jsx-dev-runtime'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
        'formula-jsx': path.resolve(__dirname, 'src/formula-jsx'),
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
