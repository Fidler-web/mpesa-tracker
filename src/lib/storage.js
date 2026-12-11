// src/lib/storage.js
// Saves and loads the transaction list in the browser's localStorage.

const KEY = 'mpesa-tracker:transactions'

export function loadTransactions() {
  try {
    const raw = localStorage.getItem(KEY)
    const data = raw ? JSON.parse(raw) : []
    return Array.isArray(data) ? data : []
  } catch {
    // Unreadable or blocked storage: start with an empty list.
    return []
  }
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(KEY, JSON.stringify(transactions))
  } catch {
    // Storage is full or blocked. The app keeps working, but nothing is saved.
  }
}