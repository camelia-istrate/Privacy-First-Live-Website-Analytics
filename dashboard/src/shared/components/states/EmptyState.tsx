type EmptyStateProps = {
  title: string
  description: string
  icon?: string
  compact?: boolean
}

export default function EmptyState({
  title,
  description,
  icon = '—',
  compact = false,
}: EmptyStateProps) {
  return (
    <div className={`state-panel${compact ? ' state-panel-compact' : ''}`}>
      <div className="state-panel-content">
        <span className="state-icon" aria-hidden="true">
          {icon}
        </span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  )
}
