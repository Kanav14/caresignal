export default function RiskBadge({ level, score }) {
    const colors = {
      LOW:    { bg: '#0a2e1a', text: '#4caf7d', border: '#1a5c36' },
      MEDIUM: { bg: '#2e1f00', text: '#e09c2f', border: '#5c3d00' },
      HIGH:   { bg: '#2e0a0a', text: '#e24b4a', border: '#5c1a1a' },
    }
  
    const c = colors[level] || colors.LOW
  
    return (
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: '8px',
        padding: '6px 14px',
      }}>
        <span style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: c.text,
          boxShadow: `0 0 6px ${c.text}`,
        }} />
        <span style={{ color: c.text, fontWeight: 600, fontSize: '13px' }}>
          {level} RISK
        </span>
        <span style={{ color: c.text, fontSize: '13px', opacity: 0.7 }}>
          {score}/100
        </span>
      </div>
    )
  }