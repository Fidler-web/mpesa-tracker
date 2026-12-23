// src/App.jsx
import StatementUpload from './components/StatementUpload'
import ThemeToggle from './components/ThemeToggle'
import Backup from './components/Backup'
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
    addTransactions(parseMessages(raw))
  }

  function addTransactions(parsed) {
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
  function handleRestore(items) {
    const byId = new Map(transactions.map((tx) => [tx.id, tx]))
    let added = 0
    for (const tx of addCategories(items)) {
      if (!byId.has(tx.id)) {
        byId.set(tx.id, tx)
        added += 1
      }
    }
    setTransactions([...byId.values()])
    setMonth('all')
    setNotice(`Restored ${added} transaction(s) from backup.`)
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
                <header className="flex items-center justify-between bg-green-600 dark:bg-green-700 text-white rounded-2xl px-4 py-3 shadow">
          <div>
            <h1 className="text-lg sm:text-xl font-bold leading-tight">M-Pesa Tracker</h1>
            <p className="text-xs text-green-100">Know where your money goes</p>
          </div>
          <ThemeToggle />
        </header>
        <PasteBox onParse={handleParse} notice={notice} />
                <StatementUpload onImport={addTransactions} />
        <AlertInbox transactions={transactions} />
                <MonthFilter transactions={transactions} month={month} onChange={setMonth} />
                {shown.length > 0 && <SummaryCards transactions={shown} />}
        <Charts transactions={shown} />
        <TransactionList transactions={shown.filter((tx) => tx.type !== 'unknown')} />
                  <ExportButton transactions={shown} />
                          <Backup transactions={transactions} onRestore={handleRestore} />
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