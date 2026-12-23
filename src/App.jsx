// src/App.jsx
import ExportButton from './components/ExportButton'
import MonthFilter from './components/MonthFilter'
import { useEffect, useState } from 'react'
import { parseMessages } from './lib/parser'
import { addCategories } from './lib/categorize'
import { loadTransactions, saveTransactions } from './lib/storage'
import AlertInbox from './components/AlertInbox'
import PasteBox from './components/PasteBox'
import SummaryCards from './components/SummaryCards'
import Charts from './components/Charts'
import Unrecognised from './components/Unrecognised'
import TransactionList from './components/TransactionList'

function App() {
  // Categories are recalculated on load so edits to the rules apply to saved data.
  const [transactions, setTransactions] = useState(() => addCategories(loadTransactions()))
  const [notice, setNotice] = useState('')
  const [month, setMonth] = useState('all')
  const shown = month === 'all' ? transactions : transactions.filter((tx) => tx.date?.startsWith(month))
  useEffect(() => {
    saveTransactions(transactions)
  }, [transactions])

  function handleParse(raw) {
    const parsed = parseMessages(raw)
    const byId = new Map(transactions.map((tx) => [tx.id, tx]))
    let added = 0
    let unknownCount = 0

    for (const tx of addCategories(parsed)) {
      if (tx.type === 'unknown') unknownCount += 1
      // Skip repeats. A saved "unknown" entry can be replaced once the parser reads it.
      const saved = byId.get(tx.id)
      if (saved && saved.type !== 'unknown') continue
      byId.set(tx.id, tx)
      if (tx.type !== 'unknown') added += 1
    }
    const skipped = parsed.length - unknownCount - added

    setTransactions([...byId.values()])
          setMonth('all')
    setNotice(
      `Added ${added}, skipped ${skipped} duplicate(s), ${unknownCount} not recognised.`
    )
  }

  function handleClear() {
    if (window.confirm('Delete all saved transactions?')) {
      setTransactions([])
            setMonth('all')
      setNotice('')
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-xl mx-auto px-3 py-4 space-y-4">
        <h1 className="text-xl sm:text-2xl font-bold text-green-600">M-Pesa Tracker</h1>
        <PasteBox onParse={handleParse} notice={notice} />
        <AlertInbox transactions={transactions} />
                <MonthFilter transactions={transactions} month={month} onChange={setMonth} />
                {shown.length > 0 && <SummaryCards transactions={shown} />}
        <Charts transactions={shown} />
        <TransactionList transactions={shown.filter((tx) => tx.type !== 'unknown')} />
                  <ExportButton transactions={shown} />
        {transactions.length > 0 && (
          <button
            onClick={handleClear}
            className="w-full sm:w-auto h-12 px-6 border border-red-300 text-red-600 rounded-lg active:bg-red-50"
          >
            Clear all data
          </button>
        )}
                <p className="text-center text-xs text-gray-400">© 2026 Fidler Macsabwa Mandala</p>
      </div>
    </div>
  )
}

export default App