// src/components/SummaryCards.jsx
// Spent, received and net, as cards. Two columns on a phone, with
// Net across the full width. Three columns from the sm breakpoint up.
import { totals } from '../lib/summary'
import { ksh } from '../lib/format'

function Card({ label, value, className = '', valueClass = '' }) {
  return (
    <div className={'bg-white rounded-lg shadow p-3 ' + className}>
      <p className="text-xs text-gray-500">{label}</p>
      <p className={'text-lg font-semibold ' + valueClass}>{value}</p>
    </div>
  )
}

export default function SummaryCards({ transactions }) {
  const { spent, received, net } = totals(transactions)
  return (
    <section className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      <Card label="Spent" value={ksh(spent)} />
      <Card label="Received" value={ksh(received)} valueClass="text-green-600" />
      <Card
        label="Net (received minus spent)"
        value={ksh(net)}
        valueClass={net < 0 ? 'text-red-600' : 'text-green-600'}
        className="col-span-2 sm:col-span-1"
      />
    </section>
  )
}