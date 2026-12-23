// test-parser.mjs
// Runs the parser and categorizer on sample messages and prints a table.
// Names, phone numbers and codes are made up, except the two payee names
// used to test personal rules (TABITHA WANGARI and STELLA WANGOI GIKERE).
import { parseMessages } from './src/lib/parser.js'
import { addCategories, spentAmount } from './src/lib/categorize.js'

// Also split on blank lines and on other "Dear ...," bank messages.
const START = /\n\s*\n|(?=[A-Z0-9]{10}\s+Confirmed|Ref:[A-Z0-9]+:\s*Dear|(?<!Ref:[A-Z0-9]+:\s*)Dear [^,.]{1,60},)/i
const rows = addCategories(parseMessages(sample)).map((tx) => ({
  id: tx.id,
  type: tx.type,
  party: tx.party,
  category: tx.category,
  amount: tx.amount,
  spent: spentAmount(tx),
}))

console.table(rows)