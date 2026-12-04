import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createDefaultGameState, normalizeV2GameState } from '../src/game/persistence.ts'
import { claimMission, getMissionProgress, recommendActivity } from '../src/game/missions.ts'
import { createBackup, parseBackup } from '../src/game/backup.ts'

describe('Muyu V3 local', () => {
  it('no permite reclamar una misión sin completarla', () => {
    const s = createDefaultGameState()
    assert.equal(claimMission(s, 'monkey', 'first-step').success, false)
  })
  it('acredita frutas exactamente una vez y no toca monedas ni récords', () => {
    const s = createDefaultGameState()
    s.pets.monkey.bestStars = { counting_initial: 3 }
    s.pets.monkey.coinsBalance = 30
    const r = claimMission(s, 'monkey', 'first-step')
    assert.equal(r.success, true)
    assert.equal(r.state.pets.monkey.foodCount, 1)
    assert.equal(r.state.pets.monkey.coinsBalance, 30)
    assert.equal(r.state.pets.turtle.foodCount, 0)
    assert.equal(claimMission(r.state, 'monkey', 'first-step').success, false)
    assert.equal(claimMission(parseBackup(createBackup(r.state)), 'monkey', 'first-step').success, false)
  })
  it('calcula misiones por especie y sugiere actividades pendientes', () => {
    const s = createDefaultGameState()
    s.pets.monkey.bestStars = { counting_initial: 3, patterns_initial: 2, plant_initial: 1 }
    assert.equal(getMissionProgress(s.pets.monkey).find(m => m.id === 'forest-explorer')?.achieved, true)
    assert.equal(getMissionProgress(s.pets.turtle).find(m => m.id === 'forest-explorer')?.achieved, false)
    assert.equal(recommendActivity(s.pets.monkey, 'initial'), 'habitats')
  })
  it('rechaza datos ajenos a Muyu', () => {
    for (const invalid of ['{}', 'null', '[]', '{', '{"version":2,"pets":{}}']) {
      assert.throws(() => parseBackup(invalid))
    }
  })
  it('preserva el equipamiento válido y elimina categorías incompatibles', () => {
    const s = createDefaultGameState()
    s.pets.monkey.purchasedAccessories = ['orange_cap']
    s.pets.monkey.equippedAccessories = { face: 'orange_cap', head: 'orange_cap' }
    const next = normalizeV2GameState(s as unknown as Record<string, unknown>)
    assert.equal(next.pets.monkey.equippedAccessories?.face, null)
    assert.equal(next.pets.monkey.equippedAccessories?.head, 'orange_cap')
  })
  it('no reclama si el inventario está lleno', () => {
    const s = createDefaultGameState()
    s.pets.monkey.foodCount = 999
    s.pets.monkey.bestStars = { counting_initial: 3 }
    assert.equal(claimMission(s, 'monkey', 'first-step').success, false)
  })
})
