import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';
import { PermitIssuanceStore } from '@permit-issuance/store';

import { PermitSourceStreamHelpComponent } from './source-stream-help.component';

describe('SourceStreamHelpComponent', () => {
  let component: PermitSourceStreamHelpComponent;
  let fixture: ComponentFixture<PermitSourceStreamHelpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitSourceStreamHelpComponent],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        provideRouter([]),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(PermitSourceStreamHelpComponent);
    component = fixture.componentInstance;
  }

  beforeEach(createComponent);

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
