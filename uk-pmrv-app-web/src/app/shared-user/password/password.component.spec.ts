import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Component, Inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';

import { of } from 'rxjs';

import { BasePage, changeInputValue } from '@testing';

import { GovukComponentsModule } from 'govuk-components';

import { ValidatePasswordService } from 'pmrv-api';

import { SharedUserModule } from '../shared-user.module';
import { PasswordComponent } from './password.component';
import { PASSWORD_FORM, passwordFormFactory } from './password-form.factory';

describe('PasswordComponent', () => {
  let component: PasswordComponent;
  let fixture: ComponentFixture<TestComponent>;
  let page: Page;
  let validatePasswordSpy: jest.SpyInstance;

  @Component({
    standalone: false,
    template: `
      <form [formGroup]="form">
        <app-password></app-password>
        <button type="submit">Submit</button>
      </form>
    `,
    providers: [passwordFormFactory],
  })
  class TestComponent {
    constructor(@Inject(PASSWORD_FORM) readonly form: FormGroup) {}
  }

  class Page extends BasePage<TestComponent> {
    get password() {
      return this.query<HTMLInputElement>('#password');
    }

    set passwordValue(value: string) {
      changeInputValue(this.fixture, '#password', value);
    }

    set repeatedPasswordValue(value: string) {
      changeInputValue(this.fixture, '#validatePassword', value);
    }

    get submitButton() {
      return this.query<HTMLButtonElement>('button[type="submit"]');
    }

    get inputErrors() {
      return this.queryAll('.govuk-error-message .govuk-\\!-display-block').map((anchor) => anchor.textContent.trim());
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        ReactiveFormsModule,
        GovukComponentsModule,
        RouterTestingModule,
        SharedUserModule,
      ],
      declarations: [TestComponent],
      providers: [ValidatePasswordService],
    }).compileComponents();
  });

  beforeEach(() => {
    validatePasswordSpy = jest
      .spyOn(TestBed.inject(ValidatePasswordService), 'validatePassword')
      .mockReturnValue(of({ valid: true }) as any);
    fixture = TestBed.createComponent(TestComponent);
    component = fixture.debugElement.query(By.directive(PasswordComponent)).componentInstance;
    page = new Page(fixture);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render a password strength meter', () => {
    expect(fixture.nativeElement.querySelector('password-strength-meter')).toBeNull();
    expect(fixture.nativeElement.querySelector('#strength-hint')).toBeNull();
  });

  it('should require the password', () => {
    page.passwordValue = '';
    page.repeatedPasswordValue = '';

    expect(page.inputErrors).toEqual([]);
    expect(component.formGroupDirective.form.get('password').errors.required).toEqual('Please enter your password');

    page.submitButton.click();
    fixture.detectChanges();

    expect(page.inputErrors).toEqual(['Error: Please enter your password', 'Error: Re-enter your password']);
  });

  it('should not accept a password shorter than the minimum length', () => {
    validatePasswordSpy.mockReturnValue(
      of({
        valid: false,
        errors: [{ code: 'INVALID_MIN_LENGTH', message: 'Password must be at least 12 characters.' }],
      }) as any,
    );

    page.passwordValue = '12345678';
    page.repeatedPasswordValue = '12345678';
    page.submitButton.click();
    fixture.detectChanges();

    expect(validatePasswordSpy).toHaveBeenCalledWith({ password: '12345678' });
    expect(page.inputErrors).toEqual(['Error: Password must be 12 characters or more']);
  });

  it('should require the passwords to match', () => {
    page.passwordValue = 'ThisIsAStrongP@ssw0rd';
    page.repeatedPasswordValue = 'ThisIsAStrongP@ssw0rd1';
    page.submitButton.click();
    fixture.detectChanges();

    expect(component.formGroupDirective.form.errors.notEquivalent).toEqual(
      'Password and re-typed password do not match. Please enter both passwords again',
    );
    expect(page.inputErrors).toEqual([]);
  });

  it('should not accept a weak password', () => {
    validatePasswordSpy.mockReturnValue(
      of({
        valid: false,
        errors: [{ code: 'WEAK', message: 'Choose a stronger password.' }],
      }) as any,
    );

    page.passwordValue = 'ThisIsAStrongP@ssw0rd';
    page.repeatedPasswordValue = 'ThisIsAStrongP@ssw0rd';
    page.submitButton.click();
    fixture.detectChanges();

    expect(validatePasswordSpy).toHaveBeenCalledWith({ password: 'ThisIsAStrongP@ssw0rd' });
    expect(page.inputErrors).toEqual([
      'Error: For security reasons, you must enter a different password that is hard to guess',
    ]);
  });

  it('should fall back to the api message for unmapped error codes', () => {
    validatePasswordSpy.mockReturnValue(
      of({
        valid: false,
        errors: [{ code: 'OTHER', message: 'Password contains a commonly used or prohibited word or pattern.' }],
      }) as any,
    );

    page.passwordValue = 'ThisIsAStrongP@ssw0rd';
    page.repeatedPasswordValue = 'ThisIsAStrongP@ssw0rd';
    page.submitButton.click();
    fixture.detectChanges();

    expect(page.inputErrors).toEqual(['Error: Password contains a commonly used or prohibited word or pattern.']);
  });
});
