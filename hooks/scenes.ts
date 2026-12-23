// Snow and rain, as quiet as the app's own snow. To stay light, each depth is a
// single path, only whole layers move, and they move in steps rather than on
// every frame.
import type { Level } from '../types'

const WIDTH = 1600
const HEIGHT = 900

// The same numbers every time, so a redraw does not reshuffle the sky.
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t

  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// The app's own page colors, day and night, so only the weather is new.
const frame = (style: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice">` +
  `<style>rect{fill:#faf9f5}path{fill:none;stroke:#5f5e59;stroke-linecap:round}` +
  `@media (prefers-color-scheme: dark){rect{fill:#1a1a1a}path{stroke:#fff}}` +
  `${style}</style><rect width="${WIDTH}" height="${HEIGHT}"/>${body}</svg>`

// far, near
const FLAKES: Record<Level, readonly number[]> = {
  1: [110, 50],
  2: [220, 100],
  3: [360, 170],
}
const DROPS: Record<Level, readonly number[]> = {
  1: [60, 30],
  2: [120, 60],
  3: [220, 110],
}

export const snowScene = (level: Level) => {
  const next = random(11)
  const depths = [
    { size: 2, opacity: 0.45, seconds: 70, drift: 60 },
    { size: 2.8, opacity: 0.6, seconds: 46, drift: -50 },
  ]

  const layers = depths.map((depth, i) => {
    let dots = ''

    for (let n = 0; n < (FLAKES[level][i] ?? 0); n++) {
      const x = Math.round(next() * (WIDTH + 120) - 60)
      const y = Math.round(next() * HEIGHT)
      // A dot is a line of no length. The second copy sits where the first one
      // will be a screen later, so the fall loops with no seam.
      dots += `M${x} ${y}h0M${x - depth.drift} ${y - HEIGHT}h0`
    }

    return `<path class="l${i}" d="${dots}" stroke-width="${depth.size}" opacity="${depth.opacity}"/>`
  })

  const style = depths
    .map(
      (d, i) =>
        `.l${i}{animation:f${i} ${d.seconds}s steps(${d.seconds * 16}) infinite}` +
        `@keyframes f${i}{to{transform:translate(${d.drift}px,${HEIGHT}px)}}`,
    )
    .join('')

  return frame(style, layers.join(''))
}

export const rainScene = (level: Level) => {
  const next = random(29)
  const slant = 0.14
  const drift = Math.round(HEIGHT * slant)
  const depths = [
    { length: 10, width: 1, opacity: 0.32, seconds: 2 },
    { length: 17, width: 1.3, opacity: 0.48, seconds: 1.4 },
  ]

  const layers = depths.map((depth, i) => {
    let streaks = ''

    for (let n = 0; n < (DROPS[level][i] ?? 0); n++) {
      const x = Math.round(next() * (WIDTH + drift))
      const y = Math.round(next() * HEIGHT)
      const length = Math.round(depth.length * (0.7 + next() * 0.6))
      const lean = Math.round(length * slant * 10) / 10
      streaks += `M${x} ${y}l-${lean} ${length}M${x + drift} ${y - HEIGHT}l-${lean} ${length}`
    }

    return `<path class="l${i}" d="${streaks}" stroke-width="${depth.width}" opacity="${depth.opacity}"/>`
  })

  const style =
    `@keyframes pour{to{transform:translate(-${drift}px,${HEIGHT}px)}}` +
    depths
      .map((d, i) => `.l${i}{animation:pour ${d.seconds}s steps(${Math.round(d.seconds * 30)}) infinite}`)
      .join('')

  return frame(style, layers.join(''))
}
