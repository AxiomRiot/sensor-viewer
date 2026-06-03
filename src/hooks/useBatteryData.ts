import { useState, useEffect } from 'react'
import type { BatteryStatus, HealthState } from '../types/sensors'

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

export function useBatteryData(): BatteryStatus {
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
