import type { GameState } from './types.ts'
import { migrateV1ToV2, normalizeV2GameState } from './persistence.ts'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export function createBackup(state: GameState): string {
  return JSON.stringify({ format: 'muyu-local-backup', version: 1, state }, null, 2)
}

export function parseBackup(serialized: string): GameState {
  if (serialized.length > 5_000_000) throw new Error('El archivo es demasiado grande.')
  const raw: unknown = JSON.parse(serialized)
  if (!isRecord(raw)) throw new Error('No es una partida de Muyu.')
  if (raw.format === 'muyu-local-backup' && raw.version !== 1) throw new Error('Formato de respaldo no compatible.')
  const state = raw.format === 'muyu-local-backup' ? raw.state : raw
  if (!isRecord(state) || (state.version !== 1 && state.version !== 2) ||
    !isRecord(state.pets) || !isRecord(state.settings) ||
    !['monkey','turtle','toucan'].every(id => isRecord((state.pets as Record<string, unknown>)[id]))) {
    throw new Error('La partida está incompleta o no es compatible.')
  }
  const normalized = state.version === 1 ? migrateV1ToV2(state) : normalizeV2GameState(state)
  return normalized
}
