import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Level, WeatherChoice, Weather } from '../types'
import { rainScene, snowScene } from './scenes'
import { rainSound, snowSound } from './sound'

const PLUGIN = 'cozy-weather'
const PANE = 'weather'
const FIRST: WeatherChoice = { weather: 'snow', level: 2, isSoundOn: true }
const LEVELS = ['light', 'medium', 'heavy'] as const
const settings = atom({ plugin: 'cozy-weather', key: 'settings' } as const, FIRST, {
  shape: 'settings-1',
})

const isSettings = (value: unknown): value is WeatherChoice => {
  const s = value as WeatherChoice | undefined

  return (
    (s?.weather === 'snow' || s?.weather === 'rain' || s?.weather === 'off') &&
    (s.level === 1 || s.level === 2 || s.level === 3) &&
    typeof s.isSoundOn === 'boolean'
  )
}

const draw = async ($: EngineInterface, now: WeatherChoice) => {
  if (now.weather === 'off') {
    await $.theme.clear()

    return
  }
  const look: ThemeSetArgs = {
    backdrop: { scene: `${now.weather}-${now.level}`, glass: { blur: 0, opacity: 0.35 } },
  }
  const sound = now.weather === 'rain' ? rainSound(now.level) : snowSound(now.level)

  if (!now.isSoundOn) {
    await $.theme.set(look)

    return
  }
  try {
    await $.theme.set({ ...look, sound })
  } catch (error) {
    // An older app refuses sound: keep the picture.
    $.ui.log(String(error))
    await $.theme.set(look)
  }
}

const choose = async ($: EngineInterface, change: Partial<WeatherChoice>) => {
  const next = { ...(await read($, settings)), ...change }
  await update($, settings, () => next)
  await $.store.set('settings', next)
  await draw($, next)

  return next
}

const describe = (s: WeatherChoice) =>
  s.weather === 'off'
    ? 'Weather is off.'
    : `${s.weather === 'snow' ? 'Snow' : 'Rain'}, ${LEVELS[s.level - 1]}, sound ${s.isSoundOn ? 'on (press the speaker in the title bar to hear it)' : 'off'}.`

// "rain heavy mute" and the like. Null when a word means nothing here.
const parse = (args: string): Partial<WeatherChoice> | null => {
  let change: Partial<WeatherChoice> = {}

  for (const word of args.toLowerCase().split(/\s+/).filter(Boolean)) {
    const level = LEVELS.indexOf(word as (typeof LEVELS)[number])

    if (word === 'snow' || word === 'rain' || word === 'off') {
      change = { ...change, weather: word }
    } else if (level >= 0) {
      change = { ...change, level: (level + 1) as Level }
    } else if (word === 'sound' || word === 'mute') {
      change = { ...change, isSoundOn: word === 'sound' }
    } else {
      return null
    }
  }

  return change
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'weather',
      description: 'Snow or rain behind the conversation',
      argumentHint: '[snow|rain|off] [light|medium|heavy] [sound|mute]',
      immediate: true,
    })
    const stored = await $.store.get('settings')
    const now = isSettings(stored) ? stored : FIRST
    await update($, settings, () => now)

    if (now.weather !== 'off') {
      await draw($, now)
    }
    if (stored === undefined) {
      $.ui.toast('Cozy weather is on. Type /weather to choose snow or rain.')
    }

    return next(e)
  })

  on('command.run', { command: 'weather' }, async ($, e) => {
    if (e.args.trim() === '') {
      await $.ui.open({ id: PANE, title: 'Weather' })

      return { text: describe(await read($, settings)) }
    }
    const change = parse(e.args)

    if (change === null) {
      return { text: 'Try /weather rain heavy, /weather snow light, /weather mute or /weather off.' }
    }

    return { text: describe(await choose($, change)) }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== PLUGIN) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const [weather, size] = e.props.scene.split('-')
    const level = Number(size) as Level

    return (
      <Svg
        source={weather === 'rain' ? rainScene(level) : snowScene(level)}
        alt={weather === 'rain' ? 'Soft rain falling' : 'Snow falling softly'}
        isInteractive
      />
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const now = await read($, settings)

    const option = (key: string, label: string, isPicked: boolean, change: Partial<WeatherChoice>) => (
      <Button
        key={key}
        label={isPicked ? `✓ ${label}` : label}
        onPress={async () => {
          await choose($, change)
        }}
      />
    )
    const weathers: readonly [Weather, string][] = [
      ['snow', 'Snow'],
      ['rain', 'Rain'],
      ['off', 'Off'],
    ]

    return (
      <Box flexDirection="column" gap={1}>
        <Text bold>Weather</Text>
        <Box gap={1}>
          {weathers.map(([weather, label]) => option(weather, label, now.weather === weather, { weather }))}
        </Box>
        <Text bold>Intensity</Text>
        <Box gap={1}>
          {LEVELS.map((name, i) =>
            option(name, name[0]!.toUpperCase() + name.slice(1), now.level === i + 1, { level: (i + 1) as Level }),
          )}
        </Box>
        <Text bold>Sound</Text>
        <Box gap={1}>
          {option('sound', 'On', now.isSoundOn, { isSoundOn: true })}
          {option('mute', 'Off', !now.isSoundOn, { isSoundOn: false })}
        </Box>
        <Text dimColor>To hear it, press the speaker in the title bar.</Text>
      </Box>
    )
  })
}
