import { ChangeDetectorRef, Pipe, PipeTransform } from '@angular/core';

import { EmptyError, finalize, take } from 'rxjs';

import { CountryService } from '../../core/services/country.service';

@Pipe({
  name: 'country',
  standalone: false,
  // eslint-disable-next-line @angular-eslint/no-pipe-impure
  pure: false,
})
export class CountryPipe implements PipeTransform {
  private readonly values = new Map<string, string>();
  private readonly loading = new Set<string>();

  constructor(
    private readonly countryService: CountryService,
    private readonly changeDetectorRef: ChangeDetectorRef,
  ) {}

  transform(code: string | null | undefined): string {
    if (!code) {
      return '';
    }

    const cachedValue = this.values.get(code);

    if (cachedValue !== undefined) {
      return cachedValue;
    }

    if (!this.loading.has(code)) {
      this.loading.add(code);

      this.countryService
        .getCountry(code)
        .pipe(
          take(1),
          finalize(() => {
            this.loading.delete(code);
            this.changeDetectorRef.markForCheck();
          }),
        )
        .subscribe({
          next: (country) => {
            this.values.set(code, country.name);
          },
          error: (error) => {
            this.values.set(code, error instanceof EmptyError ? 'Invalid country' : '');
          },
        });
    }

    // Important: getCountry() may have emitted synchronously from shareReplay.
    return this.values.get(code) ?? '';
  }
}
