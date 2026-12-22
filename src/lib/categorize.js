// src/lib/categorize.js
// Assigns a category to each parsed transaction.

// Keyword rules, checked in order. A rule matches when the
// payee name contains any of its words (case-insensitive).
// Add your own payees here.
export const RULES = [
  { category: 'Groceries', words: ['NAIVAS', 'QUICKMART', 'CARREFOUR', 'CHANDARANA', 'TABITHA WANGARI'] },
  { category: 'Utilities', words: ['KPLC', 'KENYA POWER', 'WATER', 'NAIROBI WATER'] },
  { category: 'Transport', words: ['UBER', 'BOLT', 'MATATU', 'NICCO', 'SUPERMETRO'] },
  { category: 'Airtime & data', words: ['SAFARICOM', 'AIRTEL', 'DATA BUNDLES'] },
  { category: 'Entertainment', words: ['NETFLIX', 'SHOWMAX', 'DSTV', 'GOTV'] },
  { category: 'Eating out', words: ['KFC', 'JAVA', 'MORIAH', 'RESTAURANT', 'STELLA WANGOI GIKERE'] },
]

// Types that map to one category no matter who the payee is.
// Types that map to one category no matter who the payee is.
const BY_TYPE = {
  received: 'Income',
  airtime: 'Airtime & data',
  withdraw: 'Cash withdrawal',
  fuliza: 'Fuliza fees',
  mshwari_out: 'Transfers',
  mshwari_in: 'Transfers',
}

export function categorize(tx) {
  if (BY_TYPE[tx.type]) return BY_TYPE[tx.type]

  const name = (tx.party ?? '').toUpperCase()
  for (const rule of RULES) {
    if (rule.words.some((w) => name.includes(w))) return rule.category
  }

  // Sent to a person or pochi with no keyword match.
  if (tx.type === 'person' || tx.type === 'pochi') return 'Sent to people'

  return 'Other'
}

// Types that are never spending. M-Shwari moves are still your own money.
const NOT_SPENDING = ['received', 'unknown', 'mshwari_out', 'mshwari_in']

// True for money going out. Fuliza only counts as spending through its fee.
export function isExpense(tx) {
  return !NOT_SPENDING.includes(tx.type)
}

// Amount that counts as spent: the payment plus the transaction cost.
// For Fuliza, the loan itself is not spending, so only the fee counts.
export function spentAmount(tx) {
  if (!isExpense(tx)) return 0
  if (tx.type === 'fuliza') return tx.cost
  return tx.amount + tx.cost
}

export function addCategories(transactions) {
  return transactions.map((tx) => ({ ...tx, category: categorize(tx) }))
}