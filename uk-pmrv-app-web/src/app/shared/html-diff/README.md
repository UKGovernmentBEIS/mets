## Use in flow

In order for the diff to work you have to put the provider in a specific route

```js
{
provide: HTML_DIFF,
useValue: true,
}
```

and import the directive.

If you want custom logic you can use useFactory instead of useValue

## Use in fields

```html
<div htmlDiff [previous]="oldValue" [current]="newValue"></div>
```

The default it isSingleToken false, if you want a single previous and new value in a long text you have to use

```html
<div htmlDiff [previous]="oldValue" [current]="newValue" [isSingleToken]="true"></div>
```

## Use in lists, arrays, tables

When you work with arrays, you have to merge the previous array with the new array,

if you want to merge them by index use mergeDiffArray from ./merge-diff-array.ts

if you want to merge them by an identifier property make another utility function like mergeDiffRegulatorActivities

The type for all Diff items is `DiffItem<T>`, eg. `DiffItem<RegulatedActivity>`

after you merge them , you take the values like this.
eg. in table

```js
combinedRegulatedActivities = computed(() => {
  const originalArray = this.regulatedActivities();
  const currentArray = this.originalRegulatedActivities();

  return mergeDiffRegulatorActivities(originalArray, currentArray);
});
```

```html
<govuk-table [data]="combinedRegulatedActivities()">
  <ng-template let-column="column" let-row="row">
    <span htmlDiff [previous]="row.previous.value" [current]="row.current.value"></span>
  </ng-template>
</govuk-table>
```

## Other Maritime Patters

Another maritime pattern you can search for or use, is

```js
private readonly hasHtmlDiff = inject(HTML_DIFF, { optional: true });
private readonly diffService = inject(HtmlDiffService);
```

You can use the hasHtmlDiff boolean or the service functions, if you want custom logic
