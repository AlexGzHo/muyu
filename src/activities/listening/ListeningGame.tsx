import { useState, useEffect, useRef } from 'react'
import type { ActiveMatch, DifficultyLevel } from '../../game/types'
import { generateListeningRound } from '../../game/activitiesModel'
import { BackIcon, SoundOnIcon, SparkleIcon, FoodFruitIcon } from '../../components/svg/Icons'
import { ListeningItemIcon, type ListeningItemId } from '../../components/svg/GameIllustrations'
import { PetRenderer } from '../../components/svg/PetIllustrations'
import { ActivityLandscape } from '../../components/svg/Scenery'
import { soundManager } from '../../audio/soundManager'


interface ListeningGameProps {
  soundEnabled: boolean
  activeMatch?: ActiveMatch | null
  onUpdateRound?: (roundIndex: number, partialData?: Record<string, unknown>) => void
  onComplete: (activityId: string, matchId: string) => void
  onRestart?: () => void
  onExit: () => void
}

function SearchObject({ id }: { id: ListeningItemId }) {
  return id==='monkey'||id==='turtle'||id==='toucan'
    ? <PetRenderer id={id} stage="sprout" size={150}/>
    : <ListeningItemIcon id={id} size={120}/>
}

function SearchGrove() {
  return <svg className="search-grove-art" viewBox="0 0 400 420" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 0H400V74Q354 45 301 73Q260 42 211 64Q157 39 110 72Q52 42 0 84Z" fill="#79a267"/>
    <path d="M0 111Q54 83 110 115T220 106T400 103V420H0Z" fill="#d0e1a9"/>
    <path d="M0 285Q72 242 141 281T280 269T400 260V420H0Z" fill="#b5ca86"/>
    <path d="M39 0Q55 90 43 172L12 225L0 203V0ZM359 0Q345 113 360 172L390 220H400V0Z" fill="#9b7850"/>
    <path d="M0 113Q65 78 125 115M400 164Q337 117 289 145" fill="none" stroke="#9b7850" strokeWidth="13" strokeLinecap="round"/>
    <g fill="#729c56"><path d="M0 105Q58 59 97 99Q43 134 0 105Z"/><path d="M400 148Q343 91 304 138Q352 174 400 148Z"/><path d="M0 420V319Q39 288 59 355Q88 313 118 345L94 420Z"/><path d="M400 420V308Q355 295 340 357Q307 305 282 346L309 420Z"/></g>
    <g fill="#e9c977"><circle cx="68" cy="72" r="5"/><circle cx="326" cy="95" r="6"/><circle cx="32" cy="285" r="4"/><circle cx="366" cy="293" r="5"/></g>
    <path d="M123 403Q178 363 207 318Q234 357 283 403" fill="#e3d5a2" opacity=".7"/>
  </svg>
}

const ITEM_NAMES_ES: Record<string, string> = {
  sun: 'Sol',
  flower: 'Flor',
  basket: 'Canasta',
  turtle: 'Tortuga',
  toucan: 'Tucán',
  monkey: 'Mono',
  fruit: 'Fruta',
  leaf: 'Hoja',
  'watering-can': 'Regadera',
  bear: 'Oso',
  butterfly: 'Mariposa',
}

