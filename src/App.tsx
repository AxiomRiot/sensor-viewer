import { useState } from 'react'
import type { Sensor } from './types/sensors'
import { P_SENSORS, T_SENSORS, V_SENSORS, HEALTH_ITEMS } from './data/sensors'
import { getPct, stateOf } from './utils'
import { useSensorData } from './hooks/useSensorData'
import { TrendModal } from './components/TrendModal'
import { AlertsQuadrant } from './components/AlertsQuadrant'
import { RiserQuadrant } from './components/RiserQuadrant'
import { MissionBoxQuadrant } from './components/MissionBoxQuadrant'
import { SystemQuadrant } from './components/SystemQuadrant'

export default function App() {
  const { vals, hist, ts } = useSensorData()
  const [activeSensor, setActiveSensor] = useState<Sensor | null>(null)

  const totalAlerts =
    [...P_SENSORS, ...T_SENSORS, ...V_SENSORS].filter(s => stateOf(getPct(s, vals[s.id] ?? s.nom)) !== 'ok').length +
    HEALTH_ITEMS.filter(h => h.state !== 'ok').length

  return (
    <div className="h-screen flex flex-col bg-slate-100 font-sans overflow-hidden">

      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-5 h-12 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-[13px] font-semibold text-slate-900 tracking-tight">
            Health and Status Viewer
          </h1>
          <span className="text-[10px] text-slate-400 font-mono">192.168.1.100 · Modbus/TCP</span>
        </div>
        <div className="flex items-center gap-3">
          {totalAlerts > 0 && (
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-600">
              {totalAlerts} alert{totalAlerts !== 1 ? 's' : ''}
            </span>
          )}
          <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 text-[11px] font-medium px-3 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse" />
            Live · 1.5 s
          </div>
          <span className="text-[11px] text-slate-400 font-mono">{ts || '--:--:--'}</span>
        </div>
      </header>

      {/* 2×2 grid */}
      <main className="flex-1 grid grid-cols-2 grid-rows-2 gap-3 p-3 overflow-hidden">

        {/* Top-left: Alerts */}
        <AlertsQuadrant
          sensorGroups={[
            { sensors: P_SENSORS, vals, section: 'Riser' },
            { sensors: T_SENSORS.filter(s => s.mod === 1), vals, section: 'Riser' },
            { sensors: V_SENSORS.filter(s => s.mod === 1), vals, section: 'Riser' },
            { sensors: T_SENSORS.filter(s => s.mod === 2), vals, section: 'Mission box' },
            { sensors: V_SENSORS.filter(s => s.mod === 2), vals, section: 'Mission box' },
          ]}
          healthItems={HEALTH_ITEMS}
          ts={ts}
        />

        {/* Top-right: Riser */}
        <RiserQuadrant
          vals={vals}
          hist={hist}
          ts={ts}
          onTrendClick={setActiveSensor}
        />

        {/* Bottom-left: Mission Box */}
        <MissionBoxQuadrant
          vals={vals}
          hist={hist}
          ts={ts}
          onTrendClick={setActiveSensor}
        />

        {/* Bottom-right: System */}
        <SystemQuadrant />

      </main>

      {/* Trend dialog */}
      {activeSensor && (
        <TrendModal
          key={activeSensor.id}
          sensor={activeSensor}
          vals={vals}
          hist={hist}
          onClose={() => setActiveSensor(null)}
        />
      )}
    </div>
  )
}
