type Point = { date: string; value: number }

type Props = {
  title: string
  points: Point[]
  unit: string
  goal?: number
  goalLabel?: string
}

export function LineChart({ title, points, unit, goal, goalLabel }: Props) {
  const width = 320
  const height = 160
  const pad = 28
  const values = points.map((point) => point.value)
  if (goal != null) values.push(goal)
  const min = Math.min(...values, 0)
  const max = Math.max(...values, 1)
  const span = Math.max(max - min, 1)

  function x(index: number): number {
    if (points.length <= 1) return width / 2
    return pad + (index * (width - pad * 2)) / (points.length - 1)
  }

  function y(value: number): number {
    return height - pad - ((value - min) / span) * (height - pad * 2)
  }

  const path = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${x(index).toFixed(1)} ${y(point.value).toFixed(1)}`)
    .join(' ')

  return (
    <figure className="chart">
      <figcaption>
        {title}
        {points.length > 0 ? ` · latest ${points[points.length - 1]?.value} ${unit}` : ''}
      </figcaption>
      {points.length === 0 ? (
        <p className="muted">No points yet.</p>
      ) : (
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
          {goal != null ? (
            <line
              x1={pad}
              x2={width - pad}
              y1={y(goal)}
              y2={y(goal)}
              className="chart-goal"
            />
          ) : null}
          <path d={path} className="chart-line" />
          {points.map((point, index) => (
            <circle key={`${point.date}-${index}`} cx={x(index)} cy={y(point.value)} r="3.5" className="chart-dot" />
          ))}
          <text x={pad} y={height - 8} className="chart-label">
            {points[0]?.date}
          </text>
          <text x={width - pad} y={height - 8} textAnchor="end" className="chart-label">
            {points[points.length - 1]?.date}
          </text>
        </svg>
      )}
      {goal != null ? (
        <p className="muted">
          Goal line: {goal} {unit}
          {goalLabel ? ` · ${goalLabel}` : ''}
        </p>
      ) : null}
    </figure>
  )
}
