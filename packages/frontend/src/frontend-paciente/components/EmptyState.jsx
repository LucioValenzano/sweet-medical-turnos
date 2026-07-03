function EmptyState({ title, description }) {
  return (
    <div className="empty-state" role="status" aria-live="polite" aria-atomic="true">
      <div className="empty-state__icon" aria-hidden="true">
        +
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export default EmptyState;
