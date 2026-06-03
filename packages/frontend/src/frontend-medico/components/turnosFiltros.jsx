import "../styles/components/turnosFiltros.css";

export default function TurnosFiltros({
  filtros,
  sedesOptions,
  onChange,
  onClear,
}) {
  return (
    <div className="turnos-filtros">
      <select
        name="estado"
        value={filtros.estado}
        onChange={onChange}
      >
        <option value="">Todos los estados</option>
        <option value="DISPONIBLE">Disponible</option>
        <option value="RESERVADO">Reservado</option>
        <option value="CONFIRMADO">Confirmado</option>
        <option value="CANCELADO">Cancelado</option>
        <option value="REALIZADO">Realizado</option>
      </select>

      <select
        name="sede"
        value={filtros.sede}
        onChange={onChange}
      >
        <option value="">Todas las sedes</option>

        {sedesOptions.map((sede) => (
          <option key={sede.id} value={sede.nombre}>
            {sede.nombre}
          </option>
        ))}
      </select>

      <select
        name="direccion"
        value={filtros.direccion}
        onChange={onChange}
      >
        <option value="asc">Más próximos primero</option>
        <option value="desc">Más lejanos primero</option>
      </select>

      <button
        type="button"
        className="medico-secondary-action"
        onClick={onClear}
      >
        Limpiar filtros
      </button>
    </div>
  );
}