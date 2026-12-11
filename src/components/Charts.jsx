// src/components/Charts.jsx
// Two Recharts bar charts: spending by category and spending per day.
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  ResponsiveContainer,
} from 'recharts'
import { byCategory, byDay } from '../lib/summary'
import { ksh } from '../lib/format'

const GREEN = '#16a34a'
const short = (n) => n.toLocaleString('en-KE', { maximumFractionDigits: 0 })

export default function Charts({ transactions }) {
  const categories = byCategory(transactions)
  const days = byDay(transactions)

  if (categories.length === 0) return null

  // Each category row gets 40px so labels never overlap.
  const categoryHeight = Math.max(120, categories.length * 40)

  return (
    <>
      <section className="bg-white rounded-lg shadow p-3">
        <h2 className="font-semibold mb-2">Spending by category</h2>
        <ResponsiveContainer width="100%" height={categoryHeight}>
          <BarChart data={categories} layout="vertical" margin={{ top: 0, right: 48, left: 0, bottom: 0 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="category" width={104} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => ksh(v)} />
            <Bar dataKey="total" fill={GREEN} radius={4}>
              <LabelList dataKey="total" position="right" formatter={short} fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </section>

      {days.length > 0 && (
        <section className="bg-white rounded-lg shadow p-3">
          <h2 className="font-semibold mb-2">Spending per day</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={days} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} width={44} />
              <Tooltip formatter={(v) => ksh(v)} />
              <Bar dataKey="total" fill={GREEN} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-500 mt-2">
            Fuliza is left out of this chart because its messages have no transaction date.
          </p>
        </section>
      )}
    </>
  )
}