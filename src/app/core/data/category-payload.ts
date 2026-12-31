import type { Category } from '../models/category.model';
import type { CategoryApi } from '../models/api/category-api.model';
import { mapCategory } from '../mappers/category.mapper';

function normalizeEntry(value: unknown, depth = 0): Category {
    if (!value || typeof value !== 'object' || depth > 20) throw new Error('Invalid category entry');
    const raw = value as Record<string, unknown>;
    const item = ('categoryId' in raw ? mapCategory(raw as unknown as CategoryApi) : raw) as Partial<Category>;
    if (typeof item.id !== 'number' || !Number.isSafeInteger(item.id) || item.id <= 0 ||
        typeof item.name !== 'string' || !item.name.trim() ||
        typeof item.slug !== 'string' || !item.slug.trim() ||
        (item.children != null && !Array.isArray(item.children))) {
        throw new Error('Invalid category structure');
    }
    return {
        id: item.id,
        name: item.name,
        slug: item.slug,
        ...(typeof item.displayName === 'string' ? { displayName: item.displayName } : {}),
        ...(typeof item.image === 'string' ? { image: item.image } : {}),
        ...(item.children != null ? { children: item.children.map(child => normalizeEntry(child, depth + 1)) } : {})
    };
}

export function normalizeCategoryPayload(value: unknown): readonly Category[] {
    if (!Array.isArray(value)) throw new Error('Invalid category list');
    return value.map(entry => normalizeEntry(entry));
}
