import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SearchIcon from "@mui/icons-material/SearchOutlined";
import { useCarrito } from "../components/carritoContext";
import { turnosDisponiblesService } from "../services/turnosDisponiblesService";
import PacienteLayout from "../components/layoutPaciente";
import "../styles/pages/paciente.css";
import AlertNotification from "../../components/alertNotification";

function formatearMonto(monto) {
  if (monto === null || monto === undefined) {
    return "-";
  }

  if (monto === 0) {
    return "Gratis";
  }

  return `$${Number(monto).toLocaleString("es-AR")}`;
}

export default function Carrito() {
  const navigate = useNavigate();
  const { items, quitar, vaciar, totalAPagar, totalAhorro } = useCarrito();

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState(false);
  const [alerta, setAlerta] = useState(null);

  const mostrarAlerta = (type, message) => {
    setAlerta({ type, message });
    setTimeout(() => setAlerta(null), 3000);
  };

  const handleQuitar = (turnoId) => {
    quitar(turnoId);
    mostrarAlerta("info", "Turno quitado de la preselección.");
  };

  const handleConfirmar = async () => {
    setCargando(true);
    setError("");
    try {
      await Promise.all(
        items.map((turno) =>
          turnosDisponiblesService.reservar(turno.id, turno.servicioObj)
        )
      );
      vaciar();
      navigate("/paciente/mis-turnos", {
        state: { alerta: { type: "success", message: "Turnos reservados correctamente." } },
      });
    } catch (e) {
      setError(e.message || "Error al confirmar los turnos.");
      mostrarAlerta("error", e.message || "Error al confirmar los turnos.");
    } finally {
      setCargando(false);
    }
  };

  if (exito) {
    return (
      <PacienteLayout>
        <div className="pac-page">
          <div className="pac-empty">
            <span className="pac-empty-icon">✅</span>
            <strong>¡Turnos reservados correctamente!</strong>
            <br />
            <br />
            <button
              className="pac-btn-primary"
              type="button"
              onClick={() => {
                setExito(false);
                navigate("/paciente/mis-turnos");
              }}
              aria-label="Ver mis turnos"
            >
              Ver mis turnos
            </button>
          </div>
        </div>
      </PacienteLayout>
    );
  }

  return (
    <PacienteLayout>
      <AlertNotification type={alerta?.type} message={alerta?.message} />
      <div className="pac-page">
        <h1 className="pac-page-title">Preselección de turnos</h1>
        <p className="pac-page-subtitle">
          Revisá los turnos que querés reservar
        </p>

        {error && <div className="pac-server-error" role="alert">{error}</div>}

        {items.length === 0 ? (
          <div className="pac-empty">
            <span className="pac-empty-icon">🛒</span>
            No tenés turnos preseleccionados.
            <br />
            <br />
            <button
              className="pac-btn-primary"
              type="button"
              onClick={() => navigate("/paciente/busqueda")}
              aria-label="Buscar turnos"
            >
              <SearchIcon fontSize="small" />
              Buscar turnos
            </button>
          </div>
        ) : (
          <>
            <div className="pac-carrito-list">
              {items.map((turno) => (
                <div key={turno.id} className="pac-citem">
                  <div className="pac-citem-info">
                    <div className="pac-citem-medico">{turno.medico}</div>
                    <div className="pac-citem-det">
                      {turno.servicio} · {turno.sede}
                    </div>
                    <div className="pac-citem-det">
                      📅 {turno.dia}/{turno.mes} · {turno.hora}
                    </div>
                  </div>
                  <div className="pac-citem-costo">
                    {formatearMonto(turno.montoPaciente)}
                    {turno.costo != null
                      && turno.montoPaciente != null
                      && turno.costo !== turno.montoPaciente && (
                      <div className="pac-citem-costo-orig">
                        {formatearMonto(turno.costo)}
                      </div>
                    )}
                  </div>
                  <button
                    className="pac-btn-quitar"
                    type="button"
                    onClick={() => handleQuitar(turno.id)}
                    aria-label={`Quitar turno de ${turno.medico}`}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                    Quitar
                  </button>
                </div>
              ))}
            </div>

            {/* Resumen */}
            <div className="pac-resumen">
              {totalAhorro > 0 && (
                <div className="pac-resumen-row">
                  <span>Ahorro por cobertura</span>
                  <span className="pac-resumen-ahorro">
                    -${totalAhorro.toLocaleString("es-AR")}
                  </span>
                </div>
              )}
              <div className="pac-resumen-total">
                <span>Total a pagar</span>
                <span>{formatearMonto(totalAPagar)}</span>
              </div>
              <div className="pac-resumen-actions">
                <button
                  className="pac-btn-secondary"
                  type="button"
                  onClick={() => navigate("/paciente/busqueda")}
                  aria-label="Seguir buscando turnos"
                >
                  Seguir buscando
                </button>
                <button
                  className="pac-btn-primary"
                  type="button"
                  onClick={handleConfirmar}
                  disabled={cargando}
                  aria-busy={cargando}
                  aria-label="Confirmar turnos seleccionados"
                >
                  {cargando ? "Confirmando..." : "Confirmar turnos"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </PacienteLayout>
  );
}
