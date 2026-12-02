import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { takeUntil } from 'rxjs';

import { getPermitWizardStep } from '@permit-application/shared/utils';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../core/interfaces/pending-request.interface';
import { DestroySubject } from '../../../core/services/destroy-subject.service';
import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { InstallationCategoryPipe } from '../../shared/pipes/installation-category.pipe';
import { InstallationCategoryTypePipe } from '../../shared/pipes/installation-category-type.pipe';
import { PermitApplicationState } from '../../store/permit-application.state';
import { PermitApplicationStore } from '../../store/permit-application.store';
import { estimatedEmissionsFormProvider } from './estimated-emissions-form.provider';

@Component({
  selector: 'app-permit-installation-details-estimated-emissions',
  standalone: false,
  templateUrl: './estimated-emissions.component.html',
  providers: [DestroySubject, estimatedEmissionsFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApplicationInstallationDetailsEstimatedEmissionsComponent implements OnInit, PendingRequest {
  private readonly destroy$ = inject(DestroySubject);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);

  category = signal<string>(null);

  ngOnInit(): void {
    this.form
      .get('quantity')
      .valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        const installationCategoryType = new InstallationCategoryTypePipe();
        const categoryType = installationCategoryType.transform(Number(res));

        const installationCategory = new InstallationCategoryPipe();
        const category = installationCategory.transform(categoryType);

        this.category.set(category);
      });
  }

  onSubmit(): void {
    const { next } = getPermitWizardStep('installation-details', 'category', this.changing);
    const isWizardCompleted = this.store.isWizardCompleted('INSTALLATION_DETAILS');

    this.store
      .postTask('estimatedAnnualEmissions', this.form.value, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() =>
        this.router.navigate([next], { relativeTo: this.route, state: { notification: isWizardCompleted } }),
      );
  }
}
