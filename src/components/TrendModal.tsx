import { useState, useEffect, useRef } from 'react'
import type { Sensor, SensorValues, SensorHistory } from '../types/sensors'
import { formatVal, stateOf, getPct, statColor } from '../utils'

declare const Chart: any

interface TrendModalProps {
  sensor: Sensor
  vals: SensorValues
  hist: SensorHistory
  onClose: () => void
}

export function TrendModal({ sensor, vals, hist, onClose }: TrendModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chartRef = useRef<any>(null)
  const [range, setRange] = useState<60 | 120>(60)

  const val = vals[sensor.id] ?? sensor.nom
  const sliced = hist[sensor.id] ?? []
  const mn = sliced.length ? Math.min(...sliced).toFixed(1) : '—'
  const mx = sliced.length ? Math.max(...sliced).toFixed(1) : '—'
  const avg = sliced.length ? (sliced.reduce((a, b) => a + b, 0) / sliced.length).toFixed(1) : '—'
  const state = stateOf(getPct(sensor, val))
  const accentColor = state === 'err' ? '#ef4444' : state === 'warn' ? '#f59e0b' : '#3b82f6'
  const accentBg = state === 'err' ? 'rgba(239,68,68,0.05)' : state === 'warn' ? 'rgba(245,158,11,0.05)' : 'rgba(59,130,246,0.05)'

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Build / rebuild chart when range or sensor changes
  useEffect(() => {
    if (!canvasRef.current || typeof Chart === 'undefined') return
    if (chartRef.current) chartRef.current.destroy()

    const data = (hist[sensor.id] ?? []).slice(-range)
    const labels = data.map((_, i) => {
      const sec = range - 1 - i
      return sec % 10 === 0 ? `-${sec}s` : ''
    })

    const yUnit = sensor.unit
    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          data,
          borderColor: accentColor,
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.3,
          fill: true,
          backgroundColor: accentBg,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: {
          callbacks: { label: (ctx: any) => ` ${ctx.parsed.y.toFixed(1)} ${yUnit}` }
        }},
        type: sensor.unit === 'Torr' ? 'logarithmic' : 'linear',
            scales: {
          x: {
            grid: { color: '#f1f5f9' },
            ticks: { color: '#94a3b8', font: { size: 9 }, maxRotation: 0 },
          },
          y: {
            grid: { color: '#f1f5f9' },
            ticks: {
              color: '#94a3b8',
              font: { size: 9 },
              callback: (v: number) => sensor.unit === 'Torr' ? v.toExponential(1) : `${v.toFixed(0)} ${sensor.unit}`,
            },
            min: sensor.unit === 'Torr' ? sensor.min * 0.5 : sensor.min * 0.95,
            max: sensor.unit === 'Torr' ? sensor.max * 1.5 : sensor.max * 1.05,
          },
        },
        animation: { duration: 0 },
      },
    })

    return () => {
      if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null }
    }
  }, [range, sensor.id])

  // Live-update chart data
  useEffect(() => {
    if (!chartRef.current) return
    chartRef.current.data.datasets[0].data = (hist[sensor.id] ?? []).slice(-range)
    chartRef.current.update('none')
  }, [vals, hist, sensor.id, range])

  const typeLabel = sensor.type.charAt(0).toUpperCase() + sensor.type.slice(1)
  const moduleLabel = `Module ${sensor.mod} · ADAM-${sensor.type === 'temperature' ? '6018' : '6017'}`

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label={`Trend chart for ${sensor.name}`}
    >
      {/* Dialog panel */}
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl">

        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-5 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded font-mono">{sensor.id}</span>
              <span className="text-[10px] text-slate-400">{typeLabel} · {moduleLabel}</span>
            </div>
            <h2 className="text-base font-semibold text-slate-900 mt-1">{sensor.name}</h2>
          </div>
          <button
            className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg p-1.5 transition-colors"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 px-5 py-4">
          {([
            ['Current',   `${formatVal(sensor, val)} ${sensor.unit}`, statColor[state]],
            ['Min',       `${mn} ${sensor.unit}`,                     'text-slate-800'],
            ['Max',       `${mx} ${sensor.unit}`,                     'text-slate-800'],
            ['Avg',       `${avg} ${sensor.unit}`,                    'text-slate-800'],
          ] as [string, string, string][]).map(([label, value, color]) => (
            <div key={label} className="bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5">
              <p className={`text-[15px] font-semibold leading-none ${color}`}>{value}</p>
              <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-medium">{label}</p>
            </div>
          ))}
        </div>

        {/* Range toggle */}
        <div className="flex items-center gap-2 px-5 pb-3">
          <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mr-1">Range</span>
          {([60, 120] as (60 | 120)[]).map(r => (
            <button
              key={r}
              className={[
                'text-[11px] font-semibold px-3 py-1 rounded-lg border transition-colors',
                range === r
                  ? 'bg-blue-500 border-blue-500 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50',
              ].join(' ')}
              onClick={() => setRange(r)}
            >
              {r === 60 ? '1 min' : '2 min'}
            </button>
          ))}
        </div>

        {/* Chart */}
        <div className="px-5 pb-5">
          <div className="relative w-full h-48 bg-slate-50 rounded-xl border border-slate-100 p-3">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Trend chart for ${sensor.name}`}
            />
          </div>
        </div>

      </div>
    </div>
  )
}
