import "../styles/components/motivoModal.css";
import React from 'react';

export default function MotivoModal({
    title,
    motivo,
    onMotivoChange,
    onConfirm,
    onCancel,
}) {
    return (
        <div className="motivo-modal-overlay">
        <div className="motivo-modal">
            <h2>{title}</h2>

            <label>Motivo</label>

            <textarea
            value={motivo}
            onChange={(e) => onMotivoChange(e.target.value)}
            placeholder="Ingresá el motivo..."
            />

            <div className="motivo-modal-actions">
            <button
                type="button"
                className="medico-secondary-action"
                onClick={onCancel}
            >
                Cancelar
            </button>

            <button
                type="button"
                className="medico-action motivo-modal-confirm"
                onClick={onConfirm}
            >
                Confirmar
            </button>
            </div>
        </div>
        </div>
    );
    }