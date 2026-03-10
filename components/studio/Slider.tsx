'use client'

interface SliderProps {
  label: string
  value: number
  min?: number
  max?: number
  onChange: (v: number) => void
  unit?: string
}

export default function Slider({ label, value, min = 0, max = 100, onChange, unit = '' }: SliderProps) {
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ fontSize: '13px', color: '#2563eb', fontWeight: '600' }}>
          {value}{unit}
        </span>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{label}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%' }}
      />
    </div>
  )
}
