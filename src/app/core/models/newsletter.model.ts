export interface NewsletterRequest {
  readonly email: string;
  readonly consent: boolean;
}

export interface NewsletterResponse {
  readonly success: boolean;
  readonly message: string;
}

export type NewsletterStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'error'
  | 'demo';