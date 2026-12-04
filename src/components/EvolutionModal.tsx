import { useEffect } from 'react'
import type { PetId, GrowthStage } from '../game/types'
import { PetRenderer } from './svg/PetIllustrations'
import { SparkleIcon, StarIcon } from './svg/Icons'

interface EvolutionModalProps {
  isOpen: boolean
  petId: PetId
  petName: string
  stage: GrowthStage
  previousStage?: GrowthStage
  onClose: () => void
}

const STAGE_NAMES: Record<GrowthStage, string> = {
  baby: 'Bebé',
  sprout: 'Pequeño',
  young: 'Explorador',
  adult: 'Adulto',
}

const STAGE_DESCRIPTIONS: Record<PetId, Record<GrowthStage, string>> = {
  monkey: {
    baby: 'Pequeño, tierno y con curiosidad infinita por el bosque.',
    sprout: 'Ágil y juguetón con su colita enérgica en movimiento.',
    young: '¡Sus brazos son más fuertes y su cola más larga!',
    adult: '¡Un guardián de la selva, con pelaje más oscuro y grandes brazos!',
  },
  turtle: {
    baby: 'Recién nacida con caparazón suave y mirada dulce.',
    sprout: 'Desarrollando sus primeras placas protectoras.',
    young: 'Navegante de ríos con caparazón geométrico ágil.',
    adult: '¡Su caparazón tiene nuevas placas y dibujos dorados!',
  },
  toucan: {
    baby: 'Polluelo redondito con piquito tierno y plumón suave.',
    sprout: 'Iniciando el vuelo con pico de doble tono tropical.',
    young: 'Explorador de las copas con pico tricolor y alas vivaces.',
    adult: '¡Sus alas, pico tricolor y cresta han crecido!',
  },
}

export default function EvolutionModal({
  isOpen,
  petId,
  petName,
  stage,
  previousStage = stage === 'adult' ? 'young' : stage === 'young' ? 'sprout' : 'baby',
  onClose,
}: EvolutionModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const stageLabel = STAGE_NAMES[stage]
  const stageDescription = STAGE_DESCRIPTIONS[petId]?.[stage] || '¡Ha crecido felizmente en el bosque!'

  return (
    <div
      className="evolution-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`¡Evolución de ${petName}!`}
    >
      <div className="evolution-card">
        {/* Destellos festivos */}
        <div className="evolution-header-sparks">
          <SparkleIcon size={32} />
          <StarIcon size={36} filled={true} />
          <SparkleIcon size={32} />
        </div>

        <h2 className="evolution-title">¡EVOLUCIÓN!</h2>
        <p className="evolution-stage-desc">
          ¡{petName} ha alcanzado la etapa de <strong>{stageLabel}</strong>!
        </p>

        {/* Mascota en gran formato con aura de luz */}
        <div className="muyu-evolution-comparison">
          <div className="muyu-before-stage">
            <PetRenderer id={petId} stage={previousStage} size={140}/>
            <span>Antes · {STAGE_NAMES[previousStage]}</span>
          </div>
          <span className="muyu-evolution-arrow" aria-hidden="true">→</span>
          <div className="muyu-after-stage">
            <div className="evolution-sparks-bg" aria-hidden="true"/>
            <PetRenderer id={petId} stage={stage} reaction="happy" size={220} className="evolution-pet-avatar"/>
            <span>¡Ahora! · {stageLabel}</span>
          </div>
        </div>

        <p className="evolution-bio-text">{stageDescription}</p>

        <footer className="evolution-footer">
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%', minHeight: '56px', fontSize: '1.25rem' }}
            onClick={onClose}
            autoFocus
          >
            ¡Qué alegría!
          </button>
        </footer>
      </div>
    </div>
  )
}
