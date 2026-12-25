import { Injectable } from '@angular/core';

import {
    Observable,
    of
} from 'rxjs';

import {
    NewsletterRequest,
    NewsletterResponse
} from '../models/newsletter.model';

@Injectable({
    providedIn: 'root'
})
export class NewsletterService {

    readonly demoMode = true;

    subscribe(
        request: NewsletterRequest
    ): Observable<NewsletterResponse> {

        if (!request.consent) {
            return of({
                success: false,
                message: 'Please provide your consent.'
            });
        }

        return of({
            success: true,
            message:
                'Email validated successfully. ' +
                'Newsletter subscription is not yet active.'
        });
    }
}