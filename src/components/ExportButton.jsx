// Downloads the listed transactions as a CSV file that opens in Excel.
import { spentAmount } from '../lib/categorize'

// Quote every cell. Text starting with = + - @ gets a ' so Excel won't run it as a formula.
const cell = (value) => {
  let text = String(value ?? '')
  if (/^[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export default function ExportButton({ transactions }) {
  const rows = transactions.filter((tx) => tx.type !== 'unknown')
  if (rows.length === 0) return null

  function download() {
    const header = ['Code', 'Date', 'Time', 'Name', 'Type', 'Category', 'Amount', 'Cost', 'Spent']
    const lines = rows.map((tx) => [
      tx.id, tx.date, tx.time, tx.party, tx.type, tx.category, tx.amount, tx.cost, spentAmount(tx).toFixed(2),
    ])
    const csv = [header, ...lines].map((line) => line.map(cell).join(',')).join('\r\n')

    // The \uFEFF marker tells Excel the file is UTF-8.
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'mpesa-transactions.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <button onClick={download} className="w-full h-12 px-6 border border-green-600 text-green-700 rounded-lg">
      Download for Excel
    </button>
  )
}