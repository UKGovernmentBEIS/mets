import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { PermitApplicationState } from '../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../store/permit-application.store';

@Component({
  selector: 'app-environmental-system-summary-template',
  standalone: false,
  templateUrl: './environmental-system-summary-template.component.html',
  styles: `
    .no-margin {
      margin-bottom: 0px !important;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnvironmentalSystemSummaryTemplateComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  readonly hasBottomBorder = input(true);
  readonly changeLink = input<string>();
  readonly isEditable = input<boolean>();

  readonly environmentalSystem = toSignal(this.store.getTask('environmentalManagementSystem'));
  readonly originalEnvironmentalSystem = toSignal(this.store.getOriginalTask('environmentalManagementSystem'));
}
