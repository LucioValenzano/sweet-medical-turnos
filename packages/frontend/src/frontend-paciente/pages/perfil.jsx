import React, { useState, useEffect } from "react";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { pacienteService, obraSocialService } from "../services/pacienteService";
import PacienteLayout from "../components/layoutPaciente";
import "../styles/pages/paciente.css";

export default function PerfilPaciente() {
  const [paciente, setPaciente] = useState(null);
  const [obrasSociales, setObrasSociales] = useState([]);
  const [planes, setPlanes] = useState([]);

  const [obraSocialId, setObraSocialId] = useState("");
  const [planId, setPlanId] = useState("");

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState(false);

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      try {
        const [dataPaciente, dataOS] = await Promise.all([
          pacienteService.obtener(),
          obraSocialService.obtenerTodas(),
        ]);
        setPaciente(dataPaciente);
        setObrasSociales(dataOS);
        setObraSocialId(dataPaciente.obraSocial?.id ?? "");
        setPlanId(dataPaciente.plan?.id ?? "");

        if (dataPaciente.obraSocial?.id) {
          const dataPlanes = await obraSocialService.obtenerPlanes(
            dataPaciente.obraSocial.id
          );
          setPlanes(dataPlanes);
        }
      } catch (e) {
        setError(e.message || "Error al cargar los datos.");
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  const handleObraSocialChange = async (e) => {
    const id = e.target.value;
    setObraSocialId(id);
    setPlanId("");
    if (id) {
      const dataPlanes = await obraSocialService.obtenerPlanes(id);
      setPlanes(dataPlanes);
    } else {
      setPlanes([]);
    }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError("");
    setExito(false);
    try {
      await pacienteService.actualizarObraSocial({ obraSocialId, planId });
      setExito(true);
      window.dispatchEvent(new Event("perfil-paciente-actualizado"));
    } catch (err) {
      setError(err.message || "Error al guardar los cambios.");
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <PacienteLayout>
        <div className="pac-page">
          <div className="pac-empty">
            <span className="pac-empty-icon">⏳</span>
            Cargando perfil...
          </div>
        </div>
      </PacienteLayout>
    );
  }

  const iniciales = paciente?.nombre
    ? paciente.nombre.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <PacienteLayout>
      <div className="pac-page">
        <h1 className="pac-page-title">Mi perfil</h1>
        <p className="pac-page-subtitle">
          Actualizá tu cobertura médica
        </p>

        {error && <div className="pac-server-error">{error}</div>}
        {exito && (
          <div className="pac-alert-success">
            ✅ Cambios guardados correctamente.
          </div>
        )}

        <div className="pac-perfil-card">
          {/* Avatar y nombre */}
          <div className="pac-perfil-avatar-row">
            <div className="pac-perfil-avatar">{iniciales}</div>
            <div>
              <div className="pac-perfil-name">{paciente?.nombre}</div>
              <div className="pac-perfil-sub">
                {paciente?.usuario} · DNI {paciente?.dni}
              </div>
            </div>
          </div>

          {/* Formulario */}
          <form className="pac-perfil-form" onSubmit={handleGuardar}>
            {/* Campos de solo lectura */}
            <div className="pac-p-field">
              <label className="pac-p-label">Nombre completo</label>
              <div className="pac-p-readonly">{paciente?.nombre || "-"}</div>
            </div>
            <div className="pac-p-field">
              <label className="pac-p-label">DNI</label>
              <div className="pac-p-readonly">{paciente?.dni || "-"}</div>
            </div>
            <div className="pac-p-field">
              <label className="pac-p-label">Usuario</label>
              <div className="pac-p-readonly">{paciente?.usuario || "-"}</div>
            </div>
            <div className="pac-p-field">
              <label className="pac-p-label">Email</label>
              <div className="pac-p-readonly">{paciente?.email || "-"}</div>
            </div>

            {/* Campos editables */}
            <div className="pac-p-field">
              <label className="pac-p-label">
                Obra social <span className="required">*</span>
              </label>
              <select
                className="pac-p-input"
                value={obraSocialId}
                onChange={handleObraSocialChange}
                required
              >
                <option value="">Seleccioná una obra social</option>
                {obrasSociales.map((os) => (
                  <option key={os.id} value={os.id}>
                    {os.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="pac-p-field">
              <label className="pac-p-label">
                Plan <span className="required">*</span>
              </label>
              <select
                className="pac-p-input"
                value={planId}
                onChange={(e) => setPlanId(e.target.value)}
                required
                disabled={!obraSocialId || planes.length === 0}
              >
                <option value="">Seleccioná un plan</option>
                {planes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="pac-perfil-note full">
              <InfoOutlinedIcon fontSize="small" />
              Nombre, DNI y usuario no pueden modificarse.
            </div>

            <div className="pac-perfil-actions full">
              <button
                type="submit"
                className="pac-btn-primary"
                disabled={guardando}
              >
                <PersonOutlineIcon fontSize="small" />
                {guardando ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PacienteLayout>
  );
}