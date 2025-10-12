import { Component, effect, HostBinding, inject, signal } from '@angular/core';
import { RackScrewComponent } from '../equipment-rack/rack-screw/rack-screw';
import { QrwcAngularService } from '../services/qrwc-angular-service';

@Component({
  selector: 'app-core-24f',
  standalone: true,
  imports: [RackScrewComponent],
  templateUrl: './core-24f.html',
  styleUrl: './core-24f.scss',
})
export class Core24fComponent {
  @HostBinding('attr.data-rack-units') rackUnits = '1';

  // TODO - Inject the QRWC service into the core-24f component.
  readonly qrwc = inject(QrwcAngularService);

  // TODO - Create a signal to track the power state of the Core.
  // TODO - Bind the signal to the power LED in the UI.
  readonly power = this.qrwc.initialised;


  constructor() {

  }

  Page(): void {
    console.log('Page button pressed');
  }
  Identify(): void {
    console.log('Identify button pressed');
  }
}
