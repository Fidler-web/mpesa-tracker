// src/components/PasteBox.jsx
// Text area for pasting M-Pesa messages, plus a button that parses them.
import { useState } from 'react'

export default function PasteBox({ onParse, notice }) {
  const [text, setText] = useState('')

  function handleClick() {
    if (!text.trim()) return
    onParse(text)
    setText('')
  }

  return (
    <section className="bg-white rounded-lg shadow p-3 sm:p-4">
      <h2 className="font-semibold mb-2">Paste your M-Pesa messages</h2>
      {/* text-base keeps the font at 16px so iPhones don't zoom on focus */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        placeholder="Paste one or many messages here"
        className="w-full border border-gray-300 rounded-lg p-3 text-base"
      />
      <button
        onClick={handleClick}
        className="mt-2 w-full sm:w-auto h-12 px-6 bg-green-600 text-white font-medium rounded-lg active:bg-green-700"
      >
        Parse
      </button>
      {notice && <p className="mt-2 text-sm text-gray-600">{notice}</p>}
    </section>
  )
}