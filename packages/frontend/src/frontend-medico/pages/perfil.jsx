import React, { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Layout from "../components/layout";
import LoadingSpinner from "../components/loadingSpinner";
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
import {NavLink} from "react-router-dom";


export default function Perfil() {
  const [especialidades, setEspecialidades] = useState([]);
  const [practicas, setPracticas] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [paginacion, setPaginacion] = useState(null);
  const [numeroPagina, setNumeroPagina] = useState(1);
  const [turnos, setTurnos] = useState([]);
  const [editando, setEditando] = useState(false);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState("");
  const [medico, setMedico] = useState({
    nombre: "",
    matricula: "",
    usuario: "",
  });
  const [filtros, setFiltros] = useState({
    estado: "",
    sede: "",
    direccion: "asc",
  });

  useEffect(() => {
    async function cargarEspecialidades() {
      try {
        const data = await especialidadesService.obtener();
        setEspecialidades(data);
      } catch (error) {
        console.error(error);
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
        console.error(error);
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
        console.error(error);
      }
    }

    cargarSedes();
  }, []);

  const cargarTurnos = async () => {
    try {
      setLoading(true);
      setServerError("");

      const data = await turnosService.obtener({
        numeroPagina,
        limitePorPagina: 10,
        filtros,
      });

      setTurnos(data.turnos);
      setPaginacion(data.paginacion);
    } catch (error) {
      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarTurnos();
  }, [numeroPagina, filtros]);

  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        setLoading(true);
        const data = await perfilService.obtener();
        setMedico(data);
      } catch (error) {
        setServerError(error.message);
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
    } catch (error) {
      setServerError(error.message);
    }
  };

  if (loading) {
    return (
      <Layout>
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
            >
              {editando ? "Guardar Cambios" : "Editar Perfil"}
            </Button>
          </div>

          {serverError && (
              <div className="medico-server-error">
                {serverError}
              </div>
          )}

          <div className="perfil-content">

            {/* CARD IZQUIERDA */}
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
                <label>Nombre</label>

                <div className="perfil-input-wrapper">
                  <input
                      type="text"
                      name="nombre"
                      value={medico.nombre}
                      onChange={handleChange}
                      disabled={!editando}
                  />

                  <PersonOutlineIcon className="perfil-input-icon" />
                </div>
              </div>

              <div className="perfil-field">
                <label>Matricula</label>

                <div className="perfil-input-wrapper">
                  <input
                      type="text"
                      name="matricula"
                      value={medico.matricula}
                      onChange={handleChange}
                      disabled={!editando}
                  />

                  <BadgeOutlinedIcon className="perfil-input-icon" />
                </div>
              </div>

              <div className="perfil-field">
                <label>Usuario</label>

                <div className="perfil-input-wrapper">
                  <input
                      type="text"
                      name="usuario"
                      value={medico.usuario}
                      onChange={handleChange}
                      disabled={!editando}
                  />

                  <AccountCircleOutlinedIcon className="perfil-input-icon" />
                </div>
              </div>
            </section>

            {/* CARD DERECHA */}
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
              <NavLink to="/Disponibilidades" >
                <Button
                    fullWidth
                    variant="outlined"
                    className="perfil-summary-button"
                    color="error"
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
