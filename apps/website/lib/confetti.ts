const colors = ["#2563eb", "#93c5fd", "#fbbf24", "#f472b6", "#34d399"]

/** Throws confetti from an element, or from both sides of the screen without one */
export async function celebrate(from?: Element | null) {
  const { default: confetti } = await import("canvas-confetti")
  const shared = { colors, disableForReducedMotion: true, zIndex: 100 }

  if (from) {
    const box = from.getBoundingClientRect()
    confetti({
      ...shared,
      particleCount: 70,
      spread: 75,
      startVelocity: 32,
      origin: {
        x: (box.left + box.width / 2) / window.innerWidth,
        y: (box.top + box.height / 2) / window.innerHeight,
      },
    })
    return
  }

  for (const side of [0, 1]) {
    confetti({
      ...shared,
      particleCount: 110,
      spread: 70,
      startVelocity: 55,
      angle: side ? 120 : 60,
      origin: { x: side, y: 0.75 },
    })
  }
}
