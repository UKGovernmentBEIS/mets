import { Location } from '@angular/common';
import { NgModule } from '@angular/core';
import { Router } from '@angular/router';

import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { HTML_DIFF } from '@shared/html-diff/html-diff.provider';

import { DeterminationGuard } from '../permit-application/review/determination/determination.guard';
import { SharedPermitModule } from '../permit-application/shared/shared-permit.module';
import { PermitApplicationStore } from '../permit-application/store/permit-application.store';
import { PermitApplicationStoreFactory } from '../permit-application/store/permit-store.provider';
import { SharedModule } from '../shared/shared.module';
import { StoreContextResolver } from '../shared/store-resolver/store-context.resolver';
import { PermitVariationRoutingModule } from './permit-variation-routing.module';
import { DecisionSummaryComponent } from './review/decision-summary/decision-summary.component';
import { LogChangesComponent } from './review/determination/log-changes/log-changes.component';
import { ReasonTemplateComponent } from './review/determination/reason-template/reason-template.component';
import { DetailsComponent as RequestPaymentDetailsComponent } from './review/request-payment/details/details.component';
import { RequestPaymentComponent } from './review/request-payment/request-payment.component';
import { ReviewGroupStatusPermitVariationPipe } from './review/review-group-status-permit-variation.pipe';
import { ReviewGroupStatusPermitVariationRegulatorLedPipe } from './review/review-group-status-permit-variation-regulator-led.pipe';
import { ReviewSectionsContainerComponent } from './review/sections-container/review-sections-container.component';
import { SectionsContainerComponent } from './sections-container/sections-container.component';
import { SharedPermitVariationModule } from './shared/shared-permit-variation.module';

@NgModule({
  imports: [
    DecisionContainerComponent,
    PermitVariationRoutingModule,
    SharedModule,
    SharedPermitModule,
    SharedPermitVariationModule,
  ],
  declarations: [
    DecisionSummaryComponent,
    LogChangesComponent,
    ReasonTemplateComponent,
    RequestPaymentComponent,
    RequestPaymentDetailsComponent,
    ReviewGroupStatusPermitVariationPipe,
    ReviewGroupStatusPermitVariationRegulatorLedPipe,
    ReviewSectionsContainerComponent,
    SectionsContainerComponent,
  ],
  providers: [
    {
      provide: PermitApplicationStore,
      useFactory: PermitApplicationStoreFactory,
      deps: [StoreContextResolver, Location, Router],
    },
    { provide: HTML_DIFF, useValue: false },
    DeterminationGuard,
  ],
})
export class PermitVariationModule {}
