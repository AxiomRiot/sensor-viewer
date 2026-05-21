export type SensorType = 'pressure' | 'temperature' | 'vacuum'
export type HealthState = 'ok' | 'warn' | 'err'
export type HealthGroup = 'perception' | 'connectivity'

export interface Sensor {
  id: string
  name: string
  nom: number
  min: number
  max: number
  unit: string
  mod: 1 | 2
  type: SensorType
}

export interface HealthItem {
  id: string
  name: string
  detail: string
  state: HealthState
  group: HealthGroup
  icon: string
}

export type SensorValues = Record<string, number>
export type SensorHistory = Record<string, number[]>

export interface BatteryStatus {
  id: string
  name: string
  chargeState: 'charging' | 'discharging' | 'full' | 'fault'
  chargePct: number        // 0–100
  voltage: number          // V
  current: number          // A (positive = charging, negative = discharging)
  tempC: number            // °C
  health: HealthState
  cycleCount: number
  timeRemainingMin: number | null  // null when charging or unknown
}
