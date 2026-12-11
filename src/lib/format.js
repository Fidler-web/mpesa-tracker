// src/lib/format.js
// Shared number formatting.

// 1234.5 -> "Ksh 1,234.50"
export const ksh = (n) =>
  'Ksh ' + n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })