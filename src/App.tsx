import { useState } from 'react'
import { PressureTab, TemperatureTab, VacuumTab, HealthTab } from './components/Tabs'
import { PowerTab } from './components/PowerTab'
import { P_SENSORS, T_SENSORS, V_SENSORS, HEALTH_ITEMS } from './data/sensors'
import { getPct } from './utils'
import { useSensorData } from './hooks/useSensorData'

type TabId = 'pressure' | 'temperature' | 'vacuum' | 'power' | 'health'

const TABS: { id: TabId; label: string }[] = [
  { id: 'pressure',    label: 'Pressure' },
  { id: 'temperature', label: 'Temperature' },
  { id: 'vacuum',      label: 'Vacuum' },
  { id: 'power',       label: 'Power' },
  { id: 'health',      label: 'System health' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('pressure')
  const { vals, hist, ts } = useSensorData()

  const alertCount = (sensors: typeof P_SENSORS) =>
    sensors.filter(s => getPct(s, vals[s.id] ?? s.nom) > 0.65).length

  const alerts: Record<TabId, number> = {
    pressure:    alertCount(P_SENSORS),
    temperature: alertCount(T_SENSORS),
    vacuum:      alertCount(V_SENSORS),
    power:       0, // driven by PowerTab's internal state
    health:      HEALTH_ITEMS.filter(h => h.state !== 'ok').length,
  }

  const totalWarnings = alerts.pressure + alerts.temperature + alerts.vacuum

  return (
    <div className="min-h-screen bg-slate-50 font-sans">

      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-5 h-14 flex items-center justify-between">
        <div>
          <h1 className="text-[13px] font-semibold text-slate-900 tracking-tight">
            Health and Status Viewer
          </h1>
          <p className="text-[11px] text-slate-400 mt-0.5">192.168.1.100 · Modbus/TCP</p>
        </div>
        <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 text-[11px] font-medium px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
          Live · 1.5 s
        </div>
      </header>

      {/* Tab bar */}
      <nav className="bg-white border-b border-slate-200 px-5 flex">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={[
              'flex items-center gap-1.5 text-[12px] font-medium px-4 h-10 border-b-2 transition-colors',
              activeTab === tab.id
                ? 'text-slate-900 border-blue-500'
                : 'text-slate-400 border-transparent hover:text-slate-600',
            ].join(' ')}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            {tab.id !== 'power' && (
              <span
                className={[
                  'text-[10px] font-semibold px-1.5 py-0.5 rounded min-w-[18px] text-center',
                  alerts[tab.id] > 0
                    ? 'bg-red-50 text-red-600'
                    : 'bg-slate-100 text-slate-400',
                ].join(' ')}
              >
                {alerts[tab.id]}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Tab content */}
      <main>
        {activeTab === 'pressure'    && <PressureTab    vals={vals} hist={hist} ts={ts} />}
        {activeTab === 'temperature' && <TemperatureTab vals={vals} hist={hist} ts={ts} />}
        {activeTab === 'vacuum'      && <VacuumTab      vals={vals} hist={hist} ts={ts} />}
        {activeTab === 'power'       && <PowerTab />}
        {activeTab === 'health'      && <HealthTab />}
      </main>

      {/* Status bar */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 h-9 flex items-center px-5 gap-4">
        <span className="flex items-center gap-1.5 text-[11px] text-green-600 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          Connected
        </span>
        <span className="text-[11px] text-slate-400">40 channels</span>
        {totalWarnings > 0 && (
          <span className="text-[11px] text-amber-600 font-medium">
            {totalWarnings} warning{totalWarnings !== 1 ? 's' : ''}
          </span>
        )}
        {alerts.health > 0 && (
          <span className="text-[11px] text-red-600 font-medium">
            {alerts.health} fault{alerts.health !== 1 ? 's' : ''}
          </span>
        )}
        <span className="ml-auto text-[11px] text-slate-300 font-mono">{ts || '--:--:--'}</span>
      </footer>
    </div>
  )
}
