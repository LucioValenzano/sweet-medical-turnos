import { formatearFechaTurno } from "../utils/turnosFormatters";

function ConfirmacionCancelacion({ turno, onConfirmar, onCerrar, procesando }) {
  if (!turno) {
    return null;
  }

  return (
    <div className="confirmacion" role="dialog" aria-modal="true" aria-labelledby="confirmacion-title">
      <div className="confirmacion__panel">
        <h2 id="confirmacion-title">Cancelar turno</h2>
        <p>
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
          >
            Volver
          </button>
          <button
            className="button button--danger"
            type="button"
            onClick={onConfirmar}
            disabled={procesando}
          >
            {procesando ? "Cancelando..." : "Confirmar cancelacion"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmacionCancelacion;
