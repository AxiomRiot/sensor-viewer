# Health and Status Viewer — Project Brief

A React TypeScript engineering dashboard for monitoring Advantech ADAM-6000 DAQ
modules in real time. Built with Vite, Tailwind CSS v3, and Chart.js.

---

## Layout

The UI is a fixed-height 2×2 grid (no scrolling on the outer shell). Each quadrant
fills its cell and internally scrolls if content overflows.

```
┌─────────────────────┬─────────────────────┐
│  Alerts             │  Riser              │
│  Live alert table   │  Pressure + Temp    │
│  across all         │  + Vacuum sensors   │
│  sections           │                     │
├─────────────────────┼─────────────────────┤
│  Mission box        │  System             │
│  Temperature +      │  Radar + Camera     │
│  Battery status     │  health + CPU stats │
└─────────────────────┴─────────────────────┘
```

---

## Quadrant contents

### Alerts (top-left)
- Live table of all out-of-threshold sensors and degraded health items
- Columns: Severity | ID | Channel | Value | Section | Time
- Shows "No active alerts" when clear

### Riser (top-right)
- **Marx pressure** — P-01 to P-08 (ADAM-6017 mod 1, kPa)
- **Antenna pressure** — P-09 to P-16 (ADAM-6017 mod 2, kPa)
- **Temperature — HPM effector mod 1** — T-01 to T-08 (ADAM-6018, °C)
- **Vacuum — ion gauge** — V-01 to V-04 (ADAM-6017 mod 1, Torr, high-vacuum 1e-7–1e-3)

### Mission box (bottom-left)
- **Temperature — HPM effector mod 2** — T-09 to T-16 (ADAM-6018, °C)
- **Battery — BAT-01** — charge %, voltage, current, temp, power, time remaining

### System (bottom-right)
- **Perception** — Radar array, Camera front, Camera rear (OK / Degraded / Fault badges)
- **Host machine** — CPU usage, Memory, Disk I/O (animated bar indicators)

---

## Sensor cards

Compact cards show **name + current value + status dot** only. Every card is a
button — clicking opens the Trend dialog for that channel.

Threshold states:
- **OK** — white background, green dot
- **Warning** (pct > 0.65) — amber tinted background, amber border
- **Fault** (pct > 0.85) — red tinted background, red border

Vacuum sensors use a log₁₀ scale for threshold calculation (not linear).
Torr values are formatted with `toExponential(2)`.

---

## Trend dialog

A Chart.js line chart modal that opens when any sensor card is clicked.
- Backdrop click or Escape key closes it
- 1 min / 2 min range toggle
- Shows Current / Min / Max / Avg stats
- Chart accent colour adapts to sensor health state (blue / amber / red)
- Y-axis is logarithmic for Torr sensors

---

## Sensor data

All defined in `src/data/sensors.ts`.

| Export | Count | Unit | Notes |
|--------|-------|------|-------|
| `P_SENSORS` | 16 | kPa | mod 1 = Marx, mod 2 = Antenna |
| `T_SENSORS` | 16 | °C | mod 1 = Riser, mod 2 = Mission box |
| `V_SENSORS` | 8 | Torr | mod 1 = ion gauge, mod 2 = convection gauge |
| `HEALTH_ITEMS` | 3 | — | Radar, Camera front, Camera rear |

---

## Data connection

Sensor data is simulated via `src/hooks/useSensorData.ts` (setInterval jitter).
Battery data is simulated via `src/hooks/useBatteryData.ts`.
CPU stats are simulated inside `SystemQuadrant.tsx`.

**To connect real data**, replace the `setInterval` in `useSensorData.ts`:

```ts
// WebSocket example
useEffect(() => {
  const ws = new WebSocket('ws://192.168.1.100/sensors')
  ws.onmessage = (e) => {
    const incoming: SensorValues = JSON.parse(e.data)
    setState(prev => {
      const nextVals = { ...prev.vals, ...incoming }
      const nextHist: SensorHistory = { ...prev.hist }
      Object.keys(incoming).forEach(id => {
        nextHist[id] = [...(prev.hist[id] ?? []).slice(-119), incoming[id]]
      })
      return { vals: nextVals, hist: nextHist, ts: new Date().toLocaleTimeString() }
    })
  }
  return () => ws.close()
}, [])
```

---

## File structure

```
src/
├── App.tsx                        # Root — 2×2 grid, header, trend dialog
├── main.tsx                       # React entry
├── index.css                      # Tailwind directives
├── types/
│   └── sensors.ts                 # Sensor, HealthItem, BatteryStatus, etc.
├── data/
│   └── sensors.ts                 # All sensor/health definitions
├── utils/
│   └── index.ts                   # getPct, formatVal, Tailwind color maps
├── hooks/
│   ├── useSensorData.ts           # Live sensor data loop
│   └── useBatteryData.ts          # Live battery data loop
└── components/
    ├── CompactCard.tsx            # Name + value card (used everywhere)
    ├── QuadrantLayout.tsx         # Quadrant, GroupLabel, SensorGrid
    ├── AlertsQuadrant.tsx         # Top-left alert table
    ├── RiserQuadrant.tsx          # Top-right sensor groups
    ├── MissionBoxQuadrant.tsx     # Bottom-left temp + battery
    ├── SystemQuadrant.tsx         # Bottom-right health + CPU
    ├── TrendModal.tsx             # Chart.js trend dialog
    ├── SensorCard.tsx             # (legacy — superseded by CompactCard)
    ├── TabComponents.tsx          # (legacy — superseded by QuadrantLayout)
    └── Tabs.tsx                   # (legacy — superseded by *Quadrant files)
```

---

## Quick start

```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm run build     # production build
npm run typecheck # tsc --noEmit
```

---

## Key design decisions

- **Fixed-height layout** — `h-screen`, `overflow-hidden` on root, quadrants scroll internally
- **Compact cards** — sensor cards intentionally show only name + value to maximise density
- **Click-to-trend** — every card is a button; the trend dialog is the only detail view
- **Tailwind semantic colours** — green-400/amber-400/red-500 for ok/warn/err throughout
- **Log scale for vacuum** — Torr spans ~7 decades so linear % would be meaningless
- **No tabs** — everything is visible on one screen simultaneously

---

*Generated from claude.ai conversation — Health and Status Viewer project.*
