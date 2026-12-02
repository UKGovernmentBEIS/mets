import {
  AfterContentChecked,
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  input,
  OnInit,
  Output,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { UntypedFormArray, UntypedFormGroup } from '@angular/forms';

import { filter, first, startWith, takeUntil } from 'rxjs';

import { DestroySubject } from '@core/services/destroy-subject.service';
import { createAbbreviationDefinition } from '@shared/components/abbreviations/abbreviation-definition-form';
import { WizardStepComponent } from '@shared/wizard/wizard-step.component';

@Component({
  selector: 'app-abbreviations-template',
  standalone: false,
  templateUrl: './abbreviations-template.component.html',
  providers: [DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AbbreviationsTemplateComponent implements OnInit, AfterViewInit, AfterContentChecked {
  readonly caption = input('Additional information');
  readonly submitText = input('Confirm and complete');
  readonly isEditable = input<boolean>();
  readonly form = input<UntypedFormGroup>();

  private readonly destroy$ = inject(DestroySubject);
  readonly cd = inject(ChangeDetectorRef);

  @ViewChild(WizardStepComponent, { read: ElementRef, static: true }) wizardStep: ElementRef<HTMLElement>;
  @ViewChild(WizardStepComponent) wizardStepComponent: WizardStepComponent;
  @ViewChildren('removeButton') removeButtons: QueryList<ElementRef<HTMLButtonElement>>;

  @Output() readonly formSubmit = new EventEmitter<UntypedFormGroup>();

  private abbreviationsLength = this.abbreviationDefs?.length ?? 0;

  get heading(): HTMLHeadingElement {
    return this.wizardStep.nativeElement.querySelector('h1');
  }

  get abbreviationDefs(): UntypedFormArray {
    return this.form()?.get('abbreviationDefinitions') as UntypedFormArray;
  }

  ngOnInit(): void {
    this.form()
      ?.get('exist')
      .valueChanges.pipe(takeUntil(this.destroy$), startWith(this.form().value.exist))
      .subscribe((exists) => {
        if (exists && this.abbreviationDefs.length === 0) {
          this.addAbbreviationDef();
        }

        if (exists) {
          this.abbreviationDefs.enable({ emitEvent: false });
        } else {
          this.abbreviationDefs.disable({ emitEvent: false });
        }
      });
  }

  ngAfterContentChecked(): void {
    this.cd.detectChanges();
  }

  ngAfterViewInit(): void {
    this.removeButtons.changes.pipe(takeUntil(this.destroy$)).subscribe((buttons) => {
      if (buttons.length > this.abbreviationsLength) {
        buttons.last.nativeElement.focus();
      }
      this.abbreviationsLength = buttons.length;
    });
  }

  onSubmit(): void {
    this.formSubmit.emit(this.form());
  }

  addAbbreviationDef(): void {
    this.abbreviationDefs.push(createAbbreviationDefinition());
    this.wizardStepComponent.isSummaryDisplayedSubject
      .pipe(
        first(),
        filter((value) => value),
      )
      .subscribe(() => this.abbreviationDefs.at(this.abbreviationDefs.length - 1).markAllAsTouched());
  }
}
