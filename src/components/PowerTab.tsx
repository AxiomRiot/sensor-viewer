import { useState, useEffect } from 'react'
import type { BatteryStatus, HealthState } from '../types/sensors'

// ─── Mock live battery data ────────────────────────────────────────────────────
// Replace this hook with your real data source (WebSocket / Modbus poll etc.)

function jitter(v: number, pct: number) {
  return v + v * pct * (Math.random() * 2 - 1)
}

const INITIAL: BatteryStatus = {
  id: 'BAT-01',
  name: 'Main Battery Pack',
  chargeState: 'discharging',
  chargePct: 74,
  voltage: 48.2,
  current: -6.4,
  tempC: 32.1,
  health: 'ok',
  cycleCount: 312,
  timeRemainingMin: 187,
}

function useBattery(): BatteryStatus {
  const [bat, setBat] = useState<BatteryStatus>(INITIAL)
  useEffect(() => {
    const id = setInterval(() => {
      setBat(prev => {
        const nextPct = Math.min(100, Math.max(0, prev.chargePct + (prev.chargeState === 'charging' ? 0.05 : -0.03)))
        const health: HealthState =
          prev.tempC > 55 || nextPct < 10 ? 'err'
          : prev.tempC > 45 || nextPct < 20 ? 'warn'
          : 'ok'
        return {
          ...prev,
          chargePct: nextPct,
          voltage: parseFloat(jitter(prev.voltage, 0.003).toFixed(2)),
          current: parseFloat(jitter(prev.current, 0.02).toFixed(2)),
          tempC: parseFloat(jitter(prev.tempC, 0.005).toFixed(1)),
          timeRemainingMin: prev.chargeState === 'discharging'
            ? Math.max(0, Math.round((nextPct / 100) * 252))
            : null,
          health,
        }
      })
    }, 1500)
    return () => clearInterval(id)
  }, [])
  return bat
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const chargeStateLabel: Record<BatteryStatus['chargeState'], string> = {
  charging:    'Charging',
  discharging: 'Discharging',
  full:        'Fully charged',
  fault:       'Fault',
}

const chargeStateColor: Record<BatteryStatus['chargeState'], string> = {
  charging:    'text-blue-600 bg-blue-50 border-blue-200',
  discharging: 'text-slate-600 bg-slate-100 border-slate-200',
  full:        'text-green-600 bg-green-50 border-green-200',
  fault:       'text-red-600 bg-red-50 border-red-200',
}

const healthColor: Record<HealthState, string> = {
  ok:   'text-green-600',
  warn: 'text-amber-600',
  err:  'text-red-600',
}

const healthBg: Record<HealthState, string> = {
  ok:   'bg-green-50 border-green-200 text-green-700',
  warn: 'bg-amber-50 border-amber-200 text-amber-700',
  err:  'bg-red-50 border-red-200 text-red-700',
}

const healthLabel: Record<HealthState, string> = {
  ok:   'Good',
  warn: 'Degraded',
  err:  'Fault',
}

function formatTime(mins: number | null): string {
  if (mins === null) return '—'
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

// ─── Battery gauge ────────────────────────────────────────────────────────────

function BatteryGauge({ pct, state }: { pct: number; state: HealthState }) {
  const fill =
    state === 'err'  ? 'bg-red-500' :
    state === 'warn' ? 'bg-amber-400' :
    pct > 50         ? 'bg-green-400' : 'bg-green-500'

  // 5 segments
  const segments = 5
  const filledFull = Math.floor((pct / 100) * segments)
  const partial = ((pct / 100) * segments) - filledFull

  return (
    <div className="flex items-center gap-1" aria-label={`Battery ${pct.toFixed(0)}% charged`}>
      <div className="flex gap-1">
        {Array.from({ length: segments }).map((_, i) => {
          const isFull = i < filledFull
          const isPartial = i === filledFull && partial > 0
          return (
            <div
              key={i}
              className="w-8 h-5 rounded border border-slate-200 bg-slate-100 overflow-hidden"
            >
              <div
                className={`h-full ${fill} transition-[width] duration-700`}
                style={{ width: isFull ? '100%' : isPartial ? `${partial * 100}%` : '0%' }}
              />
            </div>
          )
        })}
      </div>
      {/* Nub */}
      <div className="w-1 h-2.5 rounded-r bg-slate-300" />
    </div>
  )
}

// ─── Stat card ────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl px-4 py-3">
      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-[22px] font-semibold leading-none ${accent ?? 'text-slate-800'}`}>{value}</p>
      {sub && <p className="text-[11px] text-slate-400 mt-1">{sub}</p>}
    </div>
  )
}

// ─── Detail row ───────────────────────────────────────────────────────────────

function DetailRow({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-slate-100 last:border-0">
      <span className="text-[12px] text-slate-500">{label}</span>
      <span className={`text-[12px] font-medium ${valueClass ?? 'text-slate-800'}`}>{value}</span>
    </div>
  )
}

// ─── Main PowerTab ─────────────────────────────────────────────────────────────

export function PowerTab() {
  const bat = useBattery()

  return (
    <div className="p-4 pb-16 max-w-2xl">

      {/* Pack header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-4">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{bat.id}</p>
            <h2 className="text-[16px] font-semibold text-slate-900 mt-0.5">{bat.name}</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${chargeStateColor[bat.chargeState]}`}>
              {chargeStateLabel[bat.chargeState]}
            </span>
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${healthBg[bat.health]}`}>
              {healthLabel[bat.health]}
            </span>
          </div>
        </div>

        {/* Charge % + gauge */}
        <div className="flex items-center gap-4 mb-1">
          <span className={`text-[42px] font-bold leading-none ${healthColor[bat.health]}`}>
            {bat.chargePct.toFixed(0)}
            <span className="text-[20px] font-semibold text-slate-400 ml-1">%</span>
          </span>
          <div className="flex flex-col gap-1.5">
            <BatteryGauge pct={bat.chargePct} state={bat.health} />
            <p className="text-[11px] text-slate-400">
              {bat.chargeState === 'discharging'
                ? `Est. ${formatTime(bat.timeRemainingMin)} remaining`
                : bat.chargeState === 'charging'
                ? 'Charging…'
                : 'Fully charged'}
            </p>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        <StatCard
          label="Voltage"
          value={`${bat.voltage.toFixed(1)} V`}
          sub="Nominal 48 V"
        />
        <StatCard
          label="Current"
          value={`${Math.abs(bat.current).toFixed(1)} A`}
          sub={bat.current >= 0 ? 'In (charging)' : 'Out (load)'}
          accent={bat.current >= 0 ? 'text-blue-600' : 'text-slate-800'}
        />
        <StatCard
          label="Temperature"
          value={`${bat.tempC.toFixed(1)} °C`}
          sub={bat.tempC > 45 ? 'Above normal' : 'Normal range'}
          accent={bat.tempC > 55 ? 'text-red-600' : bat.tempC > 45 ? 'text-amber-600' : 'text-slate-800'}
        />
        <StatCard
          label="Power"
          value={`${Math.abs(bat.voltage * bat.current).toFixed(0)} W`}
          sub={bat.current >= 0 ? 'Input' : 'Output'}
        />
      </div>

      {/* Detail panel */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-1 mb-4">
        <DetailRow label="Pack ID" value={bat.id} />
        <DetailRow label="Cycle count" value={`${bat.cycleCount} cycles`} />
        <DetailRow label="State of health" value={healthLabel[bat.health]} valueClass={healthColor[bat.health]} />
        <DetailRow
          label="Cell voltage"
          value={`${(bat.voltage / 13).toFixed(3)} V / cell`}
          valueClass={bat.voltage / 13 < 3.2 ? 'text-amber-600' : 'text-slate-800'}
        />
        <DetailRow label="Charge rate" value={bat.chargeState === 'charging' ? `${bat.current.toFixed(1)} A` : '—'} />
        <DetailRow label="Time remaining" value={formatTime(bat.timeRemainingMin)} />
      </div>

    </div>
  )
}
