import { useEffect, useRef } from 'react'
import type { ActiveScreen } from '../game/types'
import type { WorldRuntime } from './worldRuntime'

export default function PhaserBridge({ screen }: { screen: ActiveScreen }) {
  const host = useRef<HTMLDivElement>(null)
  const runtime = useRef<WorldRuntime | null>(null)
  const current = useRef(screen)
  useEffect(() => {
    current.current = screen
    runtime.current?.setScreen(screen)
  }, [screen])
  useEffect(() => {
    const parent = host.current
    if (!parent) return
    let cancelled = false
    void import('./worldRuntime').then(({ createWorld }) => {
      if (!cancelled) runtime.current = createWorld(parent, current.current)
    }).catch(() => { parent.dataset.engine = 'fallback' })
    return () => {
      cancelled = true
      runtime.current?.destroy()
      runtime.current = null
    }
  }, [])
  return <div className="muyu-engine-host" ref={host} aria-hidden="true" data-engine="loading" />
}
