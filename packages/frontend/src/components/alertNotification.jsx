import "../styles/components/alertNotification.css";

export default function AlertNotification({ type = "success", message }) {
  if (!message) return null;

  return (
    <div
      className={`alert-notification ${type}`}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <p>{message}</p>
    </div>
  );
}
