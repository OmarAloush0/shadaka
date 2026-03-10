'use client'
import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface AccordionProps {
  title: string
  number: number
  children: React.ReactNode
  defaultOpen?: boolean
}

export default function Accordion({ title, number, children, defaultOpen = false }: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div style={{ borderBottom: '1px solid var(--border)' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 0',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--text)',
          fontFamily: 'inherit',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {open
            ? <ChevronUp size={18} color="#6b7280" />
            : <ChevronDown size={18} color="#6b7280" />
          }
        </div>
        <span style={{ fontWeight: '600', fontSize: '15px' }}>
          {number}. {title}
        </span>
      </button>
      
      {open && (
        <div style={{ paddingBottom: '16px' }}>
          {children}
        </div>
      )}
    </div>
  )
}
