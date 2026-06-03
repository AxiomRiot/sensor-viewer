import type { Sensor } from '../types/sensors'
import { getPct, stateOf, formatVal } from '../utils'

interface CompactCardProps {
  sensor: Sensor
  val: number
  onTrendClick: () => void
}

const dotCls: Record<string, string> = {
  ok:   'bg-green-400',
  warn: 'bg-amber-400',
  err:  'bg-red-500',
}

const borderCls: Record<string, string> = {
  ok:   'border-slate-200',
  warn: 'border-amber-300',
  err:  'border-red-300',
}

const bgCls: Record<string, string> = {
  ok:   'bg-white',
  warn: 'bg-amber-50',
  err:  'bg-red-50',
}

export function CompactCard({ sensor, val, onTrendClick }: CompactCardProps) {
  const pct   = getPct(sensor, val)
  const state = stateOf(pct)

  return (
    <button
      onClick={onTrendClick}
      title={`${sensor.id} — click to view trend`}
      className={[
        'relative w-full text-left rounded-md border px-2.5 py-2 transition-all duration-150',
        'hover:shadow-sm hover:border-blue-300 hover:bg-blue-50',
        borderCls[state],
        bgCls[state],
      ].join(' ')}
    >
      {/* status dot */}
      <span className={`absolute top-2 right-2 w-1.5 h-1.5 rounded-full ${dotCls[state]}`} />

      {/* name */}
      <p className="text-[10px] text-slate-400 leading-tight truncate pr-3">{sensor.name}</p>

      {/* value */}
      <p className="text-[13px] font-semibold text-slate-800 leading-tight mt-0.5">
        {formatVal(sensor, val)}
        <span className="text-[9px] font-normal text-slate-400 ml-0.5">{sensor.unit}</span>
      </p>
    </button>
  )
}
