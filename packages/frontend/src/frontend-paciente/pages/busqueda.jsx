import React, { useState, useEffect, useCallback } from "react";
import SearchIcon from "@mui/icons-material/SearchOutlined";
import LocationIcon from "@mui/icons-material/LocationOnOutlined";
import { turnosDisponiblesService } from "../services/turnosDisponiblesService";
import { sedesService } from "../services/pacienteService";
import { useCarrito } from "../components/carritoContext";
import PacienteLayout from "../components/layoutPaciente";
import "../styles/pages/paciente.css";

const ITEMS_POR_PAGINA = 10;

export default function BusquedaTurnos() {
  const { agregar, quitar, estaEnCarrito } = useCarrito();

  const [busqueda, setBusqueda] = useState("");
  const [sede, setSede] = useState("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [ordenarPor, setOrdenarPor] = useState("fecha");
  const [direccion, setDireccion] = useState("asc");

  const [sedes, setSedes] = useState([]);
  const [turnos, setTurnos] = useState([]);
  const [paginacion, setPaginacion] = useState(null);
  const [paginaActual, setPaginaActual] = useState(1);

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    sedesService.obtener()
      .then(setSedes)
      .catch(() => setSedes([]));
  }, []);

  const ejecutarBusqueda = useCallback(async (pagina = 1, overrides = {}) => {
    setCargando(true);
    setError("");
    try {
      const resultado = await turnosDisponiblesService.buscar({
        numeroPagina: pagina,
        limitePorPagina: ITEMS_POR_PAGINA,
        busqueda: overrides.busqueda ?? busqueda,
        sede: overrides.sede ?? sede,
        fechaDesde: overrides.fechaDesde ?? fechaDesde,
        fechaHasta: overrides.fechaHasta ?? fechaHasta,
        ordenarPor: overrides.ordenarPor ?? ordenarPor,
        direccion: overrides.direccion ?? direccion,
      });
      setTurnos(resultado.turnos);
      setPaginacion(resultado.paginacion);
      setPaginaActual(pagina);
    } catch (e) {
      setError(e.message || "Error al buscar turnos.");
      setTurnos([]);
    } finally {
      setCargando(false);
    }
  }, [busqueda, sede, fechaDesde, fechaHasta, ordenarPor, direccion]);

  const buscar = useCallback(async (pagina = 1) => {
    await ejecutarBusqueda(pagina);
  }, [ejecutarBusqueda]);

  const handleBuscar = (e) => {
    e.preventDefault();
    buscar(1);
  };

  const handleOrdenar = (valor) => {
    const [campo, dir] = valor.split("-");
    setOrdenarPor(campo);
    setDireccion(dir);

    if (turnos.length > 0) {
      ejecutarBusqueda(paginaActual, {
        ordenarPor: campo,
        direccion: dir,
      });
    }
  };

  const totalPaginas = paginacion?.totalPaginas ?? 1;

  return (
    <PacienteLayout>
      <div className="pac-page">
        <h1 className="pac-page-title">Buscar turnos</h1>
        <p className="pac-page-subtitle">
          Encontrá turnos disponibles según tu cobertura
        </p>

        {/* Panel de búsqueda */}
        <form className="pac-search-panel" onSubmit={handleBuscar}>
          {/* Barra principal */}
          <div className="pac-search-bar-wrap">
            <span className="pac-search-icon">
              <SearchIcon fontSize="inherit" />
            </span>
            <input
              className="pac-search-bar"
              type="text"
              placeholder="Buscar por médico, especialidad o práctica..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          {/* Filtros secundarios */}
          <div className="pac-filtros-row">
            <div className="pac-filt-field">
              <label className="pac-filt-label">Sede</label>
              <select
                className="pac-filt-input"
                value={sede}
                onChange={(e) => setSede(e.target.value)}
              >
                <option value="">Todas las sedes</option>
                {sedes.map((s) => (
                  <option key={s.id ?? s.nombre} value={s.nombre}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="pac-filt-field">
              <label className="pac-filt-label">Desde</label>
              <input
                className="pac-filt-input"
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
              />
            </div>
            <div className="pac-filt-field">
              <label className="pac-filt-label">Hasta</label>
              <input
                className="pac-filt-input"
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
              />
            </div>
            <div className="pac-filtros-actions">
              <button type="submit" className="pac-btn-primary">
                <SearchIcon fontSize="small" />
                Buscar
              </button>
              <button
                type="button"
                className="pac-btn-secondary"
                onClick={() => {
                  setBusqueda("");
                  setSede("");
                  setFechaDesde("");
                  setFechaHasta("");
                  buscar(1);
                }}
              >
                Limpiar
              </button>
            </div>
          </div>
        </form>

        {/* Error */}
        {error && <div className="pac-server-error">{error}</div>}

        {/* Barra de resultados */}
        {!cargando && (
          <div className="pac-results-bar">
            <span className="pac-results-count">
              {turnos.length === 0
                ? "Sin resultados"
                : `${paginacion?.totalTurnos ?? turnos.length} turno${(paginacion?.totalTurnos ?? turnos.length) !== 1 ? "s" : ""} encontrado${(paginacion?.totalTurnos ?? turnos.length) !== 1 ? "s" : ""}`}
            </span>
            <div className="pac-ordenar">
              <span>Ordenar por</span>
              <select
                value={`${ordenarPor}-${direccion}`}
                onChange={(e) => handleOrdenar(e.target.value)}
              >
                <option value="fecha-asc">Fecha (más próximo)</option>
                <option value="fecha-desc">Fecha (más lejano)</option>
                <option value="costo-asc">Costo (menor a mayor)</option>
                <option value="costo-desc">Costo (mayor a menor)</option>
              </select>
            </div>
          </div>
        )}

        {/* Resultados */}
        {cargando ? (
          <div className="pac-empty">
            <span className="pac-empty-icon">⏳</span>
            Buscando turnos...
          </div>
        ) : turnos.length === 0 ? (
          <div className="pac-empty">
            <span className="pac-empty-icon">🔍</span>
            No se encontraron turnos disponibles.
            <br />
            Probá cambiando los filtros.
          </div>
        ) : (
          turnos.map((turno) => {
            const enCarrito = estaEnCarrito(turno.id);
            return (
              <div
                key={turno.id}
                className={`pac-turno-card ${enCarrito ? "preseleccionado" : ""}`}
              >
                {/* Fecha */}
                <div className="pac-date-block">
                  <div className="pac-date-day">{turno.dia}</div>
                  <div className="pac-date-mon">{turno.mes}</div>
                  <div className="pac-date-time">{turno.hora}</div>
                </div>

                <div className="pac-vdiv" />

                {/* Info */}
                <div className="pac-turno-info">
                  <div className="pac-turno-medico">{turno.medico}</div>
                  <div className="pac-turno-servicio">
                    {turno.servicio} · {turno.tipoServicio}
                  </div>
                  <div className="pac-turno-sede">
                    <LocationIcon
                      fontSize="inherit"
                      style={{ verticalAlign: "middle", marginRight: 3 }}
                    />
                    {turno.sede}
                    {turno.direccionSede ? ` · ${turno.direccionSede}` : ""}
                  </div>
                </div>

                {/* Derecha */}
                <div className="pac-turno-right">
                  <span
                    className={`pac-badge ${
                      turno.cobertura === "TOTAL"
                        ? "pac-badge-total"
                        : turno.cobertura === "PARCIAL"
                        ? "pac-badge-parcial"
                        : "pac-badge-no"
                    }`}
                  >
                    {turno.coberturaNombre}
                  </span>
                  <div className="pac-turno-costo">
                    {turno.montoPaciente === 0
                      ? "Gratis"
                      : `$${turno.montoPaciente.toLocaleString("es-AR")}`}
                  </div>
                  {turno.costo !== turno.montoPaciente && (
                    <div className="pac-turno-costo-orig">
                      ${turno.costo.toLocaleString("es-AR")}
                    </div>
                  )}
                  <button
                    className={`pac-btn-presel ${enCarrito ? "en" : ""}`}
                    onClick={() =>
                      enCarrito ? quitar(turno.id) : agregar(turno)
                    }
                  >
                    {enCarrito ? "Quitar" : "Preseleccionar"}
                  </button>
                </div>
              </div>
            );
          })
        )}

        {/* Paginación */}
        {totalPaginas > 1 && (
          <div className="pac-paginacion">
            <button
              className="pac-pag-btn"
              onClick={() => buscar(paginaActual - 1)}
              disabled={paginaActual === 1}
            >
              &lt;
            </button>
            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                className={`pac-pag-btn ${paginaActual === n ? "active" : ""}`}
                onClick={() => buscar(n)}
              >
                {n}
              </button>
            ))}
            <button
              className="pac-pag-btn"
              onClick={() => buscar(paginaActual + 1)}
              disabled={paginaActual === totalPaginas}
            >
              &gt;
            </button>
          </div>
        )}
      </div>
    </PacienteLayout>
  );
}
