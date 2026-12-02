import { ChangeDetectionStrategy, Component } from '@angular/core';

import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { SourceStreamHelpTemplateComponent } from '@shared/components/approaches/approaches-help/source-stream-help-template.component';

@Component({
  selector: 'app-permit-source-stream-help',
  imports: [PermitTaskComponent, SourceStreamHelpTemplateComponent],
  template: `
    <app-permit-task>
      <app-source-stream-help-template></app-source-stream-help-template>
    </app-permit-task>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitSourceStreamHelpComponent {}
