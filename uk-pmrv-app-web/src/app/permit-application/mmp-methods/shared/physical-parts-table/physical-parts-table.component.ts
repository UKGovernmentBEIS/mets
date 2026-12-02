import { ChangeDetectionStrategy, Component, computed, Input, OnInit, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormBuilder } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { createPhysicalPartsListForm } from '@permit-application/mmp-methods/mmp-methods';
import { noPhysicalPartsValidator } from '@permit-application/mmp-methods/physical-parts-list/physical-parts-list';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { DiffItem } from '@shared/html-diff/diff-item.type';
import { mergeDiffArray, mergeDiffConnections } from '@shared/html-diff/merge-diff-array';
import { SharedModule } from '@shared/shared.module';

import { GovukTableColumn } from 'govuk-components';

interface ViewModel {
  physicalPartsColumns: Array<GovukTableColumn>;
  physicalParts: Array<DiffItem<any>>;
  isEditable: boolean;
}

@Component({
  selector: 'app-mmp-physical-parts-table',
  imports: [SharedModule, SharedPermitModule, RouterLink],
  templateUrl: './physical-parts-table.component.html',
  styleUrl: './physical-parts-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhysicalPartsTableComponent implements OnInit {
  @Input() isSummaryPage: boolean;
  @Input() isEditable: boolean;

  state = toSignal(this.store.asObservable());
  digitizedPlan = computed(() => this.state().permit?.monitoringMethodologyPlans?.digitizedPlan);
  originalDigitizedPlan = computed(() => {
    const state = this.state();
    return (state as PermitVariationState)?.originalPermitContainer?.permit?.monitoringMethodologyPlans?.digitizedPlan;
  });
  form = createPhysicalPartsListForm(this.state());
  removeLink: Array<string> = [];

  vm: Signal<ViewModel> = computed(() => {
    const physicalParts = this.digitizedPlan()?.methodTask?.connections;
    const originalPhysicalParts = this.originalDigitizedPlan()?.methodTask?.connections;
    const isEditable = this.isEditable ?? this.state().isEditable;
    return {
      physicalPartsColumns: [
        { field: 'itemName', header: 'Physical part of the installation or unit' },
        { field: 'subInstallations', header: 'Emission sources' },
        { field: 'itemId', header: '' },
        { field: 'remove', header: '', widthClass: 'govuk-input--width-20', isNumeric: true },
        { field: 'change', header: '', widthClass: 'govuk-input--width-20', isNumeric: true },
      ],
      physicalParts: mergeDiffConnections(physicalParts, originalPhysicalParts).map((conn) => {
        return {
          ...conn,
          combinedSubinstallations: mergeDiffArray(conn?.current?.subInstallations, conn?.previous?.subInstallations),
        };
      }),
      isEditable,
    };
  });

  constructor(
    private readonly fb: UntypedFormBuilder,
    readonly store: PermitApplicationStore<PermitApplicationState & PermitVariationState>,
  ) {}

  ngOnInit(): void {
    this.removeLink = this.isSummaryPage ? ['../', 'remove'] : ['remove'];

    if (!this.form) {
      this.form = this.fb.group(
        {},
        {
          validators: [noPhysicalPartsValidator(this.digitizedPlan().methodTask?.connections)],
        },
      );
    }
  }
}
