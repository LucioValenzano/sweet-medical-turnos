import "../styles/components/loadingSpinner.css";

export default function LoadingSpinner({ small = false }) {
  return (
    <div
      className={`loading-spinner ${
        small ? "loading-spinner-small" : ""
      }`}
      role="status"
      aria-live="polite"
      aria-label={small ? "Procesando" : "Cargando"}
    />
  );
}
