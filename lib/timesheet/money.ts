export function parsePoundsToPence(input: string): number {
  const cleaned = input.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value * 100);
}

export function penceToPoundsInput(pence: number): string {
  return (pence / 100).toFixed(2);
}

export function formatMoney(pence: number, currency = 'GBP'): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
  }).format(pence / 100);
}

export function amountForMinutes(minutes: number, hourlyRatePence: number): number {
  if (minutes <= 0 || hourlyRatePence <= 0) return 0;
  return Math.round((minutes / 60) * hourlyRatePence);
}
