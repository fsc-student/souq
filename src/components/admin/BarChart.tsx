// A small SVG bar chart drawn on the server: no chart library needed for a few numbers.
export function BarChart({
  data,
  label,
  color = "#0e7490",
}: {
  data: { label: string; value: number }[];
  label: string;
  color?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const w = 560;
  const h = 180;
  const barW = w / data.length;
  return (
    <figure className="card p-4">
      <figcaption className="mb-2 text-sm font-medium text-slate-700">{label}</figcaption>
      <svg viewBox={`0 0 ${w} ${h + 40}`} className="w-full" role="img" aria-label={label} direction="ltr">
        <line x1="0" y1={h} x2={w} y2={h} stroke="#cbd5e1" />
        {data.map((d, i) => {
          const bh = (d.value / max) * (h - 20);
          return (
            <g key={d.label}>
              <rect
                x={i * barW + barW * 0.15}
                y={h - bh}
                width={barW * 0.7}
                height={bh}
                rx="4"
                fill={color}
              />
              <text x={i * barW + barW / 2} y={h - bh - 5} textAnchor="middle" fontSize="12" fill="#334155">
                {d.value}
              </text>
              <text x={i * barW + barW / 2} y={h + 16} textAnchor="middle" fontSize="11" fill="#64748b">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
