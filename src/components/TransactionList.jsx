// src/components/TransactionList.jsx
// Transactions as cards, newest first. One card per transaction so
// the list fits a phone screen without sideways scrolling.
import { spentAmount } from '../lib/categorize'

const ksh = (n) =>
  'Ksh ' + n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// Sort key like "2026-12-10 17:27". Fuliza has no date, so it sorts last.
const sortKey = (tx) => `${tx.date ?? ''} ${tx.time ?? ''}`
// Readable names for types that would otherwise show as code.
const TYPE_LABELS = {
  mshwari_out: 'To M-Shwari',
  mshwari_in: 'From M-Shwari',
}
export default function TransactionList({ transactions }) {
  if (transactions.length === 0) {
    return (
      <section className="bg-white rounded-lg shadow p-4 text-sm text-gray-500">
        No transactions yet. Paste some messages above.
      </section>
    )
  }

  const sorted = [...transactions].sort((a, b) => sortKey(b).localeCompare(sortKey(a)))

  return (
    <section>
      <h2 className="font-semibold mb-2">Transactions ({transactions.length})</h2>
      <ul className="space-y-2">
        {sorted.map((tx) => {
          const isIncome = tx.type === 'received'
          return (
            <li
              key={tx.id}
              className="bg-white rounded-lg shadow p-3 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-medium truncate">{tx.party ?? 'Fuliza'}</p>
                <p className="text-sm text-gray-500">
                                  {tx.category} · {TYPE_LABELS[tx.type] ?? tx.type}
                  {tx.via === 'bank' && ' · bank SMS'}
                </p>
                <p className="text-xs text-gray-400">{tx.date ?? 'No date'}</p>
              </div>
              <div className="text-right shrink-0">
                <p className={'font-semibold ' + (isIncome ? 'text-green-600' : '')}>
                  {isIncome ? '+' : ''}
                  {ksh(tx.amount)}
                </p>
                               {!isIncome && !TYPE_LABELS[tx.type] && (
                  <p className="text-xs text-gray-500">Spent {ksh(spentAmount(tx))}</p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}