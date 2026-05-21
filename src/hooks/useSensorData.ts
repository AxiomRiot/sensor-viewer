import { useState, useEffect } from 'react'
import type { SensorValues, SensorHistory } from '../types/sensors'
import { ALL_SENSORS } from '../data/sensors'
import { jitter } from '../utils'

interface SensorDataState {
  vals: SensorValues
  hist: SensorHistory
  ts: string
}

function initState(): SensorDataState {
  const vals: SensorValues = {}
  const hist: SensorHistory = {}
  ALL_SENSORS.forEach(s => {
    vals[s.id] = jitter(s.nom, 0.04)
    hist[s.id] = Array.from({ length: 120 }, () => jitter(s.nom, 0.06))
  })
  return { vals, hist, ts: '' }
}

export function useSensorData(intervalMs = 1500): SensorDataState {
  const [state, setState] = useState<SensorDataState>(initState)

  useEffect(() => {
    const id = setInterval(() => {
      setState(prev => {
        const nextVals: SensorValues = { ...prev.vals }
        const nextHist: SensorHistory = { ...prev.hist }
        ALL_SENSORS.forEach(s => {
          nextVals[s.id] = jitter(prev.vals[s.id] ?? s.nom, 0.007)
          nextHist[s.id] = [
            ...(prev.hist[s.id] ?? []).slice(-119),
            nextVals[s.id],
          ]
        })
        return {
          vals: nextVals,
          hist: nextHist,
          ts: new Date().toLocaleTimeString('en-US', { hour12: false }),
        }
      })
    }, intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])

  return state
}
