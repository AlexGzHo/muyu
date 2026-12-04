import type { ActivityId, DifficultyLevel, GameState, PetId, PetProgress } from './types.ts'
import { VALID_ACTIVITIES, VALID_DIFFICULTIES, getPetGameStars } from './rules.ts'

export const MISSIONS = [
  { id: 'first-step', title: 'Primer paso', description: 'Completa una actividad.', target: 1, reward: 1, metric: 'activities' },
  { id: 'forest-explorer', title: 'Explorador del bosque', description: 'Descubre 3 actividades diferentes.', target: 3, reward: 2, metric: 'activities' },
  { id: 'forest-friend', title: 'Amigo del bosque', description: 'Descubre las 7 actividades.', target: 7, reward: 3, metric: 'activities' },
  { id: 'bright-stars', title: 'Estrellas brillantes', description: 'Consigue 3 estrellas en 3 combinaciones de juego y nivel.', target: 3, reward: 2, metric: 'perfect' },
  { id: 'loving-care', title: 'Cuido a mi amigo', description: 'Alimenta a tu mascota 5 veces.', target: 5, reward: 2, metric: 'feedings' },
  { id: 'master-explorer', title: 'Gran explorador', description: 'Completa las 21 combinaciones de juego y nivel.', target: 21, reward: 5, metric: 'combos' },
] as const

export type MissionId = typeof MISSIONS[number]['id']
export const sanitizeMissionClaims = (value: unknown): MissionId[] =>
  Array.isArray(value) ? MISSIONS.filter(m => value.includes(m.id)).map(m => m.id) : []

export function getMissionProgress(pet: PetProgress) {
  const combinations = VALID_ACTIVITIES.flatMap(activity =>
    VALID_DIFFICULTIES.map(level => getPetGameStars(pet, activity, level)))
  const totals = {
    activities: VALID_ACTIVITIES.filter(activity =>
      VALID_DIFFICULTIES.some(level => getPetGameStars(pet, activity, level) > 0)).length,
    combos: combinations.filter(stars => stars > 0).length,
    perfect: combinations.filter(stars => stars === 3).length,
    feedings: Math.max(0, pet.totalFeedings),
  }
  return MISSIONS.map(m => ({
    ...m,
    progress: Math.min(m.target, totals[m.metric]),
    achieved: totals[m.metric] >= m.target,
    claimed: (pet.claimedMissions ?? []).includes(m.id),
  }))
}

export function claimMission(state: GameState, petId: PetId, id: string): { state: GameState; success: boolean } {
  const pet = state.pets[petId]
  if (!pet) return { state, success: false }
  const mission = getMissionProgress(pet).find(m => m.id === id)
  if (!mission?.achieved || mission.claimed || pet.foodCount + mission.reward > 999) return { state, success: false }
  return {
    success: true,
    state: {
      ...state,
      pets: {
        ...state.pets,
        [petId]: {
          ...pet,
          foodCount: pet.foodCount + mission.reward,
          claimedMissions: [...(pet.claimedMissions ?? []), mission.id],
        },
      },
    },
  }
}

// Prioriza juegos aún no explorados y luego la marca más baja, sin bloquear otras actividades.
export function recommendActivity(pet: PetProgress, difficulty: DifficultyLevel): ActivityId | null {
  let best: ActivityId | null = null
  let minimum = 3
  for (const id of VALID_ACTIVITIES) {
    const stars = getPetGameStars(pet, id, difficulty)
    if (stars < minimum) {
      best = id
      minimum = stars
    }
  }
  return best
}
