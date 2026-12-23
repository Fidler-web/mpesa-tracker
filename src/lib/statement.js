// Turns the text of an M-Pesa statement into the same objects the SMS parser makes.
const money = (s) => Math.abs(parseFloat(s.replace(/,/g, '')))

// A row starts with a receipt code followed by the date and time.
const ROW = /(?=\b[A-Z0-9]{10}\s+\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})/
const FIELDS = /^([A-Z0-9]{10})\s+(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}):\d{2}\s+(.*?)\s*\bCompleted\b\s*((?:-?[\d,]+\.\d{2}\s*){2,3})(.*)$/i
// Page footers and headers that can follow the last row on a page.
const FOOTER = /(For self-help|Disclaimer|Statement Verification|Terms and conditions|conditions apply|Page \d+ of|Receipt No).*$/i

function typeOf(details, isIn) {
  if (/m-?shwari/i.test(details)) return isIn ? 'mshwari_in' : 'mshwari_out'
  if (isIn) return 'received'
  if (/airtime|bundle/i.test(details)) return 'airtime'
  if (/pay ?bill/i.test(details)) return 'paybill'
  if (/merchant payment|buy goods/i.test(details)) return 'till'
  if (/withdraw/i.test(details)) return 'withdraw'
  if (/small business/i.test(details)) return 'pochi'
  return 'person'
}

function partyOf(details, type) {
  if (type.startsWith('mshwari')) return 'M-Shwari'
  const name = details.match(/\b(?:to|from|at)\b\s+(.*)$/i)?.[1] ?? details
  return name.replace(/^[\d*+]+\s*-?\s*/, '').replace(/\s*Acc\..*$/i, '').trim() || details
}

export function parseStatement(text) {
  const byId = new Map()
  const fees = new Map()

  for (const row of text.replace(/\s+/g, ' ').split(ROW)) {
    const m = row.trim().match(FIELDS)
    if (!m) continue
    const [, id, date, time, before, numbers, after] = m
    const details = `${before} ${after.replace(FOOTER, '')}`.trim()
    // Fuliza loan and repayment rows are borrowing, not income or spending.
    if (/overdraft of credit|OD loan/i.test(details)) continue

    const n = numbers.trim().split(/\s+/)
    const balance = money(n.at(-1))
    let isIn
    let amount
    if (n.length === 3) {
      isIn = money(n[0]) > 0
      amount = isIn ? money(n[0]) : money(n[1])
    } else {
      amount = money(n[0])
      // Some statements leave out the minus sign, so the wording decides.
      isIn = !n[0].startsWith('-') && /received|business payment from|deposit|shwari withdraw/i.test(details)
    }

    // Charges share the receipt code of the payment they belong to.
    if (/\bcharge\b/i.test(details)) {
      fees.set(id, (fees.get(id) ?? 0) + amount)
      continue
    }
    const type = typeOf(details, isIn)
    byId.set(id, { id, type, amount, party: partyOf(details, type), account: null, date, time, balance, cost: 0 })
  }

  for (const [id, fee] of fees) {
    if (byId.has(id)) byId.get(id).cost = fee
  }
  return [...byId.values()]
}