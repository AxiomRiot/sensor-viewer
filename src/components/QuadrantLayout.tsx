import type { Sensor, SensorValues } from '../types/sensors'
import { CompactCard } from './CompactCard'

// ─── Quadrant wrapper ─────────────────────────────────────────────────────────

interface QuadrantProps {
  title: string
  count?: string
  children: React.ReactNode
}

export function Quadrant({ title, count, children }: QuadrantProps) {
  return (
    <div className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
        <h2 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{title}</h2>
        {count && <span className="text-[10px] text-slate-400">{count}</span>}
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {children}
      </div>
    </div>
  )
}

// ─── Group label ──────────────────────────────────────────────────────────────

export function GroupLabel({ label }: { label: string }) {
  return (
    <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5 mt-3 first:mt-0">
      {label}
    </p>
  )
}

// ─── 4-column sensor grid ─────────────────────────────────────────────────────

interface SensorGridProps {
  sensors: Sensor[]
  vals: SensorValues
  onTrendClick: (s: Sensor) => void
}

export function SensorGrid({ sensors, vals, onTrendClick }: SensorGridProps) {
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {sensors.map(s => (
        <CompactCard
          key={s.id}
          sensor={s}
          val={vals[s.id] ?? s.nom}
          onTrendClick={() => onTrendClick(s)}
        />
      ))}
    </div>
  )
}
