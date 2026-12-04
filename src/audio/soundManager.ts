import { voiceGuide } from './voiceGuide'

/* ============================================================
   Muyu: Crece Conmigo — Gestor de Audio y Voz Nativo
   Sin dependencias externas (Web Audio API + SpeechSynthesis)
   ============================================================ */

class SoundManager {
  private audioCtx: AudioContext | null = null

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass()
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {})
    }
    return this.audioCtx
  }

  // Tono de clic táctil suave
  public playClick(enabled = true): void {
    if (!enabled) return
    try {
      const ctx = this.getAudioContext()
      if (!ctx) return
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(440, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08)

      gain.gain.setValueAtTime(0.075, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start()
      osc.stop(ctx.currentTime + 0.08)
    } catch {
      // Audio no bloqueante
    }
  }

  // Tono de acierto / éxito
  public playSuccess(enabled = true): void {
    if (!enabled) return
    try {
      const ctx = this.getAudioContext()
      if (!ctx) return
      const now = ctx.currentTime

      const notes = [523.25, 659.25, 783.99, 1046.5] // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now + idx * 0.08)

        gain.gain.setValueAtTime(0.085, now + idx * 0.08)
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25)

        osc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(now + idx * 0.08)
        osc.stop(now + idx * 0.08 + 0.25)
      })
    } catch {
      // Audio no bloqueante
    }
  }

  // Tono amable de reintento (sin sonidos alarmantes)
  public playGentleRetry(enabled = true): void {
    if (!enabled) return
    try {
      const ctx = this.getAudioContext()
      if (!ctx) return
      const now = ctx.currentTime

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(320, now)
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.15)

      gain.gain.setValueAtTime(0.1, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 0.15)
    } catch {
      // Silencioso
    }
  }

  public cancelSpeech():void { voiceGuide.cancel() }
  public getSpanishVoice():SpeechSynthesisVoice|null { return voiceGuide.spanishVoice() }
  public hasVoiceSupport():boolean { return voiceGuide.supported() }
  public hasSpanishVoice():boolean { return this.getSpanishVoice()!==null }
  public speakSpanish(text:string,enabled=true):Promise<void> { return voiceGuide.speak(text,enabled) }
}
export const soundManager=new SoundManager()
