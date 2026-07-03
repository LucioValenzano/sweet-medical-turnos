import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import SearchIcon from "@mui/icons-material/SearchOutlined";
import { apiRequest } from "../services/api";
import LocationIcon from "@mui/icons-material/LocationOnOutlined";
import { turnosDisponiblesService } from "../services/turnosDisponiblesService";
import { pacienteService } from "../services/pacienteService";
import { authService } from "../../services/authService";
import { useCarrito } from "../components/carritoContext";
import Layout from "../components/layoutPaciente";
import "../styles/pages/paciente.css";
import AlertNotification from "../../components/alertNotification";

const ITEMS_POR_PAGINA = 10;

function normalizarTexto(valor) {
  return String(valor ?? "").trim().toLowerCase();
}

export default function BusquedaTurnos() {
  const { agregar, quitar, estaEnCarrito } = useCarrito();
  const fechaDesdeRef = useRef(null);
  const fechaHastaRef = useRef(null);

  const [tipoServicio, setTipoServicio] = useState("especialidad");
  const [servicioNombre, setServicioNombre] = useState("");
  const [medicoNombre, setMedicoNombre] = useState("");
  const [sede, setSede] = useState("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [ordenarPor, setOrdenarPor] = useState("fecha");
  const [direccion, setDireccion] = useState("asc");

  const [especialidades, setEspecialidades] = useState([]);
  const [practicas, setPracticas] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [turnos, setTurnos] = useState([]);
  const [paginacion, setPaginacion] = useState(null);
  const [paginaActual, setPaginaActual] = useState(1);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [buscado, setBuscado] = useState(false);
  const [alerta, setAlerta] = useState(null);
  const [faltaCobertura, setFaltaCobertura] = useState(false);

  const actualizarEstadoCobertura = useCallback(() => {
    setFaltaCobertura(!authService.getObraSocialId() || !authService.getPlanId());
  }, []);

  const mostrarAlerta = (type, message) => {
    setAlerta({ type, message });
    setTimeout(() => setAlerta(null), 3000);
  };

  useEffect(() => {
    async function cargarCoberturaPaciente() {
      try {
        await pacienteService.obtener();
      } catch {
        // Se informará al intentar buscar turnos.
      } finally {
        actualizarEstadoCobertura();
      }
    }

    cargarCoberturaPaciente();
    window.addEventListener("perfil-paciente-actualizado", actualizarEstadoCobertura);
    return () => window.removeEventListener("perfil-paciente-actualizado", actualizarEstadoCobertura);
  }, [actualizarEstadoCobertura]);

  useEffect(() => {
    apiRequest("/medicos")
      .then((medicos) => {
        const sedesUnicas = new Map();
        const especialidadesUnicas = new Map();
        const practicasUnicas = new Map();

        for (const medico of medicos) {
          for (const sedeActual of medico.sedes ?? []) {
            if (sedeActual?.nombre) {
              sedesUnicas.set(normalizarTexto(sedeActual.nombre), {
                id: sedeActual.id ?? sedeActual.nombre,
                nombre: sedeActual.nombre,
              });
            }
          }

          for (const especialidad of medico.especialidades ?? []) {
            if (especialidad?.nombre) {
              especialidadesUnicas.set(normalizarTexto(especialidad.nombre), {
                nombre: especialidad.nombre,
                tipo: "ESPECIALIDAD",
              });
            }
          }

          for (const practica of medico.practicas ?? []) {
            if (practica?.nombre) {
              practicasUnicas.set(normalizarTexto(practica.nombre), {
                codigo: practica.codigo,
                nombre: practica.nombre,
                tipo: "PRACTICA",
              });
            }
          }
        }

        setSedes([...sedesUnicas.values()]);
        setEspecialidades([...especialidadesUnicas.values()]);
        setPracticas([...practicasUnicas.values()]);
      })
      .catch(() => {
        setSedes([]);
        setEspecialidades([]);
        setPracticas([]);
      });
  }, []);

  const buscar = useCallback(async (pagina = 1, opciones = {}) => {
    if (faltaCobertura) {
      setError("Configurá tu obra social y plan en Datos personales antes de buscar turnos.");
      return;
    }

    const lista = tipoServicio === "especialidad" ? especialidades : practicas;
    const servicio = lista.find((item) => item.nombre === servicioNombre) ?? null;

    if (!servicio) {
      setError("Selecciona una especialidad o practica antes de buscar.");
      return;
    }

    setCargando(true);
    setError("");
    setBuscado(true);

    try {
      const resultado = await turnosDisponiblesService.buscar({
        numeroPagina: pagina,
        limitePorPagina: ITEMS_POR_PAGINA,
        servicioSeleccionado: servicio,
        medicoNombre,
        sede,
        fechaDesde,
        fechaHasta,
        ordenarPor: opciones.ordenarPor ?? ordenarPor,
        direccion: opciones.direccion ?? direccion,
      });
      setTurnos(resultado.turnos);
      setPaginacion(resultado.paginacion);
      setPaginaActual(pagina);
    } catch (e) {
      setError(e.message || "Error al buscar turnos.");
      mostrarAlerta("error", e.message || "Error al buscar turnos.");
      setTurnos([]);
      setPaginacion(null);
    } finally {
      setCargando(false);
    }
  }, [faltaCobertura, tipoServicio, especialidades, practicas, servicioNombre, medicoNombre, sede, fechaDesde, fechaHasta, ordenarPor, direccion]);

  const handleBuscar = (e) => {
    e.preventDefault();
    buscar(1);
  };

  const handleOrdenar = (valor) => {
    const [campo, dir] = valor.split("-");
    setOrdenarPor(campo);
    setDireccion(dir);
    if (buscado) {
      buscar(paginaActual, { ordenarPor: campo, direccion: dir });
    }
  };

  const abrirCalendario = (inputRef) => {
    const input = inputRef.current;

    if (!input || input.disabled) {
      return;
    }

    if (typeof input.showPicker === "function") {
      input.showPicker();
      return;
    }

    input.focus();
    input.click();
  };

  const limpiar = () => {
    setServicioNombre("");
    setMedicoNombre("");
    setSede("");
    setFechaDesde("");
    setFechaHasta("");
    setOrdenarPor("fecha");
    setDireccion("asc");
    setTurnos([]);
    setPaginacion(null);
    setBuscado(false);
    setError("");
  };

  const opcionesServicio = tipoServicio === "especialidad" ? especialidades : practicas;
  const totalPaginas = paginacion?.totalPaginas ?? 0;

  return (
    <Layout>
      <AlertNotification type={alerta?.type} message={alerta?.message} />
      <div className="pac-page">
        <h1 className="pac-page-title">Buscar turnos</h1>
        <p className="pac-page-subtitle">
          Selecciona una especialidad o practica para ver turnos disponibles
        </p>

        {faltaCobertura ? (
          <div className="paciente-feedback paciente-feedback--error" role="alert">
            Para buscar turnos primero tenés que elegir tu obra social y plan en{" "}
            <Link to="/paciente/perfil">Datos personales</Link>.
          </div>
        ) : null}

        <form className="pac-search-panel" onSubmit={handleBuscar}>
          <div className="pac-filtros-row" style={{ gridTemplateColumns: "auto 1fr" }}>
            <div className="pac-filt-field">
              <label className="pac-filt-label" htmlFor="busqueda-tipo-servicio">Buscar por</label>
              <select
                id="busqueda-tipo-servicio"
                className="pac-filt-input"
                value={tipoServicio}
                onChange={(e) => {
                  setTipoServicio(e.target.value);
                  setServicioNombre("");
                  setTurnos([]);
                  setBuscado(false);
                }}
                aria-label="Buscar por tipo de servicio"
              >
                <option value="especialidad">Especialidad</option>
                <option value="practica">Practica</option>
              </select>
            </div>

            <div className="pac-filt-field">
              <label className="pac-filt-label" htmlFor="busqueda-servicio">
                {tipoServicio === "especialidad" ? "Especialidad" : "Practica"}
                <span style={{ color: "#a53131" }}> *</span>
              </label>
              <select
                id="busqueda-servicio"
                className="pac-filt-input"
                value={servicioNombre}
                onChange={(e) => {
                  setServicioNombre(e.target.value);
                  setTurnos([]);
                  setBuscado(false);
                }}
                aria-label={tipoServicio === "especialidad" ? "Seleccionar especialidad" : "Seleccionar práctica"}
              >
                <option value="">Selecciona una {tipoServicio}</option>
                {opcionesServicio.map((servicio) => (
                  <option key={servicio.codigo ?? servicio.nombre} value={servicio.nombre}>
                    {servicio.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pac-filtros-row">
            <div className="pac-filt-field">
              <label className="pac-filt-label" htmlFor="busqueda-medico">Medico</label>
              <input
                id="busqueda-medico"
                className="pac-filt-input"
                type="text"
                placeholder="Nombre del medico..."
                value={medicoNombre}
                onChange={(e) => setMedicoNombre(e.target.value)}
                disabled={!servicioNombre}
              />
            </div>
            <div className="pac-filt-field">
              <label className="pac-filt-label" htmlFor="busqueda-sede">Sede</label>
              <select
                id="busqueda-sede"
                className="pac-filt-input"
                value={sede}
                onChange={(e) => setSede(e.target.value)}
                disabled={!servicioNombre}
              >
                <option value="">Todas las sedes</option>
                {sedes.map((sedeActual) => (
                  <option key={sedeActual.id ?? sedeActual.nombre} value={sedeActual.nombre}>
                    {sedeActual.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="pac-filt-field">
              <label className="pac-filt-label" htmlFor="busqueda-fecha-desde">Desde</label>
              <div className="pac-date-input-wrap">
                <input
                  id="busqueda-fecha-desde"
                  ref={fechaDesdeRef}
                  className="pac-filt-input pac-filt-input-date"
                  type="date"
                  value={fechaDesde}
                  onChange={(e) => setFechaDesde(e.target.value)}
                  disabled={!servicioNombre}
                />
                <button
                  type="button"
                  className="pac-date-picker-btn"
                  onClick={() => abrirCalendario(fechaDesdeRef)}
                  disabled={!servicioNombre}
                  aria-label="Abrir calendario desde"
                  title="Abrir calendario desde"
                >
                  <CalendarMonthOutlinedIcon fontSize="small" />
                </button>
              </div>
            </div>
            <div className="pac-filt-field">
              <label className="pac-filt-label" htmlFor="busqueda-fecha-hasta">Hasta</label>
              <div className="pac-date-input-wrap">
                <input
                  id="busqueda-fecha-hasta"
                  ref={fechaHastaRef}
                  className="pac-filt-input pac-filt-input-date"
                  type="date"
                  value={fechaHasta}
                  min={fechaDesde || undefined}
                  onChange={(e) => setFechaHasta(e.target.value)}
                  disabled={!servicioNombre}
                />
                <button
                  type="button"
                  className="pac-date-picker-btn"
                  onClick={() => abrirCalendario(fechaHastaRef)}
                  disabled={!servicioNombre}
                  aria-label="Abrir calendario hasta"
                  title="Abrir calendario hasta"
                >
                  <CalendarMonthOutlinedIcon fontSize="small" />
                </button>
              </div>
            </div>
          </div>

          <div className="pac-filtros-actions">
            <button
              type="submit"
              className="pac-btn-primary"
              disabled={!servicioNombre || cargando}
              aria-label="Buscar turnos"
            >
              <SearchIcon fontSize="small" />
              Buscar
            </button>
            <button type="button" className="pac-btn-secondary" onClick={limpiar} aria-label="Limpiar filtros de búsqueda">
              Limpiar
            </button>
          </div>

          {!servicioNombre && (
            <p style={{ fontSize: "0.8rem", color: "#64748b" }}>
              * Selecciona una especialidad o practica para habilitar la busqueda.
            </p>
          )}
        </form>

        {error && <div className="pac-server-error" role="alert">{error}</div>}

        {buscado && !cargando && (
          <div className="pac-results-bar">
            <span className="pac-results-count">
              {turnos.length === 0
                ? "Sin resultados"
                : `${paginacion?.totalTurnos ?? turnos.length} turno${paginacion?.totalTurnos !== 1 ? "s" : ""} disponible${paginacion?.totalTurnos !== 1 ? "s" : ""} - ${servicioNombre}`}
            </span>
            <div className="pac-ordenar">
              <span>Ordenar por</span>
              <select
                aria-label="Ordenar resultados"
                value={`${ordenarPor}-${direccion}`}
                onChange={(e) => handleOrdenar(e.target.value)}
              >
                <option value="fecha-asc">Fecha (mas proximo)</option>
                <option value="fecha-desc">Fecha (mas lejano)</option>
                <option value="costo-asc">Costo (menor a mayor)</option>
                <option value="costo-desc">Costo (mayor a menor)</option>
              </select>
            </div>
          </div>
        )}

        {cargando && (
          <div className="pac-empty">
            <span className="pac-empty-icon">...</span>
            Buscando turnos...
          </div>
        )}

        {!cargando && !buscado && (
          <div className="pac-empty">
            <span className="pac-empty-icon">Buscar</span>
            Selecciona una especialidad o practica para comenzar.
          </div>
        )}

        {!cargando && buscado && turnos.length === 0 && (
          <div className="pac-empty">
            <span className="pac-empty-icon">Buscar</span>
            No se encontraron turnos disponibles para los filtros seleccionados.
          </div>
        )}

        {!cargando && turnos.map((turno) => {
          const enCarrito = estaEnCarrito(turno.id);
          return (
            <div
              key={turno.id}
              className={`pac-turno-card ${enCarrito ? "preseleccionado" : ""}`}
            >
              <div className="pac-date-block">
                <div className="pac-date-weekday">{turno.diaSemana}</div>
                <div className="pac-date-day">{turno.dia}</div>
                <div className="pac-date-mon">{turno.mes}</div>
                <div className="pac-date-time">{turno.hora}</div>
              </div>

              <div className="pac-vdiv" />

              <div className="pac-turno-info">
                <div className="pac-turno-medico">{turno.medico}</div>
                <div className="pac-turno-servicio">
                  {turno.servicio} - {turno.tipoServicio}
                </div>
                <div className="pac-turno-fecha">{turno.fechaCorta}</div>
                <div className="pac-turno-sede">
                  <LocationIcon fontSize="inherit" style={{ verticalAlign: "middle", marginRight: 3 }} />
                  {turno.sede}{turno.direccionSede ? ` - ${turno.direccionSede}` : ""}
                </div>
              </div>

              <div className="pac-turno-right">
                <span className={`pac-badge ${
                  turno.cobertura === "TOTAL" ? "pac-badge-total"
                  : turno.cobertura === "PARCIAL" ? "pac-badge-parcial"
                  : "pac-badge-no"
                }`}>
                  {turno.coberturaNombre}
                </span>
                <div className="pac-turno-costo">
                  {turno.montoPaciente === null
                    ? "A confirmar"
                    : turno.montoPaciente === 0
                    ? "Gratis"
                    : `$${turno.montoPaciente.toLocaleString("es-AR")}`}
                </div>
                {turno.costo !== null && turno.montoPaciente !== turno.costo && (
                  <div className="pac-turno-costo-orig">
                    ${turno.costo.toLocaleString("es-AR")}
                  </div>
                )}
                <button
                  className={`pac-btn-presel ${enCarrito ? "en" : ""}`}
                  type="button"
                  onClick={() => {
                    if (enCarrito) {
                      quitar(turno.id);
                      mostrarAlerta("info", "Turno quitado de la preselección.");
                    } else {
                      agregar(turno);
                      mostrarAlerta("success", "Turno agregado a la preselección.");
                    }
                  }}
                  aria-label={enCarrito ? `Quitar turno de ${turno.medico} de la preselección` : `Preseleccionar turno de ${turno.medico}`}
                >
                  {enCarrito ? "Quitar" : "Preseleccionar"}
                </button>
              </div>
            </div>
          );
        })}

        {totalPaginas > 1 && (
          <div className="pac-paginacion">
            <button
              className="pac-pag-btn"
              type="button"
              onClick={() => buscar(paginaActual - 1)}
              disabled={paginaActual === 1}
              aria-label="Página anterior"
            >
              &lt;
            </button>
            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                className={`pac-pag-btn ${paginaActual === n ? "active" : ""}`}
                type="button"
                onClick={() => buscar(n)}
                aria-label={`Ir a la página ${n}`}
              >
                {n}
              </button>
            ))}
            <button
              className="pac-pag-btn"
              type="button"
              onClick={() => buscar(paginaActual + 1)}
              disabled={paginaActual === totalPaginas}
              aria-label="Página siguiente"
            >
              &gt;
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
