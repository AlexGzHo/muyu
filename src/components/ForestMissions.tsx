import type { ActivityId, DifficultyLevel, PetProgress } from '../game/types'
import { ACTIVITIES_CATALOG } from '../game/rules'
import { getMissionProgress, recommendActivity } from '../game/missions'

export default function ForestMissions({ pet, level, onClaim, onLaunch }: {
  pet: PetProgress
  level: DifficultyLevel
  onClaim: (id: string) => void
  onLaunch: (activity: ActivityId) => void
}) {
  const missions = getMissionProgress(pet)
  const recommended = recommendActivity(pet, level)
  const activity = ACTIVITIES_CATALOG.find(item => item.id === recommended)
  return (
    <section className="muyu-missions" aria-label="Misiones de aprendizaje">
      <div className="muyu-mission-heading">
        <div><h2>Misiones del bosque</h2><p>¡Aprende y gana frutas para {pet.name}!</p></div>
        <strong>{missions.filter(m => m.claimed).length} / {missions.length}</strong>
      </div>
      {activity && <button className="muyu-next-game" type="button" onClick={() => onLaunch(activity.id)}>
        Siguiente aventura: {activity.title} →
      </button>}
      {!activity && <p>¡Completaste todas las estrellas de este nivel! Puedes seguir jugando o elegir otro nivel en Ajustes.</p>}
      <div className="muyu-mission-grid">
        {missions.map(m => <article className="muyu-mission-card" key={m.id}>
          <h3>{m.title}</h3><p>{m.description}</p>
          <progress value={m.progress} max={m.target} aria-label={m.title} />
          <div className="muyu-mission-footer">
            <span>{m.progress}/{m.target} · {m.reward} {m.reward === 1 ? 'fruta' : 'frutas'}</span>
            {m.claimed ? <strong>¡Conseguida!</strong> :
              m.achieved ? <button type="button" disabled={pet.foodCount + m.reward > 999} onClick={() => onClaim(m.id)}>Recoger</button> : <span>En camino</span>}
          </div>
        </article>)}
      </div>
    </section>
  )
}
