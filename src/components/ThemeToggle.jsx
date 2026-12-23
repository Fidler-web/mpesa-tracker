// Switches between light and dark mode and remembers the choice.
import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem('theme')
      if (saved) return saved === 'dark'
    } catch {
      // Storage blocked: fall back to the phone's setting.
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch {
      // Ignore: the choice lasts until the page closes.
    }
  }, [dark])

  return (
    <button
      onClick={() => setDark((d) => !d)}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="h-10 px-3 rounded-full bg-white/20 text-white text-sm font-medium hover:bg-white/30 active:scale-95 transition"
    >
      {dark ? '☀ Light' : '🌙 Dark'}
    </button>
  )
}