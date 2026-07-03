import { formatearFechaTurno } from "../utils/turnosFormatters";

function ConfirmacionCancelacion({ turno, onConfirmar, onCerrar, procesando }) {
  if (!turno) {
    return null;
  }

  return (
    <div className="confirmacion" role="dialog" aria-modal="true" aria-labelledby="confirmacion-title" aria-describedby="confirmacion-description">
      <div className="confirmacion__panel">
        <h2 id="confirmacion-title">Cancelar turno</h2>
        <p id="confirmacion-description">
          Vas a cancelar el turno con <strong>{turno.profesional}</strong> el dia{" "}
          <strong>{formatearFechaTurno(turno.fecha)}</strong> a las{" "}
          <strong>{turno.hora}</strong>.
        </p>
        <div className="confirmacion__actions">
          <button
            className="button button--secondary"
            type="button"
            onClick={onCerrar}
            disabled={procesando}
            aria-label="Volver sin cancelar el turno"
          >
            Volver
          </button>
          <button
            className="button button--danger"
            type="button"
            onClick={onConfirmar}
            disabled={procesando}
            aria-busy={procesando}
            aria-label="Confirmar cancelación del turno"
          >
            {procesando ? "Cancelando..." : "Confirmar cancelacion"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmacionCancelacion;
