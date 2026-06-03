import type { Sensor, SensorValues, HealthItem, HealthState } from '../types/sensors'
import { getPct, stateOf, formatVal } from '../utils'
import { Quadrant } from './QuadrantLayout'

interface AlertRow {
  id: string
  channel: string
  value: string
  section: string
  state: HealthState
  time: string
}

interface AlertsQuadrantProps {
  sensorGroups: { sensors: Sensor[]; vals: SensorValues; section: string }[]
  healthItems: HealthItem[]
  ts: string
}

const sevStyle: Record<HealthState, string> = {
  ok:   '',
  warn: 'bg-amber-50 text-amber-700 border border-amber-200',
  err:  'bg-red-50 text-red-600 border border-red-200',
}

const sevLabel: Record<HealthState, string> = {
  ok:   'OK',
  warn: 'Warning',
  err:  'Fault',
}

export function AlertsQuadrant({ sensorGroups, healthItems, ts }: AlertsQuadrantProps) {
  const rows: AlertRow[] = []

  sensorGroups.forEach(({ sensors, vals, section }) => {
    sensors.forEach(s => {
      const pct   = getPct(s, vals[s.id] ?? s.nom)
      const state = stateOf(pct)
      if (state !== 'ok') {
        rows.push({
          id: s.id,
          channel: s.name,
          value: `${formatVal(s, vals[s.id] ?? s.nom)} ${s.unit}`,
          section,
          state,
          time: ts || '--:--:--',
        })
      }
    })
  })

  healthItems.forEach(h => {
    if (h.state !== 'ok') {
      rows.push({
        id: h.id.toUpperCase(),
        channel: h.name,
        value: h.state === 'warn' ? 'Degraded' : 'Fault',
        section: 'System',
        state: h.state,
        time: ts || '--:--:--',
      })
    }
  })

  return (
    <Quadrant title="Alerts" count={rows.length > 0 ? `${rows.length} active` : 'All clear'}>
      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 gap-2 text-slate-400">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-green-400">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M8 12l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <p className="text-[12px]">No active alerts</p>
        </div>
      ) : (
        <table className="w-full text-[11px]">
          <thead>
            <tr className="border-b border-slate-100">
              {['Severity', 'ID', 'Channel', 'Value', 'Section', 'Time'].map(h => (
                <th key={h} className="text-left text-[9px] font-semibold text-slate-400 uppercase tracking-wider pb-2 pr-3 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="py-2 pr-3">
                  <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${sevStyle[row.state]}`}>
                    {sevLabel[row.state]}
                  </span>
                </td>
                <td className="py-2 pr-3 font-mono text-[10px] text-slate-400">{row.id}</td>
                <td className="py-2 pr-3 text-slate-700">{row.channel}</td>
                <td className={`py-2 pr-3 font-mono font-medium ${row.state === 'warn' ? 'text-amber-600' : 'text-red-600'}`}>
                  {row.value}
                </td>
                <td className="py-2 pr-3">
                  <span className="text-[9px] text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded whitespace-nowrap">
                    {row.section}
                  </span>
                </td>
                <td className="py-2 font-mono text-[10px] text-slate-400 whitespace-nowrap">{row.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Quadrant>
  )
}
