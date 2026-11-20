import { Component, ElementRef, viewChild } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { ButtonDirective } from './button.directive';

describe('ButtonDirective', () => {
  let directive: ButtonDirective;
  let fixture: ComponentFixture<TestComponent>;

  @Component({
    imports: [ButtonDirective],
    template: `
      <button #simple govukButton (click)="onClick()" type="button">Simple button</button>
      <button #warn govukWarnButton type="button">Warn button</button>
      <button #secondary govukSecondaryButton type="button">Secondary button</button>
      <button #disabled govukButton disabled type="button">Disabled button</button>
      <button #inverse govukButton govukInverseButton type="button">Inverse button</button>
      <a #link govukButton href="#" (click)="onLinkClick()">Link button</a>
    `,
  })
  class TestComponent {
    readonly simpleButton = viewChild('simple', { read: ElementRef });
    readonly warnButton = viewChild('warn', { read: ElementRef });
    readonly secondaryButton = viewChild('secondary', { read: ElementRef });
    readonly disabledButton = viewChild('disabled', { read: ElementRef });
    readonly inverseButton = viewChild('inverse', { read: ElementRef });
    readonly linkButton = viewChild('link', { read: ElementRef });

    onClick(): void {}

    onLinkClick(): void {}
  }

  beforeEach(() => {
    fixture = TestBed.configureTestingModule({
      imports: [TestComponent],
    }).createComponent(TestComponent);

    fixture.detectChanges();
    directive = fixture.debugElement.query(By.directive(ButtonDirective)).injector.get(ButtonDirective);
  });

  it('should create an instance', () => {
    expect(directive).toBeTruthy();
  });

  it('should have govuk button class', () => {
    Object.values(fixture.componentInstance)
      .filter((e) => !!e.nativeElement)
      .forEach((elementRef: ElementRef) => {
        expect(elementRef.nativeElement.classList).toContain('govuk-button');
      });
  });

  it('should have disabled class (disabled button)', () => {
    const element: HTMLButtonElement = fixture.componentInstance.disabledButton().nativeElement;
    expect(element.classList).toContain('govuk-button--disabled');
  });

  it('should have aria-disabled attribute (disabled button)', () => {
    const element: HTMLButtonElement = fixture.componentInstance.disabledButton().nativeElement;
    expect(element.hasAttribute('aria-disabled')).toBeTruthy();
    expect(element.getAttribute('aria-disabled')).toEqual('true');
  });

  it('should not have aria-disabled attribute (simple button)', () => {
    const element: HTMLButtonElement = fixture.componentInstance.simpleButton().nativeElement;
    expect(element.hasAttribute('aria-disabled')).toBeFalsy();
  });

  it('should have warning attribute (warn button)', () => {
    const element: HTMLButtonElement = fixture.componentInstance.warnButton().nativeElement;
    expect(element.hasAttribute('govukwarnbutton')).toBeTruthy();
  });

  it('should have secondary attribute (secondary button)', () => {
    const element: HTMLButtonElement = fixture.componentInstance.secondaryButton().nativeElement;
    expect(element.hasAttribute('govuksecondarybutton')).toBeTruthy();
  });

  it('should have inverse attribute (inverse button)', () => {
    const element: HTMLButtonElement = fixture.componentInstance.inverseButton().nativeElement;
    expect(element.hasAttribute('govukinversebutton')).toBeTruthy();
  });

  it('should not get clicked if keydown is not space', fakeAsync(() => {
    const event = new KeyboardEvent('keydown', {
      key: 'enter',
      code: 'Enter',
      cancelable: true,
    });
    jest.spyOn(fixture.componentInstance, 'onClick');
    const button: HTMLButtonElement = fixture.componentInstance.simpleButton().nativeElement;
    button.dispatchEvent(event);
    expect(fixture.componentInstance.onClick).toHaveBeenCalledTimes(0);
  }));

  it('should not emulate a click on a button if keydown is space, as the browser clicks it natively', fakeAsync(() => {
    const event = new KeyboardEvent('keydown', { key: ' ', code: 'Space', cancelable: true });
    jest.spyOn(fixture.componentInstance, 'onClick');
    const button: HTMLButtonElement = fixture.componentInstance.simpleButton().nativeElement;
    button.dispatchEvent(event);
    expect(fixture.componentInstance.onClick).toHaveBeenCalledTimes(0);
    expect(event.defaultPrevented).toBeFalsy();
  }));

  it('should get clicked if anchor and keydown is space', fakeAsync(() => {
    const event = new KeyboardEvent('keydown', { key: ' ', code: 'Space', cancelable: true });
    jest.spyOn(fixture.componentInstance, 'onLinkClick');
    const link: HTMLAnchorElement = fixture.componentInstance.linkButton().nativeElement;
    link.dispatchEvent(event);
    expect(fixture.componentInstance.onLinkClick).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBeTruthy();
  }));
});
