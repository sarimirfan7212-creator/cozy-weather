import { expect, test } from 'claude-code/testing'

import { rainScene, snowScene } from './hooks/scenes'

const PANE = {
  plugin: 'cozy-weather',
  component: 'Pane',
  requestId: 'weather',
  props: {
    title: 'Weather',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
  surface: 'desktop',
} as const

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

const engine = (on: any, stored: unknown) => {
  const seen: { sets: any[]; saved: any[]; clears: number } = { sets: [], saved: [], clears: 0 }
  on('command.register', () => ({ value: { command: 'weather' } }))
  on('session.start', (_: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
  on('store.get', () => ({ value: stored }))
  on('store.set', (_: unknown, e: { value: unknown }) => {
    seen.saved.push(e.value)

    return { value: undefined }
  })
  on('theme.set', (_: unknown, e: unknown) => {
    seen.sets.push(e)

    return { value: { isDrawn: true, requestId: 'b' } }
  })
  on('theme.clear', () => {
    seen.clears++

    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('ui.toast', () => ({ value: undefined }))

  return seen
}

test('the first session starts with snow', async ($, on) => {
  const seen = engine(on, undefined)
  await $.session.start(START)

  expect(seen.sets.length).toBe(1)
  expect(JSON.stringify(seen.sets[0])).toContain('snow-2')
})

test('a saved choice comes back in a new session', async ($, on) => {
  const seen = engine(on, { weather: 'rain', level: 3, isSoundOn: false })
  await $.session.start(START)

  expect(JSON.stringify(seen.sets[0])).toContain('rain-3')
  expect(JSON.stringify(seen.sets[0]).includes('ambience')).toBe(false)
})

test('the picker changes, saves and turns off', async ($, on) => {
  const seen = engine(on, undefined)
  await $.session.start(START)
  const ui = await $.ui.mount(PANE)

  await ui.press({ key: 'rain' })
  await ui.press({ key: 'heavy' })
  expect(seen.saved.at(-1)).toEqual({ weather: 'rain', level: 3, isSoundOn: true })
  expect(JSON.stringify(seen.sets.at(-1))).toContain('crackle')

  await ui.press({ key: 'off' })
  expect(seen.clears).toBe(1)
  await ui.unmount()
})

test('every scene stays well under the size the app accepts', () => {
  for (const level of [1, 2, 3] as const) {
    expect(snowScene(level).length < 55000).toBe(true)
    expect(rainScene(level).length < 55000).toBe(true)
  }
})
