import { ChangeDetectionStrategy, Component } from '@angular/core';

import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';

@Component({
  selector: 'app-source-stream-help-template',
  imports: [PageHeadingComponent],
  templateUrl: './source-stream-help-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SourceStreamHelpTemplateComponent {}
