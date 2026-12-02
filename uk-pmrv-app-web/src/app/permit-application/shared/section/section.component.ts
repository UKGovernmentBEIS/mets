import { ActivatedRoute, Router } from '@angular/router';

import { PermitApplicationState } from '../../store/permit-application.state';
import { PermitApplicationStore } from '../../store/permit-application.store';

// TODO permit: after permit redesign this abstract class must be removed and replace contructors with inject classes in every component this abstract class is used.
export abstract class SectionComponent {
  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState>,
    readonly router: Router,
    readonly route: ActivatedRoute,
  ) {}

  navigateSubmitSection(target: string, reviewGroupUrl?: string, notification = true): void {
    this.router.navigate([target], { relativeTo: this.route, state: { notification } });
  }
}
