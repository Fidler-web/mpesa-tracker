// Reads an M-Pesa statement PDF in the browser.
import { useState } from 'react'
import { parseStatement } from '../lib/statement'

// Loads pdf.js only when needed, then returns the text row by row.
async function pdfText(file, password) {
  const pdfjs = await import('pdfjs-dist')
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer(), password }).promise

  const pages = []
  for (let i = 1; i <= pdf.numPages; i++) {
    const { items } = await (await pdf.getPage(i)).getTextContent()
    // Sort top to bottom, then left to right.
    const sorted = items
      .filter((t) => t.str.trim())
      .sort((a, b) =>
        Math.abs(a.transform[5] - b.transform[5]) > 2
          ? b.transform[5] - a.transform[5]
          : a.transform[4] - b.transform[4]
      )
    pages.push(sorted.map((t) => t.str).join(' '))
  }
  return pages.join(' ')
}

export default function StatementUpload({ onImport }) {
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function handleFile(e) {
    const input = e.target
    const file = input.files[0]
    if (!file) return
    setMessage('Reading statement...')
    try {
      const found = parseStatement(await pdfText(file, password))
      if (found.length === 0) {
        setMessage('No transactions found in this PDF.')
      } else {
        onImport(found)
        setMessage(`Read ${found.length} transactions.`)
        setPassword('')
      }
    } catch (error) {
      setMessage(
        error.name === 'PasswordException'
          ? 'Enter the correct PDF password, then choose the file again.'
          : 'Could not read that PDF.'
      )
    }
    input.value = ''
  }

  return (
    <section className="bg-white rounded-2xl shadow p-3 sm:p-4 space-y-2">
      <h2 className="font-semibold">Or upload a statement PDF</h2>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="PDF password"
        className="w-full h-12 px-3 border border-gray-300 rounded-xl text-base"
      />
      <label className="btn btn-outline">
        Choose PDF
        <input type="file" accept="application/pdf" onChange={handleFile} className="hidden" />
      </label>
      {message && <p className="text-sm text-gray-600">{message}</p>}
    </section>
  )
}