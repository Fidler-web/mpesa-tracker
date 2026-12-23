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

// Where a new message starts: M-Pesa code, bank "Ref:", or bank "Dear ..., you have sent".
// Also split on blank lines and on other "Dear ...," bank messages.
const START = /\n\s*\n|(?=[A-Z0-9]{10}\s+Confirmed|Ref:[A-Z0-9]+:\s*Dear|(?<!Ref:[A-Z0-9]+:\s*)Dear [^,.]{1,60},)/i

export function splitMessages(raw) {
  return raw.split(START).map((m) => m.trim()).filter(Boolean)
}
// Bank SMS don't say "Confirmed", so they are read separately.
function parseBank(t) {
  const base = { account: null, balance: null, cost: 0, via: 'bank' }
  let m = t.match(/You have received KES\s?([\d,]+(?:\.\d+)?) on your M-Pesa from (.+?) at (\d{1,2})-(\d{1,2})-(\d{4}) (\d{1,2}:\d{2} ?[AP]M).*?receipt number is:?\s*([A-Z0-9]{10})/i)
  if (m) {
    return { ...base, id: m[7], type: 'received', amount: money(m[1]), party: m[2],
      date: isoDate(m[3], m[4], m[5]), time: to24h(m[6]) }
  }
  // This bank writes the date as month/day/year.
  m = t.match(/you have sent Ksh\.?\s?([\d,]+(?:\.\d+)?) to (.+?) for (\S+) on (\d{1,2})\/(\d{1,2})\/(\d{4}) at (\d{2}:\d{2}).*?MPESA Ref\.?\s*([A-Z0-9]{10})/i)
  if (m) {
    return { ...base, id: m[8], type: 'paybill', amount: money(m[1]), party: m[2], account: m[3],
      date: isoDate(m[5], m[4], m[6]), time: m[7] }
  }
  return null
}

export function parseMessage(text) {
  const t = clean(text)
    const bank = parseBank(t)
  if (bank) return bank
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

    const bal = t.match(/M-PESA balance is Ksh\.?\s?([\d,]+\.\d{2})/i)
  if (bal) tx.balance = money(bal[1])

   const cost = t.match(/Transaction cost,? Ksh\.?\s?([\d,]+\.\d{2})/i)
  if (cost) tx.cost = money(cost[1])

  let m
    // Money moved between your M-Pesa and M-Shwari.
  if ((m = t.match(/Ksh\s?([\d,]+\.\d{2}) transferred (to|from) M-Shwari/i))) {
    tx.type = m[2].toLowerCase() === 'to' ? 'mshwari_out' : 'mshwari_in'
    tx.amount = money(m[1])
    tx.party = 'M-Shwari'
    return tx
  }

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

   return { ...tx, raw: t } // unknown format: keep the text so it can be shown
}

export function parseMessages(raw) {
  const byId = new Map()
    for (const chunk of splitMessages(raw)) {
    let tx = parseMessage(chunk)
    if (!tx) {
      // Keep unread text only if it mentions an amount.
      if (!/(Ksh|KES)\.?\s?\d/i.test(chunk)) continue
      const text = clean(chunk)
      tx = { id: text, type: 'unknown', amount: 0, cost: 0, party: null, date: null, raw: text }
    }
    // Keep the M-Pesa copy, which has no "via" field and includes the balance.
    if (!byId.has(tx.id) || !tx.via) byId.set(tx.id, tx)
  }
  return [...byId.values()]
}