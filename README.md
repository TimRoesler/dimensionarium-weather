# Dimensionarium Weather Sync

Dimensionarium Weather Sync pulls real-world weather from the Open-Meteo API and renders it on all participating scenes via FXMaster effects — including day/night handling based on sunrise and sunset.

## Features

- Live weather from Open-Meteo (Berlin by default, configurable time offset)
- Measured values are mapped to four intensity tiers — *Very light / Light / Heavy / Very heavy* — per effect type (rain, snow, clouds, fog), freely mixable (e.g. heavy clouds + heavy rain)
- Rain renders top-down (bird's-eye view); thunderstorms add lightning flashes
- Per-scene flags: follow global weather, follow day/night, exclude individual effects, intensity multiplier
- Chat announcement of current conditions including tier labels
- GM controller with auto-failover and socket sync to all clients
- Performance scale setting to globally reduce particle density
- Debug window showing weather payload, scene flags, and resulting FXMaster entries
- English and German localization

## Requirements

- [Gambit's FXMaster](https://github.com/gambit07/fxmaster)
- [libWrapper](https://github.com/ruipin/fvtt-lib-wrapper)

## Compatibility

- Foundry VTT 13+, verified for Foundry VTT 14

## Installation

In Foundry VTT, open **Add-on Modules → Install Module** and paste:

```text
https://github.com/TimRoesler/dimensionarium-weather/releases/latest/download/module.json
```

## Repository

https://github.com/TimRoesler/dimensionarium-weather
