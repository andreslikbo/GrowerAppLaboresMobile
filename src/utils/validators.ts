export function isPositiveNumber(value: string): boolean {
  const n = parseFloat(value.replace(',', '.'));
  return !isNaN(n) && n > 0;
}

export function parseQuantity(value: string): number {
  return parseFloat(value.replace(',', '.'));
}
