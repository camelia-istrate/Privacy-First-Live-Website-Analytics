type ErrorStateProps = {
  title?: string
  message: string
  onRetry?: () => void
}

export default function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="state-panel is-error" role="alert">
      <div className="state-panel-content">
        <span className="state-icon" aria-hidden="true">!</span>
        <h2>{title}</h2>
        <p>{message}</p>
        {onRetry ? (
          <button className="state-retry-button" type="button" onClick={onRetry}>
            Try again
          </button>
        ) : null}
      </div>
    </div>
  )
}
