import React from "react";
import LoadingSpinner from "./loadingSpinner";
import "../styles/components/confirmActionModal.css";

export default function ConfirmActionModal({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "primary",
  turno,
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="confirm-action-overlay">
      <div
        className="confirm-action-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-action-title"
        aria-describedby="confirm-action-description"
      >
        <div className={`confirm-action-icon confirm-action-icon--${variant}`} aria-hidden="true">
          {variant === "success" ? "✓" : "!"}
        </div>

        <div className="confirm-action-content">
          <h2 id="confirm-action-title">{title}</h2>
          <p id="confirm-action-description">{message}</p>

          {turno ? (
            <dl className="confirm-action-summary">
              <div>
                <dt>Paciente</dt>
                <dd>{turno.paciente}</dd>
              </div>
              <div>
                <dt>Fecha y hora</dt>
                <dd>{turno.fecha} - {turno.hora}</dd>
              </div>
              <div>
                <dt>Servicio</dt>
                <dd>{turno.servicio}</dd>
              </div>
            </dl>
          ) : null}
        </div>

        <div className="confirm-action-actions">
          <button
            type="button"
            className="medico-secondary-action"
            onClick={onCancel}
            disabled={loading}
            aria-label={cancelLabel}
            title={cancelLabel}
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            className={`medico-action confirm-action-confirm confirm-action-confirm--${variant}`}
            onClick={onConfirm}
            disabled={loading}
            aria-label={confirmLabel}
            title={confirmLabel}
          >
            {loading ? <LoadingSpinner small /> : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
