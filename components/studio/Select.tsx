'use client'
import { ChevronDown } from 'lucide-react'

interface SelectProps {
  label?: string
  value: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
}

export default function Select({ label, value, options, onChange }: SelectProps) {
  const selected = options.find(o => o.value === value)

  return (
    <div style={{ marginBottom: '10px' }}>
      {label && (
        <p style={{ textAlign: 'right', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>
          {label}
        </p>
      )}
      <div style={{ position: 'relative' }}>
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{
            width: '100%',
            padding: '12px 40px 12px 14px',
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            color: 'var(--text)',
            fontFamily: 'inherit',
            fontSize: '14px',
            direction: 'rtl',
            appearance: 'none',
            cursor: 'pointer',
          }}
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value} style={{ color: '#000' }}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown
          size={16}
          style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280', pointerEvents: 'none' }}
        />
      </div>
    </div>
  )
}
