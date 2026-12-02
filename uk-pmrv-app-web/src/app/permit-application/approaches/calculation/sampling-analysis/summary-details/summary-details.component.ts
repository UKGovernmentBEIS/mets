import { ChangeDetectionStrategy, Component, computed, inject, input, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { PermitProcedureFormSummaryComponent } from '@permit-application/shared/procedure-form-summary/procedure-form-summary.component';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { SharedModule } from '@shared/shared.module';

import { CalculationOfCO2MonitoringApproach, SamplingPlan } from 'pmrv-api';

interface ViewModel {
  isEditable: boolean;
  data: SamplingPlan;
  originalData: SamplingPlan;
  hasAttachments: boolean;
  samplingPlanFiles: Array<{ downloadUrl: string; fileName: string }>;
  originalSamplingPlanFiles: Array<{ downloadUrl: string; fileName: string }>;
}

@Component({
  selector: 'app-calculation-plan-summary-details',
  imports: [SharedModule, PermitProcedureFormSummaryComponent, RouterLink],
  templateUrl: './summary-details.component.html',
  styles: `
    .noMarginBottom {
      margin-bottom: 0px !important;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationSummaryDetailsComponent {
  readonly hasBottomBorder = input(true);

  readonly store = inject(PermitApplicationStore<PermitApplicationState & PermitVariationState>);
  private readonly state = toSignal(this.store.pipe());
  private readonly data = toSignal(this.store.getTask('monitoringApproaches'));
  private readonly originalData = toSignal(this.store.getOriginalTask('monitoringApproaches'));

  readonly vm: Signal<ViewModel> = computed(() => {
    const { isEditable } = this.state();
    const samplingPlan = (this.data()?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)?.samplingPlan;
    const originalSamplingPlan = (this.originalData()?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
      ?.samplingPlan;
    const samplingPlanFiles = this.store?.getDownloadUrlFiles(
      samplingPlan?.exist && samplingPlan?.details.procedurePlan?.procedurePlanIds
        ? samplingPlan.details.procedurePlan.procedurePlanIds
        : [],
    );
    const originalSamplingPlanFiles = this.store?.getDownloadUrlFiles(
      originalSamplingPlan?.exist && originalSamplingPlan?.details.procedurePlan?.procedurePlanIds
        ? originalSamplingPlan.details.procedurePlan.procedurePlanIds
        : [],
    );

    return {
      isEditable,
      data: samplingPlan,
      originalData: originalSamplingPlan,
      hasAttachments: (samplingPlanFiles?.concat(originalSamplingPlanFiles) || []).length > 0,
      samplingPlanFiles,
      originalSamplingPlanFiles,
    };
  });
}
