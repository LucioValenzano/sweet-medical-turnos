import React, { useCallback, useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Layout from "../components/layout";
import LoadingSpinner from "../components/loadingSpinner";
import AlertNotification from "../../components/alertNotification";
import { perfilService } from "../services/perfilService";
import "../styles/pages/medico.css";
import "../styles/pages/perfil.css";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import EditIcon from "@mui/icons-material/Edit";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import Avatar from "@mui/material/Avatar";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import { especialidadesService } from "../services/especialidadesService";
import { practicasService } from "../services/practicasService";
import { sedesService } from "../services/sedesService";
import { turnosService } from "../services/turnosService";
import { NavLink } from "react-router-dom";

export default function Perfil() {
  const [especialidades, setEspecialidades] = useState([]);
  const [practicas, setPracticas] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [turnos, setTurnos] = useState([]);
  const [editando, setEditando] = useState(false);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState("");

  const [alert, setAlert] = useState({
    type: "",
    message: "",
  });

  const [medico, setMedico] = useState({
    nombre: "",
    matricula: "",
    usuario: "",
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

  useEffect(() => {
    async function cargarEspecialidades() {
      try {
        const data = await especialidadesService.obtener();
        setEspecialidades(data);
      } catch (error) {
        showAlert("error", error.message);
      }
    }

    cargarEspecialidades();
  }, []);

  useEffect(() => {
    async function cargarPracticas() {
      try {
        const data = await practicasService.obtener();
        setPracticas(data);
      } catch (error) {
        showAlert("error", error.message);
      }
    }

    cargarPracticas();
  }, []);

  useEffect(() => {
    async function cargarSedes() {
      try {
        const data = await sedesService.obtener();
        setSedes(data);
      } catch (error) {
        showAlert("error", error.message);
      }
    }

    cargarSedes();
  }, []);

  const cargarTurnos = useCallback(async () => {
    try {
      setServerError("");

      const data = await turnosService.obtener({
        numeroPagina: 1,
        limitePorPagina: 10,
        filtros: {
          estado: "",
          sede: "",
          direccion: "asc",
        },
      });

      setTurnos(data.turnos);
    } catch (error) {
      setServerError(error.message);
      showAlert("error", error.message);
    }
  }, []);

  useEffect(() => {
    cargarTurnos();
  }, [cargarTurnos]);

  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        setLoading(true);
        setServerError("");

        const data = await perfilService.obtener();

        setMedico(data);
      } catch (error) {
        setServerError(error.message);
        showAlert("error", error.message);
      } finally {
        setLoading(false);
      }
    };

    cargarPerfil();
  }, []);

  useEffect(() => {
    if (!serverError) return;

    const timer = setTimeout(() => {
      setServerError("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [serverError]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setMedico({
      ...medico,
      [name]: value,
    });
  };

  const handleGuardar = async () => {
    try {
      setServerError("");

      const data = await perfilService.actualizar(medico);

      setMedico(data);
      window.dispatchEvent(new Event("perfil-actualizado"));
      setEditando(false);

      showAlert("success", "Perfil actualizado correctamente.");
    } catch (error) {
      setServerError(error.message);
      showAlert("error", error.message);
    }
  };

  if (loading) {
    return (
      <Layout>
        <AlertNotification
          type={alert.type}
          message={alert.message}
        />

        <div className="card-container">
          <div className="medico-page perfil-page">
            <h1 className="page-title">Datos Personales</h1>
            <LoadingSpinner />
          </div>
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

      <div className="medico-page perfil-page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Datos Personales</h1>
            <p className="page-subtitle">
              Gestiona la informacion visible de tu perfil medico.
            </p>
          </div>

          <Button
            variant="contained"
            className="medico-action"
            onClick={editando ? handleGuardar : () => setEditando(true)}
            startIcon={<EditIcon className="icon-button-add" />}
            sx={{
              backgroundColor: "var(--color-primary)",
            }}
            aria-label={editando ? "Guardar cambios del perfil" : "Editar perfil"}
            title={editando ? "Guardar cambios del perfil" : "Editar perfil"}
          >
            {editando ? "Guardar Cambios" : "Editar Perfil"}
          </Button>
        </div>

        {serverError && (
          <div className="medico-server-error" role="alert">
            {serverError}
          </div>
        )}

        <div className="perfil-content">
          <section className="perfil-data-card">
            <div className="perfil-card-header">
              <div className="perfil-card-icon">
                <AccountCircleOutlinedIcon />
              </div>

              <div>
                <h2 className="perfil-card-title">
                  Informacion de la cuenta
                </h2>

                <p className="perfil-card-subtitle">
                  Actualiza tus datos personales y de acceso.
                </p>
              </div>
            </div>

            <div className="perfil-field">
              <label htmlFor="perfil-nombre">Nombre</label>

              <div className="perfil-input-wrapper">
                <input
                  id="perfil-nombre"
                  type="text"
                  name="nombre"
                  value={medico.nombre}
                  onChange={handleChange}
                  disabled={!editando}
                  aria-label="Nombre del médico"
                />

                <PersonOutlineIcon className="perfil-input-icon" />
              </div>
            </div>

            <div className="perfil-field">
              <label htmlFor="perfil-matricula">Matricula</label>

              <div className="perfil-input-wrapper">
                <input
                  id="perfil-matricula"
                  type="text"
                  name="matricula"
                  value={medico.matricula}
                  onChange={handleChange}
                  disabled={!editando}
                  aria-label="Matrícula del médico"
                />

                <BadgeOutlinedIcon className="perfil-input-icon" />
              </div>
            </div>

            <div className="perfil-field">
              <label htmlFor="perfil-usuario">Usuario</label>

              <div className="perfil-input-wrapper">
                <input
                  id="perfil-usuario"
                  type="text"
                  name="usuario"
                  value={medico.usuario}
                  onChange={handleChange}
                  disabled={!editando}
                  aria-label="Usuario del médico"
                />

                <AccountCircleOutlinedIcon className="perfil-input-icon" />
              </div>
            </div>
          </section>

          <aside className="perfil-summary-card">
            <div className="perfil-summary-header">
              <div className="perfil-summary-icon">
                <AssessmentOutlinedIcon />
              </div>

              <div>
                <h3>Resumen de tu perfil</h3>
                <p>Información general de tu actividad.</p>
              </div>
            </div>

            <div className="perfil-user">
              <Avatar className="perfil-avatar">
                {medico.nombre?.charAt(0)}
              </Avatar>

              <div>
                <h4>{medico.nombre}</h4>
                <span>Médico</span>
              </div>
            </div>

            <div className="perfil-stats">
              <div className="perfil-stat">
                <span>Especialidades</span>
                <strong>{especialidades.length}</strong>
              </div>

              <div className="perfil-stat">
                <span>Prácticas</span>
                <strong>{practicas.length}</strong>
              </div>

              <div className="perfil-stat">
                <span>Sedes</span>
                <strong>{sedes.length}</strong>
              </div>

              <div className="perfil-stat">
                <span>Turnos asignados</span>
                <strong>{turnos.length}</strong>
              </div>
            </div>

            <NavLink to="/disponibilidades">
              <Button
                fullWidth
                variant="outlined"
                className="perfil-summary-button"
                color="error"
                aria-label="Ver mi agenda"
                title="Ver mi agenda"
              >
                Ver mi agenda
              </Button>
            </NavLink>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
