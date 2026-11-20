import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { VerifiersTableComponent } from './component/verifiers-table/verifiers-table.component';
import { PasswordComponent } from './password/password.component';
import { SubmitIfEmptyPipe } from './pipes/submit-if-empty.pipe';

@NgModule({
  imports: [RouterModule, SharedModule],
  declarations: [PasswordComponent, SubmitIfEmptyPipe, VerifiersTableComponent],
  exports: [PasswordComponent, SubmitIfEmptyPipe, VerifiersTableComponent],
})
export class SharedUserModule {}
