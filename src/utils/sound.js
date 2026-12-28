let audioCtx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext || window.webkitAudioContext
  if (!Ctor) return null
  if (!audioCtx) audioCtx = new Ctor()
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export function playUiTone(type = 'tick', enabled = false) {
  if (!enabled) return
  const ctx = getCtx()
  if (!ctx) return
  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)

    if (type === 'switch') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(340, now)
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.055)
      gain.gain.setValueAtTime(0.05, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085)
      osc.start(now)
      osc.stop(now + 0.09)
    } else if (type === 'drawer') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(280, now)
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.09)
      gain.gain.setValueAtTime(0.045, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
      osc.start(now)
      osc.stop(now + 0.125)
    } else {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(580, now)
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.03)
      gain.gain.setValueAtTime(0.032, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045)
      osc.start(now)
      osc.stop(now + 0.05)
    }
  } catch {
    // Ignore audio policy restrictions gracefully
  }
}
