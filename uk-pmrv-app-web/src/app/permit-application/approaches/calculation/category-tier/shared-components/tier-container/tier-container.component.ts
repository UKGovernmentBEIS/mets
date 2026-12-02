import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { existingControlContainer } from '@shared/providers/control-container.factory';

import { RadioComponent, RadioOptionComponent } from 'govuk-components';

import { PermitApproachCategoryTierSubtaskNamePipe } from '../../../../shared/pipes/subtask-name.pipe';
import { formTierOptionsMap } from '../../../../shared/tier.map';

@Component({
  selector: 'app-permit-calculation-shared-tier-container',
  imports: [
    CommonModule,
    PermitApproachCategoryTierSubtaskNamePipe,
    RadioComponent,
    RadioOptionComponent,
    ReactiveFormsModule,
  ],
  template: `
    <div
      formControlName="tier"
      govuk-radio
      legend="What tier are you applying for {{ statusKey | subtaskName | lowercase }}?">
      @for (option of tierOptions; track option.value) {
        <govuk-radio-option [value]="option.value" [label]="option.label"></govuk-radio-option>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [existingControlContainer],
})
export class PermitCalculationSharedTierContainerComponent {
  private readonly route = inject(ActivatedRoute);

  readonly statusKey = this.route.snapshot.data?.statusKey;
  readonly tierOptions = formTierOptionsMap[this.statusKey]?.options;
}
