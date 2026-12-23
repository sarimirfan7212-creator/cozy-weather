export type Weather = 'snow' | 'rain' | 'off'
export type Level = 1 | 2 | 3
export type WeatherChoice = { weather: Weather; level: Level; isSoundOn: boolean }

declare module 'claude-code' {
  interface PluginState {
    'cozy-weather': { settings: Shaped<WeatherChoice> }
  }
}
