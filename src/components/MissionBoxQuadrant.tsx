import type { Sensor, SensorValues, SensorHistory } from '../types/sensors'
import { T_SENSORS } from '../data/sensors'
import { useBatteryData } from '../hooks/useBatteryData'
import { Quadrant, GroupLabel, SensorGrid } from './QuadrantLayout'
import type { HealthState } from '../types/sensors'

interface MissionBoxQuadrantProps {
  vals: SensorValues
  hist: SensorHistory
  ts: string
  onTrendClick: (s: Sensor) => void
}

const MB_TEMPS = T_SENSORS.filter(s => s.mod === 2)

const healthColor: Record<HealthState, string> = {
  ok:   'text-green-600',
  warn: 'text-amber-600',
  err:  'text-red-600',
}

const chargePillStyle: Record<string, string> = {
  charging:    'bg-blue-50 text-blue-600 border-blue-200',
  discharging: 'bg-slate-100 text-slate-500 border-slate-200',
  full:        'bg-green-50 text-green-700 border-green-200',
  fault:       'bg-red-50 text-red-600 border-red-200',
}

const chargePillLabel: Record<string, string> = {
  charging: 'Charging', discharging: 'Discharging', full: 'Full', fault: 'Fault',
}

function formatTime(mins: number | null): string {
  if (mins === null) return '—'
  const h = Math.floor(mins / 60), m = mins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function BatteryPanel() {
  const bat = useBatteryData()
  const segments = 5
  const filledFull = Math.floor((bat.chargePct / 100) * segments)
  const partial    = ((bat.chargePct / 100) * segments) - filledFull
  const segFill    = bat.health === 'err' ? 'bg-red-500' : bat.health === 'warn' ? 'bg-amber-400' : 'bg-green-400'

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`text-[22px] font-semibold leading-none ${healthColor[bat.health]}`}>
            {bat.chargePct.toFixed(0)}
            <span className="text-[11px] font-normal text-slate-400 ml-0.5">%</span>
          </span>
          {/* segments */}
          <div className="flex gap-1 items-center">
            {Array.from({ length: segments }).map((_, i) => (
              <div key={i} className="w-4 h-2.5 rounded-sm border border-slate-200 bg-white overflow-hidden">
                <div
                  className={`h-full transition-[width] duration-700 ${segFill}`}
                  style={{ width: i < filledFull ? '100%' : i === filledFull && partial > 0 ? `${partial * 100}%` : '0%' }}
                />
              </div>
            ))}
            <div className="w-1 h-1.5 bg-slate-300 rounded-r" />
          </div>
        </div>
        <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border ${chargePillStyle[bat.chargeState]}`}>
          {chargePillLabel[bat.chargeState]}
        </span>
      </div>

      <p className="text-[10px] text-slate-400 mb-2">
        {bat.chargeState === 'discharging' ? `${formatTime(bat.timeRemainingMin)} remaining` : bat.chargeState === 'charging' ? 'Charging…' : 'Fully charged'}
      </p>

      <div className="grid grid-cols-4 gap-1.5">
        {([
          ['Voltage',  `${bat.voltage.toFixed(1)} V`,                          ''],
          ['Current',  `${Math.abs(bat.current).toFixed(1)} A`,                bat.current >= 0 ? 'text-blue-600' : ''],
          ['Temp',     `${bat.tempC.toFixed(1)} °C`,                           bat.tempC > 45 ? 'text-amber-600' : ''],
          ['Power',    `${Math.abs(bat.voltage * bat.current).toFixed(0)} W`,  ''],
        ] as [string, string, string][]).map(([lbl, val, cls]) => (
          <div key={lbl} className="bg-white border border-slate-200 rounded px-2 py-1.5">
            <p className="text-[9px] text-slate-400 mb-0.5">{lbl}</p>
            <p className={`text-[11px] font-semibold ${cls || 'text-slate-800'}`}>{val}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function MissionBoxQuadrant({ vals, onTrendClick }: MissionBoxQuadrantProps) {
  return (
    <Quadrant title="Mission box" count={`${MB_TEMPS.length} temp channels`}>
      <GroupLabel label="Temperature — HPM effector mod 2" />
      <SensorGrid sensors={MB_TEMPS} vals={vals} onTrendClick={onTrendClick} />

      <GroupLabel label="Battery — BAT-01" />
      <BatteryPanel />
    </Quadrant>
  )
}
