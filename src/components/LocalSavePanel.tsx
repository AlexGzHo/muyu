import { createContext, useContext, useRef, useState } from 'react'
import type { GameState } from '../game/types'
import { createBackup, parseBackup } from '../game/backup'

export const LocalSaveContext = createContext<{
  state: GameState
  saved: boolean
  restore: (state: GameState) => boolean
  retry: () => void
} | null>(null)

export default function LocalSavePanel() {
  const context = useContext(LocalSaveContext)
  const fileInput = useRef<HTMLInputElement>(null)
  const generation = useRef(0)
  const [pending, setPending] = useState<GameState | null>(null)
  const [message, setMessage] = useState('')
  if (!context) return null

  const download = () => {
    const url = URL.createObjectURL(new Blob([createBackup(context.state)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'muyu-partida.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage('Respaldo preparado. Conserva el archivo en un lugar seguro.')
  }
  const choose = async (file?: File) => {
    const token = ++generation.current
    setPending(null)
    setMessage('')
    if (!file) return
    try {
      if (file.size > 5_000_000) throw new Error('El archivo supera 5 MB.')
      const parsed = parseBackup(await file.text())
      if (generation.current !== token) return
      setPending(parsed)
      setMessage('Respaldo válido. Confirma si quieres sustituir la partida actual.')
    } catch {
      if (generation.current === token) setMessage('No se pudo leer una partida válida de Muyu.')
    }
  }
  const restore = () => {
    if (!pending) return
    if (context.restore(pending)) {
      setPending(null)
      setMessage('Partida restaurada y guardada.')
    } else {
      setMessage('No se pudo guardar el respaldo. Tu partida actual sigue intacta.')
    }
  }

  return (
    <section className="muyu-save-panel" aria-label="Partida local">
      <h3>Partida local</h3>
      <p>{context.saved ? 'Progreso guardado en este navegador.' : 'No se pudo guardar. Descarga una copia antes de cerrar.'}</p>
      <p>Sin cuentas ni conexión a una base de datos. Si borras los datos del navegador, necesitarás un respaldo.</p>
      <div className="muyu-save-actions">
        <button type="button" onClick={download}>Descargar respaldo</button>
        <button type="button" onClick={() => fileInput.current?.click()}>Importar respaldo</button>
        {!context.saved && <button type="button" onClick={context.retry}>Reintentar guardado</button>}
      </div>
      <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={e => {
        void choose(e.currentTarget.files?.[0])
        e.currentTarget.value = ''
      }} />
      {pending && <div className="muyu-save-actions">
        <button type="button" onClick={restore}>Sí, sustituir partida</button>
        <button type="button" onClick={() => { ++generation.current; setPending(null); setMessage('Importación cancelada.') }}>Cancelar</button>
      </div>}
      <p role="status">{message}</p>
    </section>
  )
}
