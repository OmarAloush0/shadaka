'use client'

interface ToggleProps {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  pro?: boolean
}

export default function Toggle({ checked, onChange, label, pro }: ToggleProps) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px 14px',
      background: 'var(--card)',
      borderRadius: '12px',
      border: '1px solid var(--border)',
      marginBottom: '10px'
    }}>
      <label className="toggle">
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
        <span className="toggle-slider" />
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {pro && (
          <span style={{
            background: 'linear-gradient(135deg, #f97316, #ef4444)',
            color: 'white',
            fontSize: '10px',
            fontWeight: '700',
            padding: '2px 8px',
            borderRadius: '6px'
          }}>PRO</span>
        )}
        <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text)' }}>{label}</span>
      </div>
    </div>
  )
}
