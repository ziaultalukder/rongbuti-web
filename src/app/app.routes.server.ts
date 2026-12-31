import { RenderMode, ServerRoute } from '@angular/ssr';

// Keep browser-local customer/demo data out of SSR-rendered customer pages.
// The wildcard must follow all explicit routes.
export const serverRoutes: ServerRoute[] = [
  ...[
    'login', 'register', 'forgot-password', 'wishlist', 'order-tracking',
    'cart', 'checkout', 'account', 'account/orders', 'account/orders/:invoice',
    'account/profile', 'account/addresses', 'account/change-password'
  ].map((path): ServerRoute => ({
    path,
    renderMode: RenderMode.Client,
    headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' }
  })),
  {
    path: '**',
    renderMode: RenderMode.Server
  }
];
