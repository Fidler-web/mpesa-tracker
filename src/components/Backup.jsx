// Saves all transactions to a file and restores them from one.
export default function Backup({ transactions, onRestore }) {
  function save() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(transactions)], { type: 'application/json' })
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `mpesa-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function load(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result)
        if (!Array.isArray(data)) throw new Error('not a list')
        const valid = data.filter(
          (tx) => tx && typeof tx.id === 'string' && typeof tx.type === 'string' && Number.isFinite(tx.amount)
        )
        onRestore(valid)
      } catch {
        alert('That file is not a valid backup.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="flex gap-2">
      <button onClick={save} className="btn btn-outline flex-1">
        Save backup
      </button>
      <label className="btn btn-outline flex-1">
        Restore backup
        <input type="file" accept="application/json,.json" onChange={load} className="hidden" />
      </label>
    </div>
  )
}