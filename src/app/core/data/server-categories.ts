// Node-only: never import this file in a browser component or app.config.ts.
import { readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Category } from '../models/category.model';
import { normalizeCategoryPayload } from './category-payload';

const MAX_BYTES = 2 * 1024 * 1024;

// Known local asset locations only; do not fetch a URL built from request headers.
const FIXTURE_PATHS = [
    join(import.meta.dirname, '../browser/data/categories.json'),
    resolve(process.cwd(), 'public/data/categories.json'),
    resolve(process.cwd(), 'src/assets/data/categories.json')
];

let cached: { path: string; signature: string; categories: readonly Category[] } | null = null;

/** Returns null (not an empty array) when no usable local fixture exists. */
export function readServerCategories(paths: readonly string[] = FIXTURE_PATHS): readonly Category[] | null {
    for (const path of paths) {
        try {
            const stat = statSync(path);
            if (!stat.isFile() || stat.size > MAX_BYTES) continue;
            const signature = stat.mtimeMs + ':' + stat.size;
            if (cached?.path === path && cached.signature === signature) return cached.categories;
            const categories = normalizeCategoryPayload(JSON.parse(readFileSync(path, 'utf8')));
            cached = { path, signature, categories };
            return categories;
        } catch { /* Browser retains the existing HTTP load/retry when fixture is unavailable. */ }
    }
    return null;
}
