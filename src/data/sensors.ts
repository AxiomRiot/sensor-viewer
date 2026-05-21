import type { Sensor, HealthItem } from '../types/sensors'

export const P_SENSORS: Sensor[] = [
  { id: 'P-01', name: 'Inlet A',      nom: 620, min: 400, max: 900, unit: 'kPa', mod: 1, type: 'pressure' },
  { id: 'P-02', name: 'Inlet B',      nom: 620, min: 400, max: 900, unit: 'kPa', mod: 1, type: 'pressure' },
  { id: 'P-03', name: 'Manifold',     nom: 340, min: 200, max: 600, unit: 'kPa', mod: 1, type: 'pressure' },
  { id: 'P-04', name: 'Exhaust',      nom: 105, min:  90, max: 200, unit: 'kPa', mod: 1, type: 'pressure' },
  { id: 'P-05', name: 'Bypass',       nom: 210, min: 100, max: 400, unit: 'kPa', mod: 1, type: 'pressure' },
  { id: 'P-06', name: 'Coolant in',   nom: 280, min: 150, max: 500, unit: 'kPa', mod: 1, type: 'pressure' },
  { id: 'P-07', name: 'Coolant out',  nom: 260, min: 150, max: 500, unit: 'kPa', mod: 1, type: 'pressure' },
  { id: 'P-08', name: 'Return line',  nom: 180, min:  80, max: 350, unit: 'kPa', mod: 1, type: 'pressure' },
  { id: 'P-09', name: 'Tank A',       nom: 450, min: 200, max: 800, unit: 'kPa', mod: 2, type: 'pressure' },
  { id: 'P-10', name: 'Tank B',       nom: 450, min: 200, max: 800, unit: 'kPa', mod: 2, type: 'pressure' },
  { id: 'P-11', name: 'Pump outlet',  nom: 520, min: 300, max: 800, unit: 'kPa', mod: 2, type: 'pressure' },
  { id: 'P-12', name: 'Filter in',    nom: 510, min: 300, max: 800, unit: 'kPa', mod: 2, type: 'pressure' },
  { id: 'P-13', name: 'Filter out',   nom: 490, min: 300, max: 780, unit: 'kPa', mod: 2, type: 'pressure' },
  { id: 'P-14', name: 'Actuator 1',   nom: 300, min: 100, max: 600, unit: 'kPa', mod: 2, type: 'pressure' },
  { id: 'P-15', name: 'Actuator 2',   nom: 300, min: 100, max: 600, unit: 'kPa', mod: 2, type: 'pressure' },
  { id: 'P-16', name: 'Pilot line',   nom: 150, min:  50, max: 300, unit: 'kPa', mod: 2, type: 'pressure' },
]

export const T_SENSORS: Sensor[] = [
  { id: 'T-01', name: 'Engine core',     nom:  82, min: -10, max: 120, unit: '°C', mod: 1, type: 'temperature' },
  { id: 'T-02', name: 'Coolant out',     nom:  68, min: -10, max: 110, unit: '°C', mod: 1, type: 'temperature' },
  { id: 'T-03', name: 'Ambient',         nom:  24, min: -10, max:  60, unit: '°C', mod: 1, type: 'temperature' },
  { id: 'T-04', name: 'Control unit',    nom:  45, min: -10, max:  80, unit: '°C', mod: 1, type: 'temperature' },
  { id: 'T-05', name: 'Exhaust in',      nom: 310, min:  50, max: 500, unit: '°C', mod: 1, type: 'temperature' },
  { id: 'T-06', name: 'Exhaust out',     nom: 240, min:  50, max: 450, unit: '°C', mod: 1, type: 'temperature' },
  { id: 'T-07', name: 'Oil sump',        nom:  75, min:   0, max: 120, unit: '°C', mod: 1, type: 'temperature' },
  { id: 'T-08', name: 'Gearbox',         nom:  55, min:   0, max: 100, unit: '°C', mod: 1, type: 'temperature' },
  { id: 'T-09', name: 'Intercooler in',  nom:  95, min:  20, max: 150, unit: '°C', mod: 2, type: 'temperature' },
  { id: 'T-10', name: 'Intercooler out', nom:  42, min:  10, max:  80, unit: '°C', mod: 2, type: 'temperature' },
  { id: 'T-11', name: 'Hydraulic fluid', nom:  58, min:   0, max: 100, unit: '°C', mod: 2, type: 'temperature' },
  { id: 'T-12', name: 'Bearing front',   nom:  48, min:   0, max:  90, unit: '°C', mod: 2, type: 'temperature' },
  { id: 'T-13', name: 'Bearing rear',    nom:  51, min:   0, max:  90, unit: '°C', mod: 2, type: 'temperature' },
  { id: 'T-14', name: 'Fuel in',         nom:  22, min: -20, max:  60, unit: '°C', mod: 2, type: 'temperature' },
  { id: 'T-15', name: 'Radiator in',     nom:  88, min:   0, max: 130, unit: '°C', mod: 2, type: 'temperature' },
  { id: 'T-16', name: 'Radiator out',    nom:  70, min:   0, max: 120, unit: '°C', mod: 2, type: 'temperature' },
]

// Vacuum sensors — units in Torr
// Ion gauge (mod 1): high-vacuum range ~1e-6 to 1e-3 Torr
// Convection gauge (mod 2): rough-vacuum range ~1e-3 to 760 Torr
export const V_SENSORS: Sensor[] = [
  { id: 'V-01', name: 'Chamber A',      nom: 2e-5, min: 1e-7, max: 1e-3, unit: 'Torr', mod: 1, type: 'vacuum' },
  { id: 'V-02', name: 'Chamber B',      nom: 3e-5, min: 1e-7, max: 1e-3, unit: 'Torr', mod: 1, type: 'vacuum' },
  { id: 'V-03', name: 'Inlet manifold', nom: 5e-5, min: 1e-7, max: 1e-3, unit: 'Torr', mod: 1, type: 'vacuum' },
  { id: 'V-04', name: 'Beam line',      nom: 1e-5, min: 1e-7, max: 1e-3, unit: 'Torr', mod: 1, type: 'vacuum' },
  { id: 'V-05', name: 'Roughing line',  nom: 0.8,  min: 1e-3, max: 10,   unit: 'Torr', mod: 2, type: 'vacuum' },
  { id: 'V-06', name: 'Foreline',       nom: 0.5,  min: 1e-3, max: 10,   unit: 'Torr', mod: 2, type: 'vacuum' },
  { id: 'V-07', name: 'Backing pump',   nom: 1.2,  min: 1e-3, max: 10,   unit: 'Torr', mod: 2, type: 'vacuum' },
  { id: 'V-08', name: 'Vent line',      nom: 2.4,  min: 1e-3, max: 10,   unit: 'Torr', mod: 2, type: 'vacuum' },
]

export const HEALTH_ITEMS: HealthItem[] = [
  { id: 'radar',  name: 'Radar array',   detail: '24 GHz · 240 m range',               state: 'ok',   group: 'perception', icon: 'R' },
  { id: 'cam_f',  name: 'Camera front',  detail: '4K · 120 fps',                        state: 'ok',   group: 'perception', icon: 'C' },
  { id: 'cam_r',  name: 'Camera rear',   detail: '4K · 60 fps · frame drops detected',  state: 'warn', group: 'perception', icon: 'C' },
]

export const ALL_SENSORS: Sensor[] = [...P_SENSORS, ...T_SENSORS, ...V_SENSORS]
