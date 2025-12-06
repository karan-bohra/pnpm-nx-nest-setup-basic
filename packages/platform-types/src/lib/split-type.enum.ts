export enum SplitMethod {
  EQUALLY = 'equally',
  BY_PERCENTAGE = 'by_percentage',
  BY_AMOUNT = 'by_amount',
  BY_ITEMS = 'by_items',
}
export const SplitMethodOptions = [
  { label: 'Equally', value: SplitMethod.EQUALLY },
  { label: 'By Percentage', value: SplitMethod.BY_PERCENTAGE },
  { label: 'By Amount', value: SplitMethod.BY_AMOUNT },
  { label: 'By Items', value: SplitMethod.BY_ITEMS },
];
