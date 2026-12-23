// In-app "Stay Alert" messages for when spending passes money received.
// Nothing leaves the app. Messages are kept in this browser's localStorage.
import { useEffect, useState } from 'react'
import { totals } from '../lib/summary'

const KEY = 'stayAlerts'

// "active" stays true while spending is above income, so one message is made each time.
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (Array.isArray(saved?.messages)) return saved
  } catch {
    // Unreadable or blocked storage: start empty.
  }
  return { active: false, messages: [] }
}

export default function AlertInbox({ transactions }) {
  const [store, setStore] = useState(load)
  const [openId, setOpenId] = useState(null)
  const [bannerId, setBannerId] = useState(null)

  const { spent, received } = totals(transactions)
  const over = spent > received

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(store))
    } catch {
      // Storage full or blocked: messages last until the app closes.
    }
  }, [store])

  useEffect(() => {
    // The short wait lets saved transactions load before they are checked.
    const timer = setTimeout(() => {
      if (over === store.active) return
      if (!over) {
        setStore((s) => ({ ...s, active: false }))
        return
      }
      const message = { id: Date.now(), at: new Date().toISOString(), read: false }
      setStore((s) => ({ active: true, messages: [message, ...s.messages] }))
      setBannerId(message.id)
    }, 300)
    return () => clearTimeout(timer)
  }, [over, store.active])

  const markRead = (id) =>
    setStore((s) => ({
      ...s,
      messages: s.messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
    }))

  const open = (id) => {
    setOpenId(id)
    markRead(id)
  }

  const remove = (id) =>
    setStore((s) => ({ ...s, messages: s.messages.filter((m) => m.id !== id) }))

  const unread = store.messages.filter((m) => !m.read).length
  const showBanner = store.messages.some((m) => m.id === bannerId && !m.read)

  return (
    <>
      {showBanner && (
        <button
          role="alert"
          onClick={() => open(bannerId)}
          className="w-full text-left bg-red-600 text-white rounded-lg p-4"
        >
          <span className="block font-semibold">Stay Alert</span>
          <span className="block text-sm">Net spent has exceeded income. Tap to open.</span>
        </button>
      )}

      {store.messages.length > 0 && (
        <section>
          <h2 className="font-semibold mb-2">
            Inbox{unread > 0 && ` (${unread} unread)`}
          </h2>
          <ul className="space-y-2">
            {store.messages.map((m) => (
              <li key={m.id} className="bg-white rounded-lg shadow p-3">
                <button onClick={() => open(m.id)} className="w-full text-left">
                  <span className="flex items-center gap-2">
                    {!m.read && (
                      <span aria-label="Unread" className="w-2 h-2 rounded-full bg-red-600" />
                    )}
                    <span className={m.read ? '' : 'font-semibold'}>Stay Alert</span>
                  </span>
                  <span className="block text-xs text-gray-400">
                    {new Date(m.at).toLocaleString('en-KE')}
                  </span>
                </button>
                {openId === m.id && (
                  <p className="mt-2 text-sm">Net spent has exceeded income.</p>
                )}
                <div className="mt-2 flex gap-4 text-sm">
                  {!m.read && (
                    <button onClick={() => markRead(m.id)} className="py-2 text-gray-600">
                      Mark as read
                    </button>
                  )}
                  <button onClick={() => remove(m.id)} className="py-2 text-red-600">
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}