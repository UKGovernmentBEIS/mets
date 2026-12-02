import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { map } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { isVariationRegulatorLedRequest } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedPermitVariationModule } from '@permit-variation/shared/shared-permit-variation.module';

import { PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload } from 'pmrv-api';

@Component({
  selector: 'app-review-group-decision-container',
  imports: [SharedPermitModule, SharedPermitVariationModule, AsyncPipe],
  template: `
    @if (isVariationRegulatorLed$ | async) {
      <app-variation-regulator-led-review-group-decision
        [canEdit]="canEdit()"
        [groupKey]="groupKey()"></app-variation-regulator-led-review-group-decision>
    } @else {
      @if (isVariation$ | async) {
        <app-variation-operator-led-review-group-decision
          [canEdit]="canEdit()"
          [groupKey]="groupKey()"
          [navigatePath]="navigatePath()"></app-variation-operator-led-review-group-decision>
      } @else {
        <app-review-group-decision
          [canEdit]="canEdit()"
          [groupKey]="groupKey()"
          [navigatePath]="navigatePath()"></app-review-group-decision>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DecisionContainerComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  readonly groupKey = input<PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group']>();
  readonly canEdit = input(true);
  readonly navigatePath = input('../../');

  // TODO: the permit application should not be aware of variation details
  isVariation$ = this.store.pipe(map((state) => state.requestType === 'PERMIT_VARIATION'));
  isVariationRegulatorLed$ = this.store.pipe(map((state) => isVariationRegulatorLedRequest(state)));
}
