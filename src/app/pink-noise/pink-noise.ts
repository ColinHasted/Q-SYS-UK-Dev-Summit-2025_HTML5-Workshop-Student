import {
  Component,
  effect,
  HostBinding,
  inject,
  signal,
  untracked,
  ChangeDetectionStrategy
} from '@angular/core';

import { RackScrewComponent } from '../equipment-rack/rack-screw/rack-screw';
import { MixerFaderComponent } from './mixer-fader/mixer-fader';
import { QrwcAngularService } from '../services/qrwc-angular-service';
import type { QrwcControl } from '../services/qrwc-types';

@Component({
  selector: 'app-pink-noise',
  standalone: true,
  imports: [RackScrewComponent, MixerFaderComponent],
  templateUrl: './pink-noise.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./pink-noise.scss'],
})
export class PinkNoiseComponent {
  @HostBinding('attr.data-rack-units') rackUnits = '1';

  // The name of the component in the Q-SYS design to control
  readonly componentName = 'Pink_Noise_Generator';

  // Inject the QRWC service (this gives us access to the Q-SYS connection)
  readonly qrwc = inject(QrwcAngularService);

  // Signals to store the current state (these automatically update the UI when changed)
  // TODO - 04 ~ Create a signal to store the current mute state -- (readonly state = signal( initial value );)
  // TODO - 05 ~ Create a signal to store the current level value -- (readonly state = signal( initial value );)

  // References to the Q-SYS controls (set when component is found)
  private muteControl?: QrwcControl;
  private levelControl?: QrwcControl;

  constructor() {
    // Angular effect: Watch for when the Pink Noise component becomes available.
    // This runs when we connect to Q-SYS and the component is populated.
    effect(() => {
      const component = this.qrwc.components()?.[this.componentName];

      console.log('🔄 Pink Noise - Checking for component...');

      if (!component) {
        console.log('⏳ Pink Noise - Component not available yet...');
        return;
      }

      console.log('✅ Pink Noise - Component found! Setting up controls...');

      // TODO - 06 ~ Fetch the mute control from the component library - control = component.controls[control name]
      // TODO - 07 ~ Ensure that the control exists - if (control) {}
      // TODO - 08 ~ Get the current state from the control (optional) -  this.muteControl.state.Bool ?? false
      // TODO - 09 ~ Set the signal state with the current value - this.Mute.set( new value)
      // TODO - 10 ~ Subscribe to the update event  this.control.on('update', (state) => { });
      // TODO - 11 ~ Update the signal with the new value - this.Mute.set( new value)


      // TODO - 12 ~ Fetch the level control from the component library - control = component.controls[control name]
      // TODO - 13 ~ Ensure that the control exists - if (control) {}
      // TODO - 14 ~ Get the current level from the control (optional) -  this.levelControl.state.Bool ?? false
      // TODO - 15 ~ Set the signal state with the current value - this.Level.set( new value)
      // TODO - 16 ~ Subscribe to the update event  this.control.on('update', (state) => { });
      // TODO - 17 ~ Update the signal with the new value - this.Level.set( new value)

      // Future improvement: Unsubscribe from previous control events if component changes.
      // (not implemented in this workshop for simplicity).

      // This is a lot to do! Isn't there a way to simplify this?
    });
  }

  /**
   * Called when the user moves the level fader
   */
  onLevelChange(value: Event): void {
    // Get the new level value from the input event.
    const newLevel = (value.target as HTMLInputElement).value;

    // TODO - 18 ~ Update the level control signal with the new value.
    // Method 1 - Using the saved control reference: this.control?.update( new value );
    // Method 2 - Globally: this.qrwc.components()?.[component name]?.controls[ control name ]?.update(value);

   // TODO - 19 ~ Log the new level state.
    console.log('🎚️ Pink Noise - Sending level to Q-SYS:', 'new state goes here', 'dB');
  }

  /**
   * Called when the user clicks the mute button
   */
  onMuteToggle(): void {

    // TODO - 20 ~ Toggle the current mute value using the saved value:  - const newMuteState = !this.Mute();
    // TODO - 21 ~ Update the mute control signal with the new value.
    // Method 1 - Using the saved control reference: this.control?.update( new value );
    // Method 2 - Globally: this.qrwc.components()?.[component name]?.controls[ control name ]?.update(value);

    // TODO - 22 ~ Log the new mute state.
    console.log('🔇 Pink Noise - Sending mute to Q-SYS:', 'new state goes here!');
  }
}
