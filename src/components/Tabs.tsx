import { useState } from 'react'
import type { Sensor, SensorValues, SensorHistory, HealthState } from '../types/sensors'
import { SummaryRow, AlertStrips, ModuleSection } from './TabComponents'
import { TrendModal } from './TrendModal'
import { HEALTH_ITEMS, P_SENSORS, T_SENSORS, V_SENSORS } from '../data/sensors'
import { iconStyle, badgeStyle, statColor } from '../utils'

// ─── Shared trend dialog state hook ──────────────────────────────────────────

function useTrendDialog(vals: SensorValues, hist: SensorHistory) {
  const [activeSensor, setActiveSensor] = useState<Sensor | null>(null)
  const dialog = activeSensor ? (
    <TrendModal
      key={activeSensor.id}
      sensor={activeSensor}
      vals={vals}
      hist={hist}
      onClose={() => setActiveSensor(null)}
    />
  ) : null
  return { openTrend: setActiveSensor, dialog }
}

// ─── Shared props ─────────────────────────────────────────────────────────────

interface SensorTabProps {
  vals: SensorValues
  hist: SensorHistory
  ts: string
}

// ─── Pressure ─────────────────────────────────────────────────────────────────

export function PressureTab({ vals, hist, ts }: SensorTabProps) {
  const { openTrend, dialog } = useTrendDialog(vals, hist)
  return (
    <div className="p-4">
      <SummaryRow sensors={P_SENSORS} vals={vals} />
      <AlertStrips sensors={P_SENSORS} vals={vals} />
      <ModuleSection label="Marx Pressure" sensors={P_SENSORS.filter(s => s.mod === 1)} vals={vals} ts={ts} onTrendClick={openTrend} />
      <ModuleSection label="Antenna Pressure" sensors={P_SENSORS.filter(s => s.mod === 2)} vals={vals} ts={ts} onTrendClick={openTrend} />
      {dialog}
    </div>
  )
}

// ─── Temperature ──────────────────────────────────────────────────────────────

export function TemperatureTab({ vals, hist, ts }: SensorTabProps) {
  const { openTrend, dialog } = useTrendDialog(vals, hist)
  return (
    <div className="p-4">
      <SummaryRow sensors={T_SENSORS} vals={vals} />
      <AlertStrips sensors={T_SENSORS} vals={vals} />
      <ModuleSection label="HPM Effector — Module 1" sensors={T_SENSORS.filter(s => s.mod === 1)} vals={vals} ts={ts} onTrendClick={openTrend} />
      <ModuleSection label="HPM Effector — Module 2" sensors={T_SENSORS.filter(s => s.mod === 2)} vals={vals} ts={ts} onTrendClick={openTrend} />
      {dialog}
    </div>
  )
}

// ─── Vacuum ───────────────────────────────────────────────────────────────────

export function VacuumTab({ vals, hist, ts }: SensorTabProps) {
  const { openTrend, dialog } = useTrendDialog(vals, hist)
  return (
    <div className="p-4">
      <SummaryRow sensors={V_SENSORS} vals={vals} />
      <AlertStrips sensors={V_SENSORS} vals={vals} />
      <p className="text-[11px] text-slate-400 mb-2">Click Trend on any channel to view history</p>
      <ModuleSection label="Ion Gauge" sensors={V_SENSORS.filter(s => s.mod === 1)} vals={vals} ts={ts} onTrendClick={openTrend} />
      <ModuleSection label="Convection Gauge" sensors={V_SENSORS.filter(s => s.mod === 2)} vals={vals} ts={ts} onTrendClick={openTrend} />
      {dialog}
    </div>
  )
}

// ─── System Health ─────────────────────────────────────────────────────────────

const stateLabel: Record<HealthState, string> = {
  ok:   'OK',
  warn: 'Degraded',
  err:  'Fault',
}

function HealthItem({ item }: { item: typeof HEALTH_ITEMS[number] }) {
  return (
    <div className="flex items-center justify-between px-3 py-2.5 bg-white border border-slate-200 rounded-lg mb-1.5">
      <div className="flex items-center gap-2.5">
        <div className={`w-7 h-7 rounded flex items-center justify-center text-[10px] font-semibold shrink-0 ${iconStyle[item.state]}`}>
          {item.icon}
        </div>
        <div>
          <p className="text-[12px] font-medium text-slate-700">{item.name}</p>
          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{item.detail}</p>
        </div>
      </div>
      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${badgeStyle[item.state]}`}>
        {stateLabel[item.state]}
      </span>
    </div>
  )
}

export function HealthTab() {
  const counts = HEALTH_ITEMS.reduce(
    (acc, h) => ({ ...acc, [h.state]: (acc[h.state] ?? 0) + 1 }),
    {} as Record<HealthState, number>
  )

  return (
    <div className="p-4">
      <div className="grid grid-cols-4 gap-2 mb-3">
        {([
          [HEALTH_ITEMS.length, 'Total subsystems', 'text-slate-800'],
          [counts.ok   ?? 0, 'Operational', statColor.ok],
          [counts.warn ?? 0, 'Degraded',    statColor.warn],
          [counts.err  ?? 0, 'Fault',       statColor.err],
        ] as [number, string, string][]).map(([val, label, color]) => (
          <div key={label} className="bg-white border border-slate-200 rounded-lg px-3 py-2.5">
            <p className={`text-[22px] font-semibold leading-none ${color}`}>{val}</p>
            <p className="text-[10px] font-medium text-slate-400 mt-1 uppercase tracking-wider">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center mb-2 mt-4">
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Perception</span>
      </div>
      {HEALTH_ITEMS.map(item => <HealthItem key={item.id} item={item} />)}
    </div>
  )
}
