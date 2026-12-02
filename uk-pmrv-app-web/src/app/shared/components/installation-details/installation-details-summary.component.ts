import { ChangeDetectionStrategy, Component, computed, Input, input, OnInit } from '@angular/core';

import { map, Observable, of } from 'rxjs';

import { CountryService } from '@core/services/country.service';
import { UserState } from '@core/store';

import { CompanyProfileDTO, InstallationOperatorDetails } from 'pmrv-api';

@Component({
  selector: 'app-installation-details-summary',
  standalone: false,
  templateUrl: './installation-details-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstallationDetailsSummaryComponent implements OnInit {
  @Input() cssClass: string;
  @Input() installationOperatorDetails: InstallationOperatorDetails;
  @Input() originalInstallationOperatorDetails: InstallationOperatorDetails;
  @Input() hideSubheadings = false;
  @Input() hasBorders = false;

  companiesHouse = input<CompanyProfileDTO | null>();
  roleType = input<UserState['roleType'] | null>();
  companiesHouseErrorMessage = input<string | null>();

  showCompaniesHouse = computed(() => {
    const role = this.roleType();
    const cHouse = this.companiesHouse();
    if (role === 'REGULATOR' && cHouse && this.installationOperatorDetails.companyReferenceNumber) {
      return true;
    } else {
      return false;
    }
  });

  installationLocation: any;
  originalInstallationLocation: any;
  currentCountry$!: Observable<string>;
  previousCountry$!: Observable<string>;
  currentOperatorCountry$!: Observable<string>;
  previousOperatorCountry$!: Observable<string>;

  ngOnInit(): void {
    this.installationLocation = {
      ...this.installationOperatorDetails?.installationLocation,
    };
    this.originalInstallationLocation = {
      ...this.originalInstallationOperatorDetails?.installationLocation,
    };

    this.currentCountry$ = this.countryService
      .getCountry(this.installationLocation.address?.country)
      .pipe(map((country) => country.name));
    this.previousCountry$ = this.originalInstallationLocation?.address?.country
      ? this.countryService
          .getCountry(this.originalInstallationLocation?.address?.country)
          .pipe(map((country) => country.name))
      : of(null);

    this.currentOperatorCountry$ = this.countryService
      .getCountry(this.installationOperatorDetails.operatorDetailsAddress.country)
      .pipe(map((country) => country.name));
    this.previousOperatorCountry$ = this.originalInstallationOperatorDetails?.operatorDetailsAddress?.country
      ? this.countryService
          .getCountry(this.originalInstallationOperatorDetails?.operatorDetailsAddress?.country)
          .pipe(map((country) => country.name))
      : of(null);
  }

  constructor(private readonly countryService: CountryService) {}
}
