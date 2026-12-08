type LoadingStateProps = {
  label?: string
}

export default function LoadingState({ label = 'Loading analytics' }: LoadingStateProps) {
  return (
    <div className="state-panel" role="status" aria-live="polite">
      <div className="state-panel-content">
        <span className="loading-indicator" aria-hidden="true" />
        <p>{label}</p>
      </div>
    </div>
  )
}
