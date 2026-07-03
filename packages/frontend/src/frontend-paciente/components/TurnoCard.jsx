import EstadoTurnoBadge from "./EstadoTurnoBadge";
import { formatearFechaTurno } from "../utils/turnosFormatters";

function TurnoCard({ turno, onCancelar, cancelando }) {
  const puedeCancelarse = turno.estado === "futuro";

  return (
    <article className="turno-card">
      <div className="turno-card__header">
        <div>
          <h3>{turno.profesional}</h3>
          <p>{turno.especialidad}</p>
        </div>
        <EstadoTurnoBadge estado={turno.estado} />
      </div>

      <dl className="turno-card__details">
        <div>
          <dt>Fecha</dt>
          <dd>{formatearFechaTurno(turno.fecha)}</dd>
        </div>
        <div>
          <dt>Hora</dt>
          <dd>{turno.hora}</dd>
        </div>
        <div>
          <dt>Sede</dt>
          <dd>{turno.sede}</dd>
        </div>
      </dl>

      {puedeCancelarse ? (
        <button
          className="turno-card__action"
          type="button"
          onClick={() => onCancelar(turno.id)}
          disabled={cancelando}
          aria-label={`Cancelar turno con ${turno.profesional}`}
          title={`Cancelar turno con ${turno.profesional}`}
        >
          {cancelando ? "Cancelando..." : "Cancelar turno"}
        </button>
      ) : null}
    </article>
  );
}

export default TurnoCard;
