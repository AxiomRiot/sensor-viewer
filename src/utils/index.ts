import type { Sensor, HealthState } from '../types/sensors'

export const jitter = (v: number, pct: number): number =>
  v + v * pct * (Math.random() * 2 - 1)

export const isVacuum = (sensor: Sensor): boolean => sensor.unit === 'Torr'

// For Torr sensors, higher pressure = worse (closer to max = bad)
// For kPa/°C sensors, standard min→max range
export const getPct = (sensor: Sensor, val: number): number => {
  if (isVacuum(sensor)) {
    // Use log scale: map log(min)→log(max) to 0→1
    const logMin = Math.log10(sensor.min)
    const logMax = Math.log10(sensor.max)
    const logVal = Math.log10(Math.max(sensor.min, Math.abs(val)))
    return Math.min(1, Math.max(0, (logVal - logMin) / (logMax - logMin)))
  }
  return Math.min(1, Math.max(0, (val - sensor.min) / (sensor.max - sensor.min)))
}

export const stateOf = (pct: number): HealthState =>
  pct > 0.85 ? 'err' : pct > 0.65 ? 'warn' : 'ok'

// Format value for display — Torr uses scientific notation
export const formatVal = (sensor: Sensor, val: number): string => {
  if (isVacuum(sensor)) return val.toExponential(2)
  if (sensor.unit === '°C') return val.toFixed(1)
  return val.toFixed(0)
}

// Tailwind-compatible color maps
export const fillColor: Record<HealthState, string> = {
  ok:   'bg-green-400',
  warn: 'bg-amber-400',
  err:  'bg-red-500',
}

export const dotColor: Record<HealthState, string> = {
  ok:   'bg-green-400',
  warn: 'bg-amber-400',
  err:  'bg-red-500',
}

export const borderAlert: Record<HealthState, string> = {
  ok:   'border-slate-200',
  warn: 'border-amber-200',
  err:  'border-red-200',
}

export const iconStyle: Record<HealthState, string> = {
  ok:   'bg-green-50 text-green-700',
  warn: 'bg-amber-50 text-amber-700',
  err:  'bg-red-50 text-red-600',
}

export const badgeStyle: Record<HealthState, string> = {
  ok:   'bg-green-50 text-green-700',
  warn: 'bg-amber-50 text-amber-700',
  err:  'bg-red-50 text-red-600',
}

export const statColor: Record<HealthState, string> = {
  ok:   'text-green-600',
  warn: 'text-amber-600',
  err:  'text-red-600',
}
