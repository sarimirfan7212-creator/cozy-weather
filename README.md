# Cozy Weather

A mod for Claude Code in the desktop app: snow or rain falling quietly behind the conversation, with three intensities and optional sound. Your choice is remembered between sessions.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install cozy-weather --marketplace sarimirfan7212-creator/cozy-weather
```

Answer `y` to add the marketplace, then pick a scope.

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `sarimirfan7212-creator/cozy-weather`, then **Add plugin**.

## Use

- `/weather` opens the picker.
- `/weather rain heavy`, `/weather snow light`, `/weather mute`, `/weather sound`, `/weather off`
- Sound plays only after you press the speaker in the session's title bar.

Desktop and mobile apps only. A plain terminal draws no background.

## Files

- `hooks/register.tsx`: command, picker, saved choice
- `hooks/scenes.ts`: the snow and rain drawings
- `hooks/sound.ts`: the generated ambience

## Check

```
claude plugin validate .
claude plugin test .
```

`plugin test` needs a recent Claude Code; 2.1.229 does not have it.

## Verification state (2026-12-23)

- Validate passes and 4 tests pass.
- Still frames were checked in headless Chrome.
- Sound and readability over the drawings have not been reviewed in depth.
- Rain uses noticeably more processor than snow. Use `light` or `off` on a slow machine.
