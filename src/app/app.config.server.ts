import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { SSR_CATEGORIES } from './core/data/category-bootstrap';
import { readServerCategories } from './core/data/server-categories';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    { provide: SSR_CATEGORIES, useFactory: () => readServerCategories() }
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
