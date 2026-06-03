import { useState, useEffect } from 'react'
import type { HealthState } from '../types/sensors'
import { HEALTH_ITEMS } from '../data/sensors'
import { Quadrant, GroupLabel } from './QuadrantLayout'
import { iconStyle, badgeStyle } from '../utils'

// ─── CPU stats hook (simulated — replace with real API) ───────────────────────

interface CpuStats {
  cpu: number
  memory: number
  disk: number
}

function useCpuStats(): CpuStats {
  const [stats, setStats] = useState<CpuStats>({ cpu: 34, memory: 61, disk: 12 })
  useEffect(() => {
    const id = setInterval(() => {
      setStats(prev => ({
        cpu:    Math.min(100, Math.max(5,  prev.cpu    + (Math.random() - 0.5) * 6)),
        memory: Math.min(100, Math.max(20, prev.memory + (Math.random() - 0.5) * 3)),
        disk:   Math.min(100, Math.max(1,  prev.disk   + (Math.random() - 0.5) * 4)),
      }))
    }, 2000)
    return () => clearInterval(id)
  }, [])
  return stats
}

// ─── Health item row ──────────────────────────────────────────────────────────

const stateLabel: Record<HealthState, string> = { ok: 'OK', warn: 'Degraded', err: 'Fault' }

function HealthRow({ item }: { item: typeof HEALTH_ITEMS[number] }) {
  return (
    <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg mb-1.5">
      <div className="flex items-center gap-2">
        <div className={`w-6 h-6 rounded text-[9px] font-semibold flex items-center justify-center shrink-0 ${iconStyle[item.state]}`}>
          {item.icon}
        </div>
        <div>
          <p className="text-[11px] font-medium text-slate-700">{item.name}</p>
          <p className="text-[9px] text-slate-400 font-mono">{item.detail}</p>
        </div>
      </div>
      <span className={`text-[9px] font-semibold px-2 py-0.5 rounded ${badgeStyle[item.state]}`}>
        {stateLabel[item.state]}
      </span>
    </div>
  )
}

// ─── CPU bar row ──────────────────────────────────────────────────────────────

function CpuRow({ label, value }: { label: string; value: number }) {
  const barColor =
    value > 85 ? 'bg-red-500' :
    value > 65 ? 'bg-amber-400' :
    'bg-green-400'
  const textColor =
    value > 85 ? 'text-red-600' :
    value > 65 ? 'text-amber-600' :
    'text-slate-800'

  return (
    <div className="mb-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] text-slate-500">{label}</span>
        <span className={`text-[10px] font-semibold ${textColor}`}>{value.toFixed(0)}%</span>
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ${barColor}`}
          style={{ width: `${value.toFixed(0)}%` }}
        />
      </div>
    </div>
  )
}

// ─── SystemQuadrant ───────────────────────────────────────────────────────────

export function SystemQuadrant() {
  const stats = useCpuStats()

  return (
    <Quadrant title="System">
      <GroupLabel label="Perception" />
      {HEALTH_ITEMS.map(item => <HealthRow key={item.id} item={item} />)}

      <GroupLabel label="Host machine" />
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
        <CpuRow label="CPU usage"  value={stats.cpu} />
        <CpuRow label="Memory"     value={stats.memory} />
        <CpuRow label="Disk I/O"   value={stats.disk} />
      </div>
    </Quadrant>
  )
}