export default function ListeningGame({
  soundEnabled,
  activeMatch,
  onUpdateRound,
  onComplete,
  onRestart,
  onExit,
}: ListeningGameProps) {
  const [matchId, setMatchId] = useState<string>(
    () => activeMatch?.id ?? `match_listening_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  )
  const difficulty: DifficultyLevel = activeMatch?.difficulty ?? 'initial'

  const [roundIndex, setRoundIndex] = useState(
    () => (activeMatch ? Math.min(2, Math.max(0, activeMatch.roundIndex)) : 0)
  )

  const hasVoice = soundManager.hasVoiceSupport()
  const [showVisualClue, setShowVisualClue] = useState(!soundEnabled || !hasVoice)
  const [feedback, setFeedback] = useState<{ id: ListeningItemId; state: 'success' | 'retry' } | null>(null)
  const [errorsCount, setErrorsCount] = useState<number>(
    () => (typeof activeMatch?.partialData?.errorsCount === 'number' ? activeMatch.partialData.errorsCount : 0)
  )
  const [hintsUsed, setHintsUsed] = useState<number>(
    () => (typeof activeMatch?.partialData?.hintsUsed === 'number' ? activeMatch.partialData.hintsUsed : 0)
  )
  const [completed, setCompleted] = useState(() => Boolean(activeMatch?.completed))

  const isProcessingRef = useRef(false)
  const timersRef = useRef<number[]>([])

  const contentVersion = activeMatch?.contentVersion ?? 2
  const currentRound = generateListeningRound(matchId, roundIndex, difficulty, contentVersion)

  const safeSetTimeout = (fn: () => void, delay: number) => {
    const timerId = window.setTimeout(fn, delay)
    timersRef.current.push(timerId)
    return timerId
  }

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((t) => clearTimeout(t))
    }
  }, [])

  const isVisualClueActive = showVisualClue || !soundEnabled || !hasVoice

  const playPromptAudio = () => {
    soundManager.speakSpanish(currentRound.spokenPrompt, soundEnabled)
  }

  useEffect(() => {
    if (!soundEnabled) {
      soundManager.cancelSpeech()
    } else {
      soundManager.speakSpanish(currentRound.spokenPrompt, soundEnabled)
    }
  }, [currentRound.spokenPrompt, soundEnabled, roundIndex, matchId])

  const handleSelect = (id: ListeningItemId) => {
    if (isProcessingRef.current || completed) return

    if (id === currentRound.targetId) {
      isProcessingRef.current = true
      setFeedback({ id, state: 'success' })
      soundManager.playSuccess(soundEnabled)

      safeSetTimeout(() => {
        if (roundIndex < 2) {
          const nextR = roundIndex + 1
          setRoundIndex(nextR)
          setFeedback(null)
          setShowVisualClue(!soundEnabled || !hasVoice)
          isProcessingRef.current = false
          onUpdateRound?.(nextR, { errorsCount, hintsUsed })
        } else {
          setCompleted(true)
          onComplete('listening', matchId)
          isProcessingRef.current = false
        }
      }, 1200)
    } else {
      const nextErrors = errorsCount + 1
      setErrorsCount(nextErrors)
      setFeedback({ id, state: 'retry' })
      soundManager.playClick(soundEnabled)

      if (nextErrors >= 2) {
        setShowVisualClue(true)
      }

      onUpdateRound?.(roundIndex, {
        errorsCount: nextErrors,
        hintsUsed,
      })

      safeSetTimeout(() => {
        setFeedback(null)
      }, 600)
    }
  }

  const handleUseHint = () => {
    if (isVisualClueActive || completed) return
    const nextHints = hintsUsed + 1
    setHintsUsed(nextHints)
    setShowVisualClue(true)
    soundManager.playClick(soundEnabled)
    playPromptAudio()
    onUpdateRound?.(roundIndex, { errorsCount, hintsUsed: nextHints })
  }

  const handleRestart = () => {
    onRestart?.()
    const newId = `match_listening_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    setMatchId(newId)
    setRoundIndex(0)
    setFeedback(null)
    setErrorsCount(0)
    setHintsUsed(0)
    setShowVisualClue(!soundEnabled || !hasVoice)
    setCompleted(false)
    isProcessingRef.current = false
    onUpdateRound?.(0, { errorsCount: 0, hintsUsed: 0 })
  }

  return (
    <main className="screen-container activity-screen listening-game-screen">
      {/* Barra de navegación superior */}
      <header className="game-nav-bar">
        <button
          type="button"
          className="btn-round-nav"
          onClick={onExit}
          aria-label="Volver al catálogo"
        >
          <BackIcon size={32} />
        </button>

        <div className="game-round-pill">
          <span className="round-badge">Ronda {roundIndex + 1}/3</span>
        </div>

        <div className="game-nav-actions">
          <button
            type="button"
            className="btn-round-nav"
            onClick={playPromptAudio}
            aria-label="Escuchar de nuevo la palabra"
          >
            <SoundOnIcon size={28} />
          </button>
          <button
            type="button"
            className={`btn-round-nav ${isVisualClueActive ? 'btn-hint-active' : ''}`}
            onClick={handleUseHint}
            aria-label="Pista visual"
          >
            <SparkleIcon size={28} />
          </button>
        </div>
      </header>

      {/* Franja de indicación auditiva o visual */}
      <div className="game-instruction-banner">
        <div className="listening-prompt-row">
          <button
            type="button"
            className="listening-speech-bubble-btn"
            onClick={playPromptAudio}
            aria-label={`Reproducir audio: ${currentRound.spokenPrompt}`}
          >
            <SoundOnIcon size={32} />
            <span className="listening-prompt-text">Busca {currentRound.targetName.toLowerCase()}</span>
          </button>
        </div>

        {isVisualClueActive && (
          <div className="visual-fallback-banner" role="status">
            <div className="visual-hint-content">
              <div className="visual-hint-icon" aria-hidden="true">
                <ListeningItemIcon id={currentRound.targetId} size={44} />
              </div>
              <div className="visual-hint-text-wrap">
                <span className="visual-hint-pill">Mira la pista</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {!completed ? (
        <div className="listening-game-play-area">
          <div className="listening-options-grid search-grove" data-count={currentRound.options.length} data-round={roundIndex} aria-label="Explora el bosque">
            <SearchGrove />
            {currentRound.options.map((optionId) => {
              const isSuccess = feedback?.id === optionId && feedback.state === 'success'
              const isRetry = feedback?.id === optionId && feedback.state === 'retry'
              const isTargetHint = isVisualClueActive && optionId === currentRound.targetId
              const itemLabel = ITEM_NAMES_ES[optionId] || optionId

              return (
                <button
                  key={optionId}
                  type="button"
                  className={`listening-option-card ${isSuccess ? 'listening-card-success' : ''} ${
                    isRetry ? 'listening-card-retry' : ''
                  } ${isTargetHint ? 'listening-card-hinted' : ''}`}
                  onClick={() => handleSelect(optionId)}
                  data-choice={optionId}
                  aria-label={`Opción ${itemLabel}${isTargetHint ? ' (pista sugerida)' : ''}`}
                >
                  {isTargetHint && (
                    <span className="listening-card-hint-badge" aria-hidden="true">
                      <SparkleIcon size={20} />
                    </span>
                  )}
                  <SearchObject id={optionId} />
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        /* Modal de celebración y resultados */
        <div className="game-modal-backdrop" role="dialog" aria-modal="true" aria-label="¡Juego completado!">
          <div className="game-celebration-card">
            <div className="celebration-sparkles">
              <SparkleIcon size={56} />
            </div>
            <h2 className="celebration-title">¡Gran Oído!</h2>
            <p className="celebration-subtitle">Escuchaste con atención y hallaste cada figura.</p>
            <div className="reward-badge-pill">
              <FoodFruitIcon size={24} />
              <span>+1 Fruta para tu amigo</span>
            </div>

            <div className="celebration-actions-row">
              <button
                type="button"
                className="btn-primary-action btn-repeat"
                onClick={handleRestart}
              >
                Volver a jugar
              </button>
              <button
                type="button"
                className="btn-secondary-action btn-forest"
                onClick={onExit}
              >
                Volver al bosque
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="scenery-layer activity-landscape">
        <ActivityLandscape kind="listening" />
      </div>
    </main>
  )
}
