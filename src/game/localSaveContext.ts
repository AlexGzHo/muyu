import { createContext } from 'react'
import type { GameState } from './types'

export const LocalSaveContext = createContext<{
  state: GameState
  saved: boolean
  restore: (state: GameState) => boolean
  retry: () => void
} | null>(null)
