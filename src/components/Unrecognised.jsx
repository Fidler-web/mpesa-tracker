// Messages the parser could not read. They are not counted in any total.
export default function Unrecognised({ transactions }) {
  const unread = transactions.filter((tx) => tx.type === 'unknown')
  if (unread.length === 0) return null

  return (
    <section className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
      <h2 className="font-semibold">Not recognised ({unread.length})</h2>
      <p className="text-sm text-gray-600">These are not included in your totals.</p>
      <ul className="mt-2 space-y-2 text-sm break-words">
        {unread.map((tx) => (
          <li key={tx.id} className="bg-white rounded p-2">
            {tx.raw ?? tx.id}
          </li>
        ))}
      </ul>
    </section>
  )
}