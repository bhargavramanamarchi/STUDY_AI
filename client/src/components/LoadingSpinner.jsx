export default function LoadingSpinner({ message = "Loading tasks..." }) {
  return (
    <div className="state-card loading-card" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p className="state-message">{message}</p>
    </div>
  );
}
