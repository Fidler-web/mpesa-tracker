// test-parser.mjs
// Runs the parser and categorizer on sample messages and prints a table.
// Names, phone numbers and codes are made up, except the two payee names
// used to test personal rules (TABITHA WANGARI and STELLA WANGOI GIKERE).
import { parseMessages } from './src/lib/parser.js'
import { addCategories, spentAmount } from './src/lib/categorize.js'

const sample = `
ULAPS5T2JM Confirmed. Ksh370.00 paid to JANE W MWANGI. on 10/12/26 at 5:27 PM.New M-PESA balance is Ksh3679.00. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,960.00.
UK8NG5PSTQ Confirmed. Ksh100.00 sent to MARY  ATIENO 0700123456 on 9/12/26 at 8:14 PM. New M-PESA balance is Ksh2340.00. Transaction cost, Ksh0.00.  Amount you can transact within the day is 499,895.00.
UL7GG5P38A Confirmed. Ksh400.00 sent to PETER  KAMAU on 9/12/26 at 7:37 PM. New M-PESA balance is Ksh3450.00. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,960.00.
UL9R85IGET Confirmed.You have received Ksh100.00 from james  otieno 0711***222 on 9/12/26 at 8:12 PM  New M-PESA balance is Ksh150.00. Invest & earn daily interest with ZIIDI on https://saf.cx/cF6ir
UL9NHtP38A Confirmed. Fuliza M-PESA amount is Ksh 678.00. Access Fee charged Ksh 1.34. Total Fuliza M-PESA outstanding amount is Ksh6789.10 due on 31/12/26. To check daily charges, Dial *334#OK Select Query Charges
UM1AB2C3DE Confirmed. Ksh850.00 paid to NAIVAS SUPERMARKET JUJA. on 8/12/26 at 6:02 PM.New M-PESA balance is Ksh1200.00. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,100.00.
UM2XY3Z4AB Confirmed. Ksh400.00 sent to TABITHA  WANGARI on 9/12/26 at 7:37 PM. New M-PESA balance is Ksh3450.00. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,960.00.
UM3PQ4R5ST Confirmed. Ksh370.00 paid to STELLA WANGOI GIKERE. on 10/12/26 at 5:27 PM.New M-PESA balance is Ksh3679.00. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,960.00.
`

const rows = addCategories(parseMessages(sample)).map((tx) => ({
  id: tx.id,
  type: tx.type,
  party: tx.party,
  category: tx.category,
  amount: tx.amount,
  spent: spentAmount(tx),
}))

console.table(rows)