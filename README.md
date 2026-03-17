# transit-at

Austrian public transit delays from the command line. Real-time data for 20 cities via the ÖBB HAFAS API.

No API key needed. No server required. Just install and go.

## Install

```
npm install -g transit-at
```

Or run directly without installing:

```
npx transit-at status wien
```

Requires Node.js 18+.

## Usage

```
transit cities                  # List supported cities
transit status [city]           # Network overview (default: wien)
transit delays [city] [type]    # Delayed vehicles (type: tram/bus/sbahn/rail)
transit line <city> <line>      # Line detail with per-stop delays
transit stops <city> <line>     # Per-stop delay table
```

### Network overview

```
$ transit status wien

WIEN — 312 vehicles live

  Tram     142 vehicles   8 delayed
  Bus       98 vehicles   5 delayed
  S-Bahn    41 vehicles   3 delayed
  Train     31 vehicles   2 delayed

  Total delayed (3+ min): 18
  Avg delay: 1.4 min
```

### Delayed vehicles

```
$ transit delays graz tram

GRAZ — 4 delayed vehicles

  LINE       TYPE     DELAY   DIRECTION
  --------------------------------------------------
  5          Tram     +8.2m   Puntigam
  1          Tram     +5.0m   Mariatrost
  7          Tram     +3.5m   LKH/Univ.-Klinikum
  3          Tram     +3.1m   Krenngasse
```

### Line detail

```
$ transit line wien 13A

13A (Bus) — Wien
  Vehicles: 14
  Avg delay: +2.3 min
  Max delay: +7.1 min
  Delayed (3+ min): 4

  Stops (from 12 stations):
    Alser Straße                   avg +3.2 min  (peak +7.1)
    Skodagasse                     avg +2.8 min  (peak +5.0)
    Neubaugasse                    avg +1.9 min  (peak +4.2)
```

### Per-stop delay table

```
$ transit stops wien 13A

13A — 12 stations reporting

  STATION                                AVG     PEAK  COUNT
  --------------------------------------------------------------
  Alser Straße                          +3.2m   +7.1m     4
  Skodagasse                            +2.8m   +5.0m     3
  Neubaugasse                           +1.9m   +4.2m     5
```

## Supported cities

Wien, Graz, Linz, Salzburg, Innsbruck, Klagenfurt, Villach, Wels, St. Pölten, Dornbirn, Wiener Neustadt, Steyr, Feldkirch, Bregenz, Leonding, Klosterneuburg, Baden bei Wien, Wolfsberg, Leoben, Krems an der Donau

## How it works

`transit-at` queries the public ÖBB HAFAS API (`fahrplan.oebb.at`) for real-time vehicle positions and scheduled/actual arrival times, then computes delays locally. All processing happens on your machine — no intermediate server.

Vehicle types: tram, bus, S-Bahn, O-Bus, and regional/long-distance rail. U-Bahn is excluded (Wien U-Bahn uses a separate system not available via HAFAS).

## Disclaimer

This is an unofficial tool and is not affiliated with, endorsed by, or associated with ÖBB (Österreichische Bundesbahnen) or any Austrian transit operator. All transit data is sourced from the public ÖBB HAFAS API. Data accuracy depends on the upstream API — use at your own discretion.

## Development

```
npm test
```

## License

MIT
