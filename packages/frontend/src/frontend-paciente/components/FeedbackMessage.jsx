function FeedbackMessage({ type = "info", children }) {
  if (!children) {
    return null;
  }

  return (
    <div
      className={`feedback feedback--${type}`}
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      aria-atomic="true"
    >
      {children}
    </div>
  );
}

export default FeedbackMessage;
