import type { Sensor, SensorValues } from '../types/sensors'
import { getPct, formatVal } from '../utils'
import { SensorCard } from './SensorCard'

// ─── Summary Row ──────────────────────────────────────────────────────────────

interface SummaryRowProps {
  sensors: Sensor[]
  vals: SensorValues
}

export function SummaryRow({ sensors, vals }: SummaryRowProps) {
  let ok = 0, warn = 0, err = 0
  sensors.forEach(s => {
    const p = getPct(s, vals[s.id] ?? s.nom)
    if (p > 0.85) err++
    else if (p > 0.65) warn++
    else ok++
  })
  return (
    <div className="grid grid-cols-4 gap-2 mb-3">
      {([
        [sensors.length, 'Total channels', 'text-slate-800'],
        [ok,   'Nominal',          'text-green-600'],
        [warn, 'Above threshold',  'text-amber-600'],
        [err,  'Fault',            'text-red-600'],
      ] as [number, string, string][]).map(([val, label, color]) => (
        <div key={label} className="bg-white border border-slate-200 rounded-lg px-3 py-2.5">
          <p className={`text-[22px] font-semibold leading-none ${color}`}>{val}</p>
          <p className="text-[10px] font-medium text-slate-400 mt-1 uppercase tracking-wider">{label}</p>
        </div>
      ))}
    </div>
  )
}

// ─── Alert Strips ─────────────────────────────────────────────────────────────

interface AlertStripsProps {
  sensors: Sensor[]
  vals: SensorValues
}

export function AlertStrips({ sensors, vals }: AlertStripsProps) {
  const alerts = sensors.filter(s => getPct(s, vals[s.id] ?? s.nom) > 0.65)
  if (!alerts.length) return null
  return (
    <div className="mb-3 space-y-1.5">
      {alerts.map(s => (
        <div key={s.id} className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-md px-3 py-1.5 text-[11px] text-amber-800 font-mono">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
          {s.id} {s.name}: {formatVal(s, vals[s.id] ?? s.nom)} {s.unit} — above threshold
        </div>
      ))}
    </div>
  )
}

// ─── Module Section ───────────────────────────────────────────────────────────

interface ModuleSectionProps {
  label: string
  sensors: Sensor[]
  vals: SensorValues
  ts?: string
  onTrendClick: (sensor: Sensor) => void
}

export function ModuleSection({ label, sensors, vals, ts, onTrendClick }: ModuleSectionProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2 mt-4">
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
        {ts && <span className="text-[10px] text-slate-300 font-mono">Updated {ts}</span>}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {sensors.map(s => (
          <SensorCard
            key={s.id}
            sensor={s}
            val={vals[s.id] ?? s.nom}
            onTrendClick={() => onTrendClick(s)}
          />
        ))}
      </div>
    </div>
  )
}
