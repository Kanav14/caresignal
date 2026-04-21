import {
    LineChart, Line, XAxis, YAxis,
    CartesianGrid, Tooltip, ResponsiveContainer,
    ReferenceLine
  } from 'recharts'
  
  export default function TrendChart({ data }) {
    const chartData = data.map(d => ({
      date: d.date.slice(5),
      score: d.score,
      level: d.level,
    }))
  
    const dotColor = (score) => {
      if (score >= 70) return '#E24B4A'
      if (score >= 30) return '#BA7517'
      return '#1D9E75'
    }
  
    const CustomDot = (props) => {
      const { cx, cy, payload } = props
      return (
        <circle
          cx={cx} cy={cy} r={5}
          fill={dotColor(payload.score)}
          stroke="#0f1117"
          strokeWidth={2}
        />
      )
    }
  
    return (
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="date" stroke="#555" tick={{ fontSize: 11 }} />
          <YAxis domain={[0, 100]} stroke="#555" tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: '#1a1d27',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          />
          <ReferenceLine y={70} stroke="#E24B4A" strokeDasharray="4 4" opacity={0.4} />
          <ReferenceLine y={30} stroke="#BA7517" strokeDasharray="4 4" opacity={0.4} />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#1D9E75"
            strokeWidth={2}
            dot={<CustomDot />}
          />
        </LineChart>
      </ResponsiveContainer>
    )
  }