import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { existingControlContainer } from '@shared/providers/control-container.factory';
import { SharedModule } from '@shared/shared.module';

import {
  CheckboxComponent,
  CheckboxesComponent,
  ConditionalContentDirective,
  RadioComponent,
  RadioOptionComponent,
  TextareaComponent,
} from 'govuk-components';

@Component({
  selector: 'app-permit-calculation-shared-tier-justification-container',
  imports: [
    CheckboxesComponent,
    CheckboxComponent,
    ConditionalContentDirective,
    RadioComponent,
    RadioOptionComponent,
    ReactiveFormsModule,
    SharedModule,
    TextareaComponent,
  ],
  templateUrl: './tier-justification-container.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [existingControlContainer],
})
export class PermitCalculationSharedTierJustificationContainerComponent {
  readonly isHighestRequiredTier = input<boolean>();
  readonly downloadUrl = input<string>();
  readonly fileLabel = input<string>();
}
