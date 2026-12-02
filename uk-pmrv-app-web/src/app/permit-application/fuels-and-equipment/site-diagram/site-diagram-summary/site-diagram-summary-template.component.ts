import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

@Component({
  selector: 'app-permit-site-diagram-summary-template',
  imports: [SharedModule, RouterLink],
  templateUrl: './site-diagram-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitSiteDiagramSummaryTemplateComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  readonly isEditable = input<boolean>();
  readonly cssClass = input<string>();
  readonly changeLinkParentPath = input('./');

  private readonly siteDiagrams = toSignal(this.store.getTask('siteDiagrams'));
  private readonly originalSiteDiagrams = toSignal(this.store.getOriginalTask('siteDiagrams'));

  readonly files = computed(() => this.store.getDownloadUrlFiles(this.siteDiagrams()));
  readonly originalFiles = computed(() => this.store.getDownloadUrlFiles(this.originalSiteDiagrams()));
}
