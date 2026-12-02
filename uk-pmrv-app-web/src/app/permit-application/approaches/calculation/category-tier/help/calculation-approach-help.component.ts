import { ChangeDetectionStrategy, Component } from '@angular/core';

import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';

@Component({
  selector: 'app-permit-calculation-approach-help',
  imports: [PageHeadingComponent, PermitTaskComponent],
  templateUrl: './calculation-approach-help.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationApproachHelpComponent {}
