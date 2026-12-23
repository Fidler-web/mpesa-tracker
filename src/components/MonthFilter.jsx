// Lets the user view one month at a time.
const monthName = (key) => {
  const [year, month] = key.split('-').map(Number)
  return new Date(year, month - 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

export default function MonthFilter({ transactions, month, onChange }) {
  // Dates look like "2026-12-21", so the first 7 characters give the month.
  const months = [...new Set(transactions.filter((tx) => tx.date).map((tx) => tx.date.slice(0, 7)))]
    .sort()
    .reverse()

  if (months.length === 0) return null

  return (
    <select
      aria-label="Month"
      value={month}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-12 px-3 bg-white border border-gray-300 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-green-600"
    >
      <option value="all">All months</option>
      {months.map((key) => (
        <option key={key} value={key}>{monthName(key)}</option>
      ))}
    </select>
  )
}