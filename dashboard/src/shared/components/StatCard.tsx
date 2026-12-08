type StatCardProps = {
  label: string
  value: string
  note?: string
  icon?: string
}

export default function StatCard({ label, value, note, icon }: StatCardProps) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        {icon ? (
          <span className="stat-card-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </div>
      <p className="stat-card-value">{value}</p>
      {note ? <p className="stat-card-note">{note}</p> : null}
    </article>
  )
}
