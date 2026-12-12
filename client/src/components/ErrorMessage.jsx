export default function ErrorMessage({
  message = "Something went wrong.",
  onRetry,
}) {
  return (
    <div className="state-card error-card" role="alert">
      <div className="error-card-body">
        <strong className="error-card-title">Unable to load data</strong>
        <p className="state-message">{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="btn-secondary" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}
