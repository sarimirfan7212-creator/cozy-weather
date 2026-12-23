// Numbers only: the app makes the sound from these, once the speaker is pressed.
import type { ThemeSound } from 'claude-code'

import type { Level } from '../types'

export const rainSound = (level: Level): ThemeSound => {
  const i = level - 1

  return {
    ambience: {
      reverb: 0.2,
      layers: [
        // the hiss of rain
        { wave: 'pink', drone: true, gain: [0.16, 0.26, 0.38][i]!, filter: { type: 'lowpass', hz: [1700, 2800, 4400][i]! } },
        // the low roll on the roof
        { wave: 'brown', drone: true, gain: [0.1, 0.2, 0.34][i]!, filter: { type: 'lowpass', hz: 480 } },
        // drops on the window sill
        { wave: 'crackle', scatter: [2.5, 5, 9][i]!, gain: [0.12, 0.17, 0.22][i]!, release: 0.08, filter: { type: 'highpass', hz: 1400 } },
      ],
    },
  }
}

export const snowSound = (level: Level): ThemeSound => {
  const i = level - 1

  return {
    ambience: {
      reverb: 0.3,
      layers: [
        // a slow winter wind
        { wave: 'brown', drone: true, gain: [0.1, 0.16, 0.28][i]!, filter: { type: 'lowpass', hz: [320, 450, 700][i]! }, tremolo: { hz: 0.07, depth: 0.5 } },
        { wave: 'pink', drone: true, gain: [0.02, 0.05, 0.1][i]!, filter: { type: 'bandpass', hz: 600 }, tremolo: { hz: 0.11, depth: 0.8 } },
      ],
    },
  }
}
