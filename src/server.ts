import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { SEO_CONFIG, publishedOrigin } from './app/core/seo/seo.config';
import { buildRobots, buildSitemap, isPrivateRoute } from './app/core/seo/seo-page';
import { DEMO_PRODUCTS } from './app/features/products/data/demo-products';
import { readServerCategories } from './app/core/data/server-categories';
import { HOME_PRODUCT_API } from './app/core/data/home-product-api.config';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// Demo storefront is intentionally not indexable. Customer routes stay
// private to search engines even after a production origin is configured.
// noindex is not authentication; staging should also be access-controlled.
app.use((req, res, next) => {
  if (!publishedOrigin(SEO_CONFIG) || isPrivateRoute(req.path.replace(/\/+$/, '')) || req.path === '/search') {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  if (isPrivateRoute(req.path.replace(/\/+$/, ''))) res.setHeader('Cache-Control', 'no-store');
  next();
});

// Dynamic endpoints must precede static files and Angular's catch-all handler.
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').setHeader('Cache-Control', 'no-cache');
  res.send(buildRobots(SEO_CONFIG));
});

app.get('/sitemap.xml', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  if (!publishedOrigin(SEO_CONFIG)) {
    res.status(404).type('text/plain').send('Sitemap is disabled until the approved production domain and catalog are configured.');
    return;
  }
  const sitemap = buildSitemap(SEO_CONFIG, DEMO_PRODUCTS, readServerCategories() ?? []);
  if (sitemap === null) {
    res.status(503).type('text/plain').send('Sitemap is not available.');
    return;
  }
  res.type('application/xml').send(sitemap);
});

// Proxy only the known public GET endpoint, not arbitrary backend URLs.
// Browser cookies/auth headers and query params are not forwarded.
app.get(HOME_PRODUCT_API.path, async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const upstream = await fetch(new URL(HOME_PRODUCT_API.path, HOME_PRODUCT_API.baseUrl), {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(HOME_PRODUCT_API.timeoutMs)
    });
    if (!upstream.ok) {
      res.status(502).json({ message: 'Unable to load products.' });
      return;
    }
    const payload: unknown = await upstream.json();
    if (!Array.isArray(payload)) {
      res.status(502).json({ message: 'Invalid product list response.' });
      return;
    }
    res.json(payload);
  } catch {
    res.status(502).json({ message: 'Unable to load products.' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1h',
    setHeaders: (res, filePath) => {
      const file = filePath.split(/[\\/]/).pop() ?? '';
      if (file.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (/^(?:main|polyfills|chunk|styles)-[A-Z0-9]{8,}\.(?:m?js|css)$/.test(file)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (file.endsWith('.json')) {
        res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
      }
    },
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
