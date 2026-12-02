import {
  AfterContentChecked,
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { UntypedFormArray, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { filter, first, takeUntil } from 'rxjs';

import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../core/interfaces/pending-request.interface';
import { DestroySubject } from '../../../core/services/destroy-subject.service';
import { WizardStepComponent } from '../../../shared/wizard/wizard-step.component';
import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { createAnotherPermit, otherPermitsFormProvider } from './other-permits-form.provider';

@Component({
  selector: 'app-permit-installation-details-other-permits',
  standalone: false,
  templateUrl: './other-permits.component.html',
  providers: [otherPermitsFormProvider, DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApplicationInstallationDetailsOtherPermitsComponent
  implements AfterViewInit, PendingRequest, AfterContentChecked
{
  @ViewChild(WizardStepComponent, { read: ElementRef, static: true }) wizardStep: ElementRef<HTMLElement>;
  @ViewChild(WizardStepComponent) wizardStepComponent: WizardStepComponent;
  @ViewChildren('removeButton') removeButtons: QueryList<ElementRef<HTMLButtonElement>>;

  private readonly destroy$ = inject(DestroySubject);
  private readonly cd = inject(ChangeDetectorRef);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly router = inject(Router);
  readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;
  private permitsLength = this.permits.length;

  get heading(): HTMLHeadingElement {
    return this.wizardStep.nativeElement.querySelector('h1');
  }

  get permits(): UntypedFormArray {
    return this.form.get('envPermitOrLicences') as UntypedFormArray;
  }

  onSubmit(): void {
    const { next } = getPermitWizardStep('installation-details', 'other-permits', this.changing);

    this.store
      .postTask('environmentalPermitsAndLicences', this.form.value, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }

  ngAfterContentChecked(): void {
    this.cd.detectChanges();
  }
  ngAfterViewInit(): void {
    this.removeButtons.changes.pipe(takeUntil(this.destroy$)).subscribe((buttons) => {
      if (buttons.length > this.permitsLength) {
        buttons.last.nativeElement.focus();
      }
      this.permitsLength = buttons.length;
    });
  }

  addOtherPermit(): void {
    this.permits.push(createAnotherPermit());
    this.wizardStepComponent.isSummaryDisplayedSubject
      .pipe(
        first(),
        filter((value) => value),
      )
      .subscribe(() => this.permits.at(this.permits.length - 1).markAllAsTouched());
  }
}
