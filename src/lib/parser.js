// src/lib/parser.js
// Turns raw M-Pesa SMS text into transaction objects.

const money = (s) => parseFloat(String(s).replace(/,/g, ''))
const clean = (s) => s.replace(/\s+/g, ' ').trim()
const pad = (n) => String(n).padStart(2, '0')

function isoDate(d, m, y) {
  const year = String(y).length === 2 ? 2000 + Number(y) : Number(y)
  return `${year}-${pad(m)}-${pad(d)}`
}

// "5:27 PM" -> "17:27"
function to24h(s) {
  const [, h, m, ap] = s.match(/(\d{1,2}):(\d{2})\s?([AP]M)/i)
  let hh = Number(h) % 12
  if (ap.toUpperCase() === 'PM') hh += 12
  return `${pad(hh)}:${m}`
}

// Pasted text can hold many messages run together.
// Each message starts with a 10-character code followed by "Confirmed".
export function splitMessages(raw) {
  return raw
    .split(/(?=[A-Za-z0-9]{10}\s+Confirmed)/)
    .map((m) => m.trim())
    .filter((m) => /^[A-Za-z0-9]{10}\s+Confirmed/.test(m))
}

export function parseMessage(text) {
  const t = clean(text)
  const code = t.match(/^([A-Za-z0-9]{10})\s+Confirmed/)?.[1]
  if (!code) return null

  const tx = {
    id: code,
    type: 'unknown',
    amount: 0,
    party: null,
    account: null,
    date: null,
    time: null,
    balance: null,
    cost: 0,
  }

  // Date and time, e.g. "on 10/12/26 at 5:27 PM"
  const dt = t.match(/\bon (\d{1,2})\/(\d{1,2})\/(\d{2,4}) at (\d{1,2}:\d{2} ?[AP]M)/i)
  if (dt) {
    tx.date = isoDate(dt[1], dt[2], dt[3])
    tx.time = to24h(dt[4])
  }

  const bal = t.match(/New M-PESA balance is Ksh\s?([\d,]+\.\d{2})/i)
  if (bal) tx.balance = money(bal[1])

  const cost = t.match(/Transaction cost,? Ksh\s?([\d,]+\.\d{2})/i)
  if (cost) tx.cost = money(cost[1])

  let m

  // Fuliza is a loan draw, not spending. Only the access fee is an expense.
  if ((m = t.match(/Fuliza M-PESA amount is Ksh\s?([\d,]+\.\d{2})/i))) {
    tx.type = 'fuliza'
    tx.amount = money(m[1])
    tx.cost = money(t.match(/Access Fee charged Ksh\s?([\d,]+\.\d{2})/i)?.[1] ?? 0)
    tx.outstanding = money(t.match(/outstanding amount is Ksh\s?([\d,]+\.\d{2})/i)?.[1] ?? 0)
    const due = t.match(/due on (\d{1,2})\/(\d{1,2})\/(\d{2,4})/i)
    if (due) tx.dueDate = isoDate(due[1], due[2], due[3])
    return tx
  }

  // Received: "You have received Ksh100.00 from NAME 0724***706 on ..."
  if ((m = t.match(/You have received Ksh\s?([\d,]+\.\d{2}) from (.+?)(?: (\d[\d*]{6,}))? on \d/i))) {
    tx.type = 'received'
    tx.amount = money(m[1])
    tx.party = m[2]
    return tx
  }

  // Till payment: "paid to NAME. on ..."
  if ((m = t.match(/Ksh\s?([\d,]+\.\d{2}) paid to (.+?)\.? on \d/i))) {
    tx.type = 'till'
    tx.amount = money(m[1])
    tx.party = m[2]
    return tx
  }

  // Sent: a phone number means person, an account means paybill, neither means pochi.
  if ((m = t.match(/Ksh\s?([\d,]+\.\d{2}) sent to (.+?)(?: for account (\S+))?(?: (0\d[\d*]{8,}))? on \d/i))) {
    tx.amount = money(m[1])
    tx.party = m[2]
    tx.account = m[3] ?? null
    tx.type = m[3] ? 'paybill' : m[4] ? 'person' : 'pochi'
    return tx
  }

  // Withdraw and airtime patterns are untested. Check them against real messages.
  if ((m = t.match(/Withdraw Ksh\s?([\d,]+\.\d{2}) from (.+?) New M-PESA/i))) {
    tx.type = 'withdraw'
    tx.amount = money(m[1])
    tx.party = m[2]
    return tx
  }
  if ((m = t.match(/You bought Ksh\s?([\d,]+\.\d{2}) of airtime/i))) {
    tx.type = 'airtime'
    tx.amount = money(m[1])
    return tx
  }

  return tx // type stays "unknown" for message formats the parser doesn't match
}

export function parseMessages(raw) {
  return splitMessages(raw).map(parseMessage).filter(Boolean)
}