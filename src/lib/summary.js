// src/lib/summary.js
// Totals and groupings used by the summary cards and charts.
import { spentAmount } from './categorize'

const round2 = (n) => Math.round(n * 100) / 100

export function totals(transactions) {
  let spent = 0
  let received = 0
  for (const tx of transactions) {
    spent += spentAmount(tx)
    if (tx.type === 'received') received += tx.amount
  }
  return { spent: round2(spent), received: round2(received), net: round2(received - spent) }
}

// Spending per category, largest first. The Fuliza fee is included.
export function byCategory(transactions) {
  const totalsByName = new Map()
  for (const tx of transactions) {
    const spent = spentAmount(tx)
    if (spent <= 0) continue
    totalsByName.set(tx.category, (totalsByName.get(tx.category) ?? 0) + spent)
  }
  return [...totalsByName]
    .map(([category, total]) => ({ category, total: round2(total) }))
    .sort((a, b) => b.total - a.total)
}

// "2026-12-09" -> "9 Dec"
function dayLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

// Spending per day, oldest first. Fuliza is skipped because its
// messages have no transaction date.
export function byDay(transactions) {
  const totalsByDate = new Map()
  for (const tx of transactions) {
    if (tx.type === 'fuliza' || !tx.date) continue
    const spent = spentAmount(tx)
    if (spent <= 0) continue
    totalsByDate.set(tx.date, (totalsByDate.get(tx.date) ?? 0) + spent)
  }
  return [...totalsByDate]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, total]) => ({ date, label: dayLabel(date), total: round2(total) }))
}