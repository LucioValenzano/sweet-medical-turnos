import "../styles/components/turnosFiltros.css";

export default function TurnosFiltros({
  filtros,
  sedesOptions,
  onChange,
  onClear,
}) {
  return (
    <div className="turnos-filtros">
      <label htmlFor="turnos-filtro-estado" className="sr-only">Filtrar por estado</label>
      <select
        id="turnos-filtro-estado"
        name="estado"
        value={filtros.estado}
        onChange={onChange}
        aria-label="Filtrar por estado"
      >
        <option value="">Todos los estados</option>
        <option value="DISPONIBLE">Disponible</option>
        <option value="RESERVADO">Reservado</option>
        <option value="CONFIRMADO">Confirmado</option>
        <option value="CANCELADO">Cancelado</option>
        <option value="REALIZADO">Realizado</option>
      </select>

      <label htmlFor="turnos-filtro-sede" className="sr-only">Filtrar por sede</label>
      <select
        id="turnos-filtro-sede"
        name="sede"
        value={filtros.sede}
        onChange={onChange}
        aria-label="Filtrar por sede"
      >
        <option value="">Todas las sedes</option>

        {sedesOptions.map((sede) => (
          <option key={sede.id} value={sede.nombre}>
            {sede.nombre}
          </option>
        ))}
      </select>

      <label htmlFor="turnos-filtro-direccion" className="sr-only">Ordenar por cercanía</label>
      <select
        id="turnos-filtro-direccion"
        name="direccion"
        value={filtros.direccion}
        onChange={onChange}
        aria-label="Ordenar por cercanía"
      >
        <option value="asc">Más próximos primero</option>
        <option value="desc">Más lejanos primero</option>
      </select>

      <button
        type="button"
        className="medico-secondary-action"
        onClick={onClear}
        aria-label="Limpiar filtros de turnos"
      >
        Limpiar filtros
      </button>
    </div>
  );
}
