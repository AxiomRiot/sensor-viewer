import type { Sensor } from '../types/sensors'
import { getPct, stateOf, fillColor, dotColor, borderAlert, formatVal } from '../utils'

interface SensorCardProps {
  sensor: Sensor
  val: number
  onTrendClick?: () => void
}

export function SensorCard({ sensor, val, onTrendClick }: SensorCardProps) {
  const pct = getPct(sensor, val)
  const state = stateOf(pct)

  return (
    <div className={`relative bg-white rounded-lg border p-3 transition-all duration-150 ${borderAlert[state]}`}>

      {/* Status dot */}
      <div className={`absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full ${dotColor[state]}`} />

      {/* Labels */}
      <p className="text-[9px] font-semibold text-slate-300 tracking-widest">{sensor.id}</p>
      <p className="text-[11px] text-slate-400 mt-0.5 truncate pr-4">{sensor.name}</p>

      {/* Value */}
      <p className="text-[18px] font-semibold text-slate-800 mt-1.5 leading-none">
        {formatVal(sensor, val)}
        <span className="text-[10px] font-normal text-slate-400 ml-0.5">{sensor.unit}</span>
      </p>

      {/* Gauge bar */}
      <div className="mt-2 h-0.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${fillColor[state]}`}
          style={{ width: `${(pct * 100).toFixed(1)}%` }}
        />
      </div>

      {/* Trend button */}
      <button
        className="mt-2 w-full text-[10px] font-medium text-blue-500 hover:text-blue-700 hover:bg-blue-50 border border-blue-100 hover:border-blue-200 rounded px-2 py-0.5 transition-colors flex items-center justify-center gap-1"
        onClick={onTrendClick}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M1 7.5L3.5 4.5l2 2L8 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Trend
      </button>

    </div>
  )
}
