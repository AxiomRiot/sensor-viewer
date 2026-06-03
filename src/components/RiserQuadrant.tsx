import type { Sensor, SensorValues, SensorHistory } from '../types/sensors'
import { P_SENSORS, T_SENSORS, V_SENSORS } from '../data/sensors'
import { Quadrant, GroupLabel, SensorGrid } from './QuadrantLayout'

interface RiserQuadrantProps {
  vals: SensorValues
  hist: SensorHistory
  ts: string
  onTrendClick: (s: Sensor) => void
}

const RISER_P_MOD1 = P_SENSORS.filter(s => s.mod === 1)
const RISER_P_MOD2 = P_SENSORS.filter(s => s.mod === 2)
const RISER_T      = T_SENSORS.filter(s => s.mod === 1)
const RISER_V      = V_SENSORS.filter(s => s.mod === 1)

const total = RISER_P_MOD1.length + RISER_P_MOD2.length + RISER_T.length + RISER_V.length

export function RiserQuadrant({ vals, onTrendClick }: RiserQuadrantProps) {
  return (
    <Quadrant title="Riser" count={`${total} channels`}>
      <GroupLabel label="Marx pressure" />
      <SensorGrid sensors={RISER_P_MOD1} vals={vals} onTrendClick={onTrendClick} />

      <GroupLabel label="Antenna pressure" />
      <SensorGrid sensors={RISER_P_MOD2} vals={vals} onTrendClick={onTrendClick} />

      <GroupLabel label="Temperature — HPM effector mod 1" />
      <SensorGrid sensors={RISER_T} vals={vals} onTrendClick={onTrendClick} />

      <GroupLabel label="Vacuum — ion gauge" />
      <SensorGrid sensors={RISER_V} vals={vals} onTrendClick={onTrendClick} />
    </Quadrant>
  )
}
