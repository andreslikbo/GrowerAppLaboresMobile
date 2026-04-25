const numberFmt = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
const percentFmt = new Intl.NumberFormat('es-CO', { style: 'percent', maximumFractionDigits: 1 });

export function formatNumber(n: number): string {
  return numberFmt.format(n);
}

export function formatPercent(n: number): string {
  return percentFmt.format(n);
}

export function formatDate(isoString: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoString));
}

export function formatShortDate(isoString: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(isoString));
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
