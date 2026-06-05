import { MONTHS } from '@/constants/categories';

// Formata um número para moeda brasileira (R$).
export function formatCurrency(value) {
  const n = Number(value) || 0;
  return n.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Converte um Date para o rótulo "DD/MM/AAAA".
export function formatDate(isoString) {
  const d = new Date(isoString);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${d.getFullYear()}`;
}

// "Junho 2026"
export function formatMonthYear(month, year) {
  return `${MONTHS[month]} ${year}`;
}

// Recebe "DD/MM/AAAA" e retorna um ISO string válido ou null.
export function parseDateInput(text) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day, 12, 0, 0);
  if (date.getDate() !== day || date.getMonth() !== month - 1) return null;
  return date.toISOString();
}
