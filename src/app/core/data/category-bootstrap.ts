import { InjectionToken, makeStateKey } from '@angular/core';
import type { Category } from '../models/category.model';

export const SSR_CATEGORIES = new InjectionToken<readonly Category[] | null>('Public SSR category fixture');
export const CATEGORY_STATE_KEY = makeStateKey<readonly Category[] | null>('rongbuti.public-categories.v1');
