// src/App.jsx
import NetAlert from './components/NetAlert'
import { useEffect, useState } from 'react'
import { parseMessages } from './lib/parser'
import { addCategories } from './lib/categorize'
import { loadTransactions, saveTransactions } from './lib/storage'
import PasteBox from './components/PasteBox'
import SummaryCards from './components/SummaryCards'
import Charts from './components/Charts'
import TransactionList from './components/TransactionList'

function App() {
  // Categories are recalculated on load so edits to the rules apply to saved data.
  const [transactions, setTransactions] = useState(() => addCategories(loadTransactions()))
  const [notice, setNotice] = useState('')

  useEffect(() => {
    saveTransactions(transactions)
  }, [transactions])

  function handleParse(raw) {
    const parsed = parseMessages(raw)
    const recognised = parsed.filter((tx) => tx.type !== 'unknown')
    const unknownCount = parsed.length - recognised.length

    // Skip any transaction code we already have, including repeats in this paste.
    const byId = new Map(transactions.map((tx) => [tx.id, tx]))
    let added = 0
    for (const tx of addCategories(recognised)) {
      if (!byId.has(tx.id)) {
        byId.set(tx.id, tx)
        added += 1
      }
    }
    const skipped = recognised.length - added

    setTransactions([...byId.values()])
    setNotice(
      `Added ${added}, skipped ${skipped} duplicate(s), ${unknownCount} not recognised.`
    )
  }

  function handleClear() {
    if (window.confirm('Delete all saved transactions?')) {
      setTransactions([])
      setNotice('')
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-xl mx-auto px-3 py-4 space-y-4">
        <h1 className="text-xl sm:text-2xl font-bold text-green-600">M-Pesa Tracker</h1>
        <PasteBox onParse={handleParse} notice={notice} />
        <NetAlert transactions={transactions} />
        {transactions.length > 0 && <SummaryCards transactions={transactions} />}
        <Charts transactions={transactions} />
        <TransactionList transactions={transactions} />
        {transactions.length > 0 && (
          <button
            onClick={handleClear}
            className="w-full sm:w-auto h-12 px-6 border border-red-300 text-red-600 rounded-lg active:bg-red-50"
          >
            Clear all data
          </button>
        )}
      </div>
    </div>
  )
}

export default App