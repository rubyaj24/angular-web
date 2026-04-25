import { Component } from '@angular/core';
import { PricingComponent } from './components/pricing/pricing.component';

@Component({
  selector: 'app-root',
  imports: [PricingComponent],
  template: '<app-pricing></app-pricing>',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'dynamic-pricing';
}
