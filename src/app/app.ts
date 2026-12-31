import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StorefrontFeedback } from './shared/components/storefront-feedback/storefront-feedback';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, StorefrontFeedback],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}