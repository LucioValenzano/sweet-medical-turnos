import "../styles/components/motivoModal.css";

export default function MotivoModal({
    title,
    motivo,
    onMotivoChange,
    onConfirm,
    onCancel,
}) {
    return (
        <div className="motivo-modal-overlay">
        <div
            className="motivo-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="motivo-modal-title"
        >
            <h2 id="motivo-modal-title">{title}</h2>

            <label htmlFor="motivo-cancelacion">Motivo</label>

            <textarea
            id="motivo-cancelacion"
            value={motivo}
            onChange={(e) => onMotivoChange(e.target.value)}
            placeholder="Ingresá el motivo..."
            aria-label="Motivo de cancelación"
            />

            <div className="motivo-modal-actions">
            <button
                type="button"
                className="medico-secondary-action"
                onClick={onCancel}
                aria-label="Cancelar acción"
                title="Cancelar acción"
            >
                Cancelar
            </button>

            <button
                type="button"
                className="medico-action motivo-modal-confirm"
                onClick={onConfirm}
                aria-label="Confirmar acción"
                title="Confirmar acción"
            >
                Confirmar
            </button>
            </div>
        </div>
        </div>
    );
    }
