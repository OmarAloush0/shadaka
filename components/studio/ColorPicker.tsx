'use client'

interface ColorPickerProps {
  label: string
  value: string
  onChange: (v: string) => void
}

export default function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  return (
    <div>
      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', textAlign: 'right' }}>
        {label}
      </p>
      <label style={{ cursor: 'pointer', display: 'block' }}>
        <div style={{
          width: '100%',
          height: '44px',
          borderRadius: '10px',
          background: value,
          border: '2px solid var(--border)',
          cursor: 'pointer'
        }} />
        <input
          type="color"
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{ opacity: 0, width: 0, height: 0, position: 'absolute' }}
        />
      </label>
    </div>
  )
}
