import React, { useCallback, useEffect, useState } from "react";
import Layout from "../components/layout";
import LoadingSpinner from "../components/loadingSpinner";
import TurnosFiltros from "../components/turnosFiltros";
import MotivoModal from "../components/motivoModal";
import ConfirmActionModal from "../components/confirmActionModal";
import { turnosService } from "../services/turnosService";
import { sedesService } from "../services/sedesService";
import "../styles/pages/medico.css";
import "../styles/pages/turnos.css";
import "../styles/pages/estados.css";
import AlertNotification from "../../components/alertNotification";

export default function Turnos() {
  const [turnos, setTurnos] = useState([]);
  const [processingTurnoId, setProcessingTurnoId] = useState(null);
  const [paginacion, setPaginacion] = useState(null);
  const [numeroPagina, setNumeroPagina] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sedesOptions, setSedesOptions] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [turnoSeleccionado, setTurnoSeleccionado] = useState(null);
  const [accionPendiente, setAccionPendiente] = useState(null);
  const [motivoCancelacion, setMotivoCancelacion] = useState("");
  const [alert, setAlert] = useState({
    type: "",
    message: "",
  });

  const showAlert = (type, message) => {
    setAlert({ type, message });

    setTimeout(() => {
      setAlert({
        type: "",
        message: "",
      });
    }, 3000);
  };

  const [filtros, setFiltros] = useState({
    estado: "",
    sede: "",
    direccion: "asc",
  });

  const cargarTurnos = useCallback(async () => {
    try {
      setLoading(true);

      const data = await turnosService.obtener({
        numeroPagina,
        limitePorPagina: 10,
        filtros,
      });

      setTurnos(data.turnos);
      setPaginacion(data.paginacion);
    } catch (error) {
      showAlert("error", error.message);
    } finally {
      setLoading(false);
    }
  }, [numeroPagina, filtros]);

  useEffect(() => {
    const cargarSedes = async () => {
      try {
        const sedes = await sedesService.obtener();
        setSedesOptions(sedes);
      } catch (error) {
        showAlert("error", error.message);
      }
    };

    cargarSedes();
  }, []);

  useEffect(() => {
    cargarTurnos();
  }, [cargarTurnos]);

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;

    setNumeroPagina(1);

    setFiltros({
      ...filtros,
      [name]: value,
    });
  };

  const limpiarFiltros = () => {
    setNumeroPagina(1);

    setFiltros({
      estado: "",
      sede: "",
      direccion: "asc",
    });
  };

  const handleCancelarTurno = (turno) => {
    setTurnoSeleccionado(turno);
    setMotivoCancelacion("");
    setModalAbierto(true);
  };

  const confirmarCancelacion = async () => {
    if (!motivoCancelacion.trim()) {
      showAlert(
        "error",
        "El motivo de cancelación es obligatorio."
      );
      return;
    }

    try {
      setProcessingTurnoId(turnoSeleccionado.id);

      await turnosService.cancelar(
        turnoSeleccionado.id,
        motivoCancelacion
      );

      setModalAbierto(false);
      setTurnoSeleccionado(null);
      setMotivoCancelacion("");
      showAlert(
        "success",
        "Turno cancelado correctamente."
      );

      await cargarTurnos();
    } catch (error) {
      showAlert("error", error.message);
    } finally {
      setProcessingTurnoId(null);
    }
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setTurnoSeleccionado(null);
    setMotivoCancelacion("");
  };

  const cerrarAccionPendiente = () => {
    if (processingTurnoId) {
      return;
    }

    setAccionPendiente(null);
  };

  const handleRealizarTurno = (turno) => {
    setAccionPendiente({ tipo: "realizar", turno });
  };

  const handleConfirmarTurno = (turno) => {
    setAccionPendiente({ tipo: "confirmar", turno });
  };

  const ejecutarAccionPendiente = async () => {
    if (!accionPendiente?.turno) {
      return;
    }

    const { tipo, turno } = accionPendiente;

    try {
      setProcessingTurnoId(turno.id);

      if (tipo === "confirmar") {
        await turnosService.confirmar(turno.id);
      } else {
        await turnosService.realizar(turno.id);
      }

      setAccionPendiente(null);
      showAlert(
        "success",
        tipo === "confirmar"
          ? "Turno confirmado correctamente."
          : "Turno marcado como realizado."
      );
      await cargarTurnos();
    } catch (error) {
      showAlert("error", error.message);
    } finally {
      setProcessingTurnoId(null);
    }
  };

  const accionModalConfig = accionPendiente?.tipo === "confirmar"
    ? {
        title: "Confirmar turno",
        message: "El paciente recibirá la confirmación del turno y el estado pasará a confirmado.",
        confirmLabel: "Confirmar turno",
        variant: "success",
      }
    : {
        title: "Marcar como realizado",
        message: "Esta acción registra que el turno fue atendido y actualiza su estado.",
        confirmLabel: "Marcar realizado",
        variant: "primary",
      };

  const irPaginaAnterior = () => {
    if (numeroPagina > 1) {
      setNumeroPagina(numeroPagina - 1);
    }
  };

  const irPaginaSiguiente = () => {
    if (paginacion && numeroPagina < paginacion.totalPaginas) {
      setNumeroPagina(numeroPagina + 1);
    }
  };

  const irAPagina = (pagina) => {
    if (!paginacion) return;
    if (pagina < 1 || pagina > paginacion.totalPaginas || pagina === numeroPagina) {
      return;
    }

    setNumeroPagina(pagina);
  };

  const obtenerPaginasVisibles = () => {
    const totalPaginas = paginacion?.totalPaginas || 0;

    if (totalPaginas <= 7) {
      return Array.from({ length: totalPaginas }, (_, index) => index + 1);
    }

    if (numeroPagina <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPaginas];
    }

    if (numeroPagina >= totalPaginas - 3) {
      return [
        1,
        "...",
        totalPaginas - 4,
        totalPaginas - 3,
        totalPaginas - 2,
        totalPaginas - 1,
        totalPaginas,
      ];
    }

    return [
      1,
      "...",
      numeroPagina - 1,
      numeroPagina,
      numeroPagina + 1,
      "...",
      totalPaginas,
    ];
  };

  if (loading) {
    return (
      <Layout>
        <div className="medico-page">
          <h1>Gestión de Turnos</h1>
          <LoadingSpinner />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <AlertNotification
        type={alert.type}
        message={alert.message}
      />
      <div className="medico-page">
        <h1 className="page-title">Gestión de Turnos</h1>
          <p className="page-subtitle">
            Consultá, filtrá y gestioná los turnos médicos programados.
          </p>

        <TurnosFiltros
          filtros={filtros}
          sedesOptions={sedesOptions}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />
        <div className="card-container">
        {turnos.length === 0 ? (
          <div className="medico-empty">
            <p>No se encontraron turnos para los filtros seleccionados.</p>
          </div>
        ) : (
          <>
            <div className="medico-table-wrapper">
              <table className="medico-table" aria-label="Tabla de turnos médicos">
                <caption className="sr-only">Tabla de turnos médicos</caption>
                <thead>
                  <tr>
                    <th scope="col">Fecha</th>
                    <th scope="col">Hora</th>
                    <th scope="col">Profesional</th>
                    <th scope="col">Paciente</th>
                    <th scope="col">Servicio</th>
                    <th scope="col">Sede</th>
                    <th scope="col">Costo paciente</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {turnos.map((turno) => (
                    <tr key={turno.id}>
                      <td>{turno.fecha}</td>
                      <td>{turno.hora}</td>
                      <td>{turno.profesional}</td>
                      <td>{turno.paciente}</td>
                      <td>{turno.servicio}</td>
                      <td>{turno.sede}</td>
                      <td>{turno.costoPaciente}</td>
                      <td>
                        <span className={`estado ${turno.estado.toLowerCase()}`}>
                          {turno.estado}
                        </span>
                      </td>

                      <td>
                        <div className="turnos-acciones">
                          <button
                            type="button"
                            className="medico-delete-button"
                            onClick={() => handleCancelarTurno(turno)}
                            disabled={
                              processingTurnoId === turno.id ||
                              turno.estado === "CANCELADO" ||
                              turno.estado === "REALIZADO"
                            }
                            aria-label={`Cancelar turno de ${turno.paciente}`}
                            title={`Cancelar turno de ${turno.paciente}`}
                          >
                            {processingTurnoId === turno.id ? (
                              <LoadingSpinner small />
                            ) : (
                              "Cancelar"
                            )}
                          </button>

                          <button
                            type="button"
                            className="medico-edit-button"
                            onClick={() =>
                              turno.estado === "RESERVADO"
                                ? handleConfirmarTurno(turno)
                                : handleRealizarTurno(turno)
                            }
                            disabled={
                              processingTurnoId === turno.id ||
                              (
                                turno.estado !== "RESERVADO" &&
                                turno.estado !== "CONFIRMADO"
                              )
                            }
                            aria-label={
                              turno.estado === "RESERVADO"
                                ? `Confirmar turno de ${turno.paciente}`
                                : `Marcar turno de ${turno.paciente} como realizado`
                            }
                            title={
                              turno.estado === "RESERVADO"
                                ? `Confirmar turno de ${turno.paciente}`
                                : `Marcar turno de ${turno.paciente} como realizado`
                            }
                          >
                            {processingTurnoId === turno.id ? (
                              <LoadingSpinner small />
                            ) : (
                              turno.estado === "RESERVADO" ? "Confirmar" : "Realizar"
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {paginacion && (
              <div className="turnos-paginacion">
                <div className="turnos-paginacion-controles" role="navigation" aria-label="Paginación de turnos">
                  <button
                    type="button"
                    className="medico-secondary-action"
                    onClick={irPaginaAnterior}
                    disabled={numeroPagina === 1}
                    aria-label="Ir a la página anterior"
                  >
                    Anterior
                  </button>

                  {obtenerPaginasVisibles().map((pagina, index) => {
                    if (pagina === "...") {
                      return (
                        <span
                          key={`ellipsis-${index}`}
                          className="turnos-paginacion-ellipsis"
                        >
                          ...
                        </span>
                      );
                    }

                    return (
                      <button
                        key={pagina}
                        type="button"
                        className={`turnos-paginacion-numero ${
                          pagina === numeroPagina ? "is-active" : ""
                        }`}
                        onClick={() => irAPagina(pagina)}
                        aria-current={pagina === numeroPagina ? "page" : undefined}
                        aria-label={`Ir a la página ${pagina}`}
                      >
                        {pagina}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    className="medico-secondary-action"
                    onClick={irPaginaSiguiente}
                    disabled={numeroPagina === paginacion.totalPaginas}
                    aria-label="Ir a la página siguiente"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {modalAbierto && (
          <MotivoModal
            title="Cancelar turno"
            motivo={motivoCancelacion}
            onMotivoChange={setMotivoCancelacion}
            onConfirm={confirmarCancelacion}
            onCancel={cerrarModal}
          />
        )}
        <ConfirmActionModal
          open={Boolean(accionPendiente)}
          title={accionModalConfig.title}
          message={accionModalConfig.message}
          confirmLabel={accionModalConfig.confirmLabel}
          variant={accionModalConfig.variant}
          turno={accionPendiente?.turno}
          loading={Boolean(processingTurnoId)}
          onConfirm={ejecutarAccionPendiente}
          onCancel={cerrarAccionPendiente}
        />
      </div>
      </div>
    </Layout>
  );
}
