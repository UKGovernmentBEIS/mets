import { ChangeDetectionStrategy, Component, EventEmitter, input, OnInit, Output } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

import { TransferCO2 } from 'pmrv-api';

import { createTransferredDetailsFormGroup } from './transfer-details-form.component';

@Component({
  selector: 'app-transfer-details-template',
  standalone: false,
  templateUrl: './transfer-details-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferDetailsTemplateComponent implements OnInit {
  readonly transfer = input<Omit<TransferCO2, 'transferType'>>();
  readonly isEditable = input<boolean>();
  readonly heading = input<string>();
  readonly showBackLink = input<boolean>();
  readonly returnToLink = input<string>();
  readonly submitText = input('Save and continue');

  @Output() readonly formSubmit = new EventEmitter<UntypedFormGroup>();

  form: UntypedFormGroup;

  ngOnInit(): void {
    this.form = createTransferredDetailsFormGroup(this.transfer(), this.isEditable());
  }

  onSubmit(): void {
    this.formSubmit.emit(this.form);
  }
}
