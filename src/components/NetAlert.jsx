// Warns when spending is higher than money received.
import { totals } from '../lib/summary'

export default function NetAlert({ transactions }) {
  const { net } = totals(transactions)
  if (net >= 0) return null

  const message = `M-Pesa tracker: spending is above money received by Ksh ${Math.abs(net).toFixed(2)}.`

  return (
    <div role="alert" className="bg-red-50 border border-red-300 rounded-lg p-4">
      <p className="text-sm text-red-700">{message}</p>
      <a
        href={`sms:?body=${encodeURIComponent(message)}`}
        className="mt-2 inline-block bg-red-600 text-white text-sm rounded px-3 py-2"
      >
        Send as SMS
      </a>
    </div>
  )
}