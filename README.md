# Sensor Dashboard — React TypeScript

Engineering sensor interface for Advantech ADAM-6000 modules.
Built with React 18, TypeScript, Vite, Tailwind CSS, and Chart.js.

## Quick start

```bash
npm install
npm run dev
```

## Project structure

```
src/
├── App.tsx                    # Root — tab bar, header, status bar
├── main.tsx                   # React entry point
├── index.css                  # Tailwind directives
├── types/
│   └── sensors.ts             # Sensor, HealthItem, SensorValues, etc.
├── data/
│   └── sensors.ts             # P_SENSORS, T_SENSORS, V_SENSORS, HEALTH_ITEMS
├── utils/
│   └── index.ts               # getPct, formatVal, Tailwind color maps
├── hooks/
│   └── useSensorData.ts       # Live data loop (replace with WebSocket)
└── components/
    ├── SensorCard.tsx          # Channel card with gauge bar
    ├── TabComponents.tsx       # SummaryRow, AlertStrips, ModuleSection
    ├── TrendModal.tsx          # Chart.js trend panel (vacuum sensors)
    └── Tabs.tsx                # PressureTab, TemperatureTab, VacuumTab, HealthTab
```

## Connecting real data

Replace the `setInterval` loop in `src/hooks/useSensorData.ts` with your
actual transport. The `vals` shape is `Record<string, number>` keyed by
sensor ID and `hist` is `Record<string, number[]>` (last 120 readings).

### WebSocket example

```ts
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

### Modbus/TCP polling (via a REST bridge)

```ts
useEffect(() => {
  const id = setInterval(async () => {
    const res = await fetch('http://192.168.1.100/api/channels')
    const incoming: SensorValues = await res.json()
    setState(prev => ({ ...prev, vals: { ...prev.vals, ...incoming } }))
  }, 1500)
  return () => clearInterval(id)
}, [])
```

## Tech stack

| Package | Version | Purpose |
|---------|---------|---------|
| react / react-dom | ^18.2 | UI framework |
| typescript | ^5.3 | Type safety |
| vite | ^5.0 | Build tool |
| tailwindcss | ^3.4 | Utility-first styling |
| chart.js | ^4.4 | Trend charts (vacuum tab) |
| @vitejs/plugin-react | ^4.2 | JSX transform |
