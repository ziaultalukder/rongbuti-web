// UI-only validation rules, independent of the future authentication API.
export type AuthMode = 'login' | 'register' | 'forgot-password';

export function resolveAuthMode(value: unknown): AuthMode {
  return value === 'register' || value === 'forgot-password' ? value : 'login';
}

export function normalizeMobile(value: string): string | null {
  const cleaned = value.trim().replace(/[\s-]/g, '');
  const local = cleaned.replace(/^\+?880(?=1)/, '0');
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
}

export function isValidEmail(value: string): boolean {
  const email = value.trim();
  return email.length <= 150 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidIdentifier(value: string): boolean {
  return normalizeMobile(value) !== null || isValidEmail(value);
}

// The demo supports only a known internal checkout return route.
// Never forward an untrusted URL into redirects or RouterLink.
export function checkoutReturnPath(value: string | null): '/checkout' | null {
  return value === '/checkout' ? '/checkout' : null;
}

export function isValidNewPassword(value: string): boolean {
  return value.length >= 8 && value.length <= 128 && value.trim().length > 0;
}
