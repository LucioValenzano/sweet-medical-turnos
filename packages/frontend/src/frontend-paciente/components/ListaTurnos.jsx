import EmptyState from "./EmptyState";
import TurnoCard from "./TurnoCard";

const textosPorEstado = {
  futuro: {
    title: "Turnos futuros",
    emptyTitle: "No hay turnos futuros",
    emptyDescription: "Cuando reserves un turno, aparecera en esta seccion.",
  },
  pasado: {
    title: "Turnos pasados",
    emptyTitle: "No hay turnos pasados",
    emptyDescription: "El historial de atenciones se mostrara aca.",
  },
  cancelado: {
    title: "Turnos cancelados",
    emptyTitle: "No hay turnos cancelados",
    emptyDescription: "Los turnos cancelados desde la interfaz quedaran visibles aca.",
  },
};

function ListaTurnos({ estado, turnos, onCancelarTurno, turnoCancelandoId }) {
  const textos = textosPorEstado[estado];

  return (
    <section className="turnos-section" aria-labelledby={`turnos-${estado}`}>
      <div className="turnos-section__header">
        <h2 id={`turnos-${estado}`}>{textos.title}</h2>
        <span aria-label={`${turnos.length} turnos en ${textos.title.toLowerCase()}`}>{turnos.length}</span>
      </div>

      {turnos.length === 0 ? (
        <EmptyState
          title={textos.emptyTitle}
          description={textos.emptyDescription}
        />
      ) : (
        <div className="turnos-list" aria-label={`Listado de ${textos.title.toLowerCase()}`}>
          {turnos.map((turno) => (
            <TurnoCard
              key={turno.id}
              turno={turno}
              onCancelar={onCancelarTurno}
              cancelando={turnoCancelandoId === turno.id}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default ListaTurnos;
