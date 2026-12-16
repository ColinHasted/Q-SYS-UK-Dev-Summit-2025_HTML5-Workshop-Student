// Import Angular's Injectable decorator and signal / computed for reactive state management.
import { Injectable, signal, computed } from '@angular/core';

// Import the QRWC library for Q-SYS communication.
import { Qrwc } from '@q-sys/qrwc';
import type { QrwcComponent } from './qrwc-types';

// The settings needed to connect to a Q-SYS Core.
export interface QrwcConnectionOptions {
  host: string; // Core IP address or hostname (uses ws:// unless you include wss://)
  apiKey?: string; // QRC access key - only needed if the Core has access control enabled
  pollingInterval?: number; // How often to check for changes, in milliseconds
}

// How long to wait before trying to connect again.
const RECONNECT_DELAY = 5_000;

// How long to wait for each reply from the Core. QRWC sends one request per control at
// startup, so large designs need longer than the library's default of 5 seconds.
const REQUEST_TIMEOUT = 30_000;

// Make this a global service available throughout the app as a singleton.
@Injectable({
  providedIn: 'root',
})
export class QrwcAngularService {
  // Store the QRWC connection instance (private so only this service can access it).
  private qrwc?: Qrwc;

  // Timer for the next connection attempt after a failure.
  private retryTimer?: ReturnType<typeof setTimeout>;

  // Signal to track if we're connected to Q-SYS (components can subscribe to this)
  public readonly initialised = signal(false);

  // Signal containing all Q-SYS components discovered from the Core
  // (individual control value changes do not trigger this signal)
  public readonly components = signal<Readonly<Record<string, QrwcComponent | undefined>>>({});

  /**
   * Connect to a Q-SYS Core and set up event listeners.
   */
  public async connect(options: QrwcConnectionOptions): Promise<Qrwc> {
    // If already connected, return the existing instance (don't reconnect)
    if (this.qrwc) return this.qrwc;

    const { host, apiKey, pollingInterval = 350 } = options;

    console.log('🌐 QRWC - Connecting to Q-SYS Core at:', host);

    // Give QRWC the Core's address and it opens the WebSocket for us.
    // It also reconnects by itself if the connection drops.
    const qrwc = await Qrwc.createQrwc({
      // QRWC uses wss:// by default, but browsers reject the Core's self-signed certificate
      host: /^wss?:\/\//i.test(host) ? host : `ws://${host}`,
      apiKey: apiKey || undefined,
      pollingInterval,
      timeout: REQUEST_TIMEOUT,
      // Keep trying until the Core is available
      reconnect: { maxAttempts: Infinity, delay: RECONNECT_DELAY },
      // Print any problems that QRWC reports
      logger: {
        error: (...args: unknown[]) => console.error('❌ QRWC -', ...args),
        warn: (...args: unknown[]) => console.warn('⚠️ QRWC -', ...args),
      },
      // Optional filter to only include components we care about.
      /*componentFilter: (componentState) => {
        return ['Status','Pink_Noise_Generator'].includes(componentState.Name);
      }*/
    });

    // createQrwc returns undefined if it fails (for example, if the access key is wrong)
    if (!qrwc) {
      this.retryTimer = setTimeout(() => this.reconnect(options), RECONNECT_DELAY);
      throw new Error('QRWC failed to connect. Check the Core address and access key.');
    }

    // Log successful connection
    console.log('✅ QRWC - Instance connected successfully');

    // Store the discovered components (just a reference to the QRWC components object)
    this.components.set(qrwc.components);

    // console.log('🔍 QRWC - Available components:', Object.keys(qrwc.components));
    // const pinkNoise = qrwc.components['Pink_Noise_Generator'];
    // console.log('🔧 QRWC - Pink Noise Controls:', Object.keys(pinkNoise?.controls ?? {}));
    // console.log('📊 QRWC - Pink Noise Level:', pinkNoise?.controls['level']?.state);

    // Listen for any control value updates from Q-SYS and log them
    qrwc.on('update', (component, control, state) => {
      // console.log('📊 QRWC - Control Update:', `${component.name}.${control.name}`, state);
    });

    // Remember which design is running, so we can tell if a different one is loaded
    const designCode = qrwc.engineStatus.DesignCode;

    // If the connection drops, update the UI. QRWC is already trying to reconnect.
    qrwc.on('disconnected', (reason) => {
      console.log('🔌 QRWC disconnected, reconnecting:', reason);
      this.initialised.set(false);
    });

    // QRWC has reconnected
    qrwc.on('reconnected', () => {
      const status = qrwc.engineStatus;

      // The connection can drop again while QRWC is still reconnecting
      if (status.State === 'Disconnected') return;

      if (status.DesignCode === designCode) {
        console.log('✅ Reconnection successful!');
        this.initialised.set(true);
      } else {
        // QRWC only reads the component list once, so start again for a new design
        this.reconnect(options);
      }
    });

    // A different design can also be loaded without the connection dropping
    qrwc.on('engineStatus', (status) => {
      if (this.initialised() && status.DesignCode && status.DesignCode !== designCode) {
        this.reconnect(options);
      }
    });

    // Store the QRWC instance for future use
    this.qrwc = qrwc;

    // Update the connection status signal (UI can react to this)
    this.initialised.set(true);

    // Return the QRWC instance in case the caller needs it
    return qrwc;
  }

  /**
   * Start again with a new connection, using the same settings
   */
  private async reconnect(options: QrwcConnectionOptions): Promise<void> {
    console.log('🔄 Starting a new connection...');
    this.disconnect();

    try {
      await this.connect(options);
    } catch (err) {
      console.error('❌ Reconnection failed:', err);
    }
  }

  /**
   * Get a computed signal for a specific component by name.
   * Returns null if the component doesn't exist.
   */
  public getComputedComponent(componentName: string) {
    return computed(() => {
      // Check if we're connected
      if (!this.initialised()) {
        return null;
      }

      // Return the component if it exists
      return this.components()[componentName] ?? null;
    });
  }

  /**
   * Disconnect from Q-SYS Core and clean up all state.
   */
  public disconnect(): void {
    // Cancel any pending connection attempt
    clearTimeout(this.retryTimer);

    // Close the QRWC connection (if it exists)
    this.qrwc?.close();

    // Clear the stored QRWC instance
    this.qrwc = undefined;

    // Update the connection status signal to false
    this.initialised.set(false);

    // Clear all components
    this.components.set({});
  }
}
