/* eslint-disable @angular-eslint/component-max-inline-declarations */
import { AfterContentChecked, ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { abbreviationsFormProvider } from './abbreviations-form.provider';

@Component({
  selector: 'app-permit-abbreviations',
  imports: [SharedModule, PermitTaskComponent],
  template: `
    <app-permit-task returnLink="../">
      <app-abbreviations-template
        submitText="Continue"
        (formSubmit)="onSubmit()"
        [form]="form"
        [isEditable]="store.isEditable$ | async"
        caption="Abbreviations and additional documents"></app-abbreviations-template>
    </app-permit-task>
  `,
  providers: [abbreviationsFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitAbbreviationsComponent implements AfterContentChecked {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly cd = inject(ChangeDetectorRef);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  readonly pendingRequest = inject(PendingRequestService);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;

  ngAfterContentChecked(): void {
    this.cd.detectChanges();
  }

  onSubmit(): void {
    const { next } = getPermitWizardStep('additional-information', null, this.changing);

    this.store
      .postTask('abbreviations', this.form.value, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
