import { useState, useEffect } from 'react'
import { getRisk, getSummary, ingestLog, seedData } from './api'
import RiskBadge from './components/RiskBadge'
import TrendChart from './components/TrendChart'

const PATIENTS = ['harold', 'margaret']

export default function App() {
  const [patient, setPatient]     = useState('harold')
  const [summary, setSummary]     = useState(null)
  const [risk, setRisk]           = useState(null)
  const [loading, setLoading]     = useState(false)
  const [seeded, setSeeded]       = useState(false)

  const [form, setForm] = useState({
    steps: '',
    sleep_hours: '',
    med_taken: false,
  })

  const load = async (userId) => {
    setLoading(true)
    try {
      const [r, s] = await Promise.all([
        getRisk(userId),
        getSummary(userId)
      ])
      setRisk(r.data)
      setSummary(s.data)
    } catch (e) {
      setSummary(null)
      setRisk(null)
    }
    setLoading(false)
  }

  const handleSeed = async () => {
    await seedData()
    setSeeded(true)
    load(patient)
  }

  const handleSubmit = async () => {
    if (!form.steps || !form.sleep_hours) return
    const today = new Date().toISOString().split('T')[0]
    await ingestLog({
      user_id: patient,
      date: today,
      steps: parseInt(form.steps),
      sleep_hours: parseFloat(form.sleep_hours),
      med_taken: form.med_taken,
      activity_note: ''
    })
    load(patient)
  }

  useEffect(() => { load(patient) }, [patient])

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: '2rem 1rem' }}>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 600, letterSpacing: '-0.03em' }}>
          Care<span style={{ color: '#1D9E75' }}>Signal</span> AI
        </h1>
        <p style={{ color: '#888', fontSize: '13px', marginTop: '4px' }}>
          Behavioral anomaly detection — elderly care
        </p>
      </div>

      {/* Seed Button */}
      {!seeded && (
        <button onClick={handleSeed} style={{
          marginBottom: '1.5rem',
          padding: '8px 18px',
          background: '#1D9E75',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '13px'
        }}>
          Load demo patients
        </button>
      )}

      {/* Patient Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem' }}>
        {PATIENTS.map(p => (
          <button key={p} onClick={() => setPatient(p)} style={{
            padding: '6px 18px',
            borderRadius: '8px',
            border: `1px solid ${patient === p ? '#1D9E75' : 'rgba(255,255,255,0.1)'}`,
            background: patient === p ? 'rgba(29,158,117,0.1)' : 'transparent',
            color: patient === p ? '#1D9E75' : '#888',
            cursor: 'pointer',
            fontSize: '13px',
            textTransform: 'capitalize'
          }}>
            {p}
          </button>
        ))}
      </div>

      {loading && <p style={{ color: '#888', fontSize: '13px' }}>Loading...</p>}

      {risk && summary && (
        <>
          {/* Alert Banner */}
          {risk.level === 'HIGH' && (
            <div style={{
              background: '#2e0a0a',
              border: '1px solid #5c1a1a',
              borderRadius: '10px',
              padding: '12px 16px',
              marginBottom: '1.5rem',
              fontSize: '13px',
              color: '#e24b4a'
            }}>
              ⚠ Alert — {risk.explanation}
            </div>
          )}

          {/* Risk Card */}
          <div style={{
            background: '#1a1d27',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            padding: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>Current risk score</p>
                <div style={{ fontSize: '52px', fontWeight: 600, lineHeight: 1, marginBottom: '12px',
                  color: risk.level === 'HIGH' ? '#E24B4A' : risk.level === 'MEDIUM' ? '#BA7517' : '#1D9E75'
                }}>
                  {risk.score}
                </div>
                <RiskBadge level={risk.level} score={risk.score} />
              </div>
              <div style={{ textAlign: 'right', fontSize: '12px', color: '#888' }}>
                <div>Baseline steps: {Math.round(summary.baseline.avg_steps).toLocaleString()}</div>
                <div>Baseline sleep: {summary.baseline.avg_sleep.toFixed(1)}h</div>
                <div>Med adherence: {Math.round(summary.baseline.med_adherence * 100)}%</div>
              </div>
            </div>

            <div style={{
              marginTop: '1rem',
              padding: '10px 14px',
              background: 'rgba(255,255,255,0.04)',
              borderRadius: '8px',
              borderLeft: '2px solid rgba(255,255,255,0.15)',
              fontSize: '13px',
              color: '#aaa',
              lineHeight: 1.6
            }}>
              {risk.explanation}
            </div>
          </div>

          {/* Trend Chart */}
          <div style={{
            background: '#1a1d27',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            padding: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <p style={{ fontSize: '12px', color: '#888', marginBottom: '1rem' }}>7-day risk trend</p>
            <TrendChart data={summary.trend} />
          </div>

          {/* Metrics Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px',
            marginBottom: '1.5rem'
          }}>
            {[
              { label: 'Steps today', value: risk.steps?.toLocaleString() ?? '—' },
              { label: 'Sleep', value: (risk.sleep_hours ?? '—') + 'h' },
              { label: 'Medication', value: risk.med_taken ? 'Taken' : 'Missed' },
            ].map(m => (
              <div key={m.label} style={{
                background: '#1a1d27',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px',
                padding: '1rem'
              }}>
                <div style={{ fontSize: '11px', color: '#888', marginBottom: '6px' }}>{m.label}</div>
                <div style={{ fontSize: '20px', fontWeight: 500 }}>{m.value}</div>
              </div>
            ))}
          </div>

          {/* Input Form */}
          <div style={{
            background: '#1a1d27',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            padding: '1.5rem'
          }}>
            <p style={{ fontSize: '12px', color: '#888', marginBottom: '1rem' }}>Log today's data</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#888', display: 'block', marginBottom: '6px' }}>
                  Steps (estimated)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 3500"
                  value={form.steps}
                  onChange={e => setForm({ ...form, steps: e.target.value })}
                  style={{
                    width: '100%', padding: '8px 12px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px', color: '#e8e8e8', fontSize: '13px'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#888', display: 'block', marginBottom: '6px' }}>
                  Sleep hours
                </label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="e.g. 6.5"
                  value={form.sleep_hours}
                  onChange={e => setForm({ ...form, sleep_hours: e.target.value })}
                  style={{
                    width: '100%', padding: '8px 12px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px', color: '#e8e8e8', fontSize: '13px'
                  }}
                />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.med_taken}
                onChange={e => setForm({ ...form, med_taken: e.target.checked })}
              />
              <span style={{ fontSize: '13px', color: '#aaa' }}>Medication taken today</span>
            </label>
            <button onClick={handleSubmit} style={{
              width: '100%', padding: '10px',
              background: '#1D9E75', color: 'white',
              border: 'none', borderRadius: '8px',
              cursor: 'pointer', fontSize: '13px', fontWeight: 500
            }}>
              Calculate risk
            </button>
          </div>
        </>
      )}
    </div>
  )
}