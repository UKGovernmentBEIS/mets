/* eslint-disable @angular-eslint/component-max-inline-declarations */
import {
  AfterContentChecked,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Inject,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { SharedModule } from '@shared/shared.module';

import { PendingRequestService } from '../../core/guards/pending-request.service';
import { DestroySubject } from '../../core/services/destroy-subject.service';
import { WizardStepComponent } from '../../shared/wizard/wizard-step.component';
import { PERMIT_TASK_FORM } from '../shared/permit-task-form.token';
import { SectionComponent } from '../shared/section/section.component';
import { PermitApplicationState } from '../store/permit-application.state';
import { PermitApplicationStore } from '../store/permit-application.store';
import { confidentialityStatementFormProvider } from './confidentiality-statement-form.provider';

@Component({
  selector: 'app-permit-confidentiality-statement',
  imports: [SharedPermitModule, SharedModule],
  template: `
    <app-permit-task returnLink="../">
      <app-confidentiality-statement-template
        (formSubmit)="onSubmit()"
        [form]="form"
        [isEditable]="store.isEditable$ | async"
        caption="Confidentiality statement"
        submitText="Continue"></app-confidentiality-statement-template>
    </app-permit-task>
  `,
  providers: [confidentialityStatementFormProvider, DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitConfidentialityStatementComponent extends SectionComponent implements AfterContentChecked {
  @ViewChild(WizardStepComponent, { read: ElementRef, static: true }) wizardStep: ElementRef<HTMLElement>;
  @ViewChild(WizardStepComponent) wizardStepComponent: WizardStepComponent;
  @ViewChildren('removeButton') removeButtons: QueryList<ElementRef<HTMLButtonElement>>;

  constructor(
    @Inject(PERMIT_TASK_FORM) readonly form: UntypedFormGroup,
    readonly store: PermitApplicationStore<PermitApplicationState>,
    readonly pendingRequest: PendingRequestService,
    readonly router: Router,
    readonly route: ActivatedRoute,
    private cd: ChangeDetectorRef,
  ) {
    super(store, router, route);
  }

  ngAfterContentChecked(): void {
    this.cd.detectChanges();
  }

  onSubmit(): void {
    const { next } = getPermitWizardStep('confidentiality-statement', null);

    this.store
      .postTask('confidentialityStatement', this.form.value, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
