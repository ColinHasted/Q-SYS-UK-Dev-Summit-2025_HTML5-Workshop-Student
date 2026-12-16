// Import Angular core functionality and lifecycle hooks
import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';

// Import our custom QRWC service for Q-SYS communication
import { QrwcAngularService } from './services/qrwc-angular-service';

// Import the local settings (Core address and access key)
import { environment } from '../environments/environment';

// Import UI components for the equipment rack visualization
import { EquipmentRack } from './equipment-rack/equipment-rack';
import { VentPlateComponent } from './equipment-rack/vent-plate/vent-plate';
import { Core24fComponent } from './core-24f/core-24f';
import { BlankPanelComponent } from './equipment-rack/blank-panel/blank-panel';
import { PinkNoiseComponent } from './pink-noise/pink-noise';

// Main application component - the root of our Angular application
@Component({
  selector: 'app-root', // HTML tag that will render this component
  imports: [
    // List all the components this app will use
    EquipmentRack,
    VentPlateComponent,
    Core24fComponent,
    BlankPanelComponent,
    PinkNoiseComponent,
  ],
  templateUrl: './app.html', // HTML template file
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.scss', // SCSS styles file
})
export class App implements OnInit {
  // TODO - 00 ~ Run 'npm install' from the terminal to install the dependancies.
  //             Then copy 'src/environments/environment.example.ts' to 'environment.ts' and set your Core's IP address.
  // TODO - 01 ~ Run 'npm install @q-sys/qrwc' to install the QRWC library.
  // TODO - 02 ~ Run 'ng serve' to launch the application and open it in your default browser.
  // TODO - 03 ~ Inject the QRWC service into the App component.

  // Inject the QRWC service using Angular's dependency injection
  // This gives us access to Q-SYS Core communication throughout the app
  readonly qrwcService = inject(QrwcAngularService);

  // Signal to store the application title (reactive state)
  protected readonly title = signal('Q-SYS QRWC Workshop');

  /**
   * Angular lifecycle hook - called after the component is initialized
   * This is where we establish the connection to the Q-SYS Core
   */
  async ngOnInit(): Promise<void> {
    // Parse URL query parameters to get configuration options
    const entries = this.getQueryParameters();
    const pollVal = entries['poll']; // Optional polling interval override
    // The Core address and access key are set in src/environments/environment.ts
    // Use the `host` query parameter in the URL to override the address
    const { host: defaultHost, apiKey } = environment.qsys;
    const host = String(entries['host'] ?? defaultHost);

    // Determine the polling interval for Q-SYS communication
    // Default to 200ms if not specified or invalid
    const pollingInterval =
      typeof pollVal === 'number'
        ? pollVal
        : parseInt(String(pollVal ?? ''), 10) || 200;

    // Attempt to connect to the Q-SYS Core
    // If connection fails, log the error but don't crash the app
    await this.qrwcService.connect({
      host,
      // Never send the key to another host, or a crafted ?host= link could steal it
      apiKey: host === defaultHost ? apiKey : undefined,
      pollingInterval,
    }).catch((err) => {
      console.error('QRWC connection error:', err);
    });
  }  /**
   * Get query parameters from the current URL.
   * - Returns a map where keys are lower-cased.
   * - Attempts to coerce numeric and boolean-looking values to the appropriate types.
   *
   * Examples of supported query parameters:
   * - ?host=192.168.1.100 (override Core IP address)
   * - ?poll=500 (set polling interval to 500ms)
   */
  getQueryParameters(): Record<string, string | number | boolean> {
    // If window isn't available (Server-Side Rendering), return an empty object
    if (typeof window === 'undefined' || !window.location) {
      return {};
    }

    // Parse the current URL and extract search parameters
    const url = new URL(window.location.href);
    const params = url.searchParams;
    const queries: Record<string, string | number | boolean> = {};

    // Helper function to convert string values to appropriate types
    const parseValue = (v: string): string | number | boolean => {
      if (/^-?\d+$/.test(v)) return parseInt(v, 10); // Integer numbers
      if (/^-?\d+\.\d+$/.test(v)) return parseFloat(v); // Decimal numbers
      if (/^(true|false)$/i.test(v)) return v.toLowerCase() === 'true'; // Booleans
      return v; // Keep as string
    };

    // Process each query parameter and convert values to appropriate types
    for (const [key, value] of params) {
      queries[key.toLowerCase()] = parseValue(value);
    }

    return queries;
  }
}
