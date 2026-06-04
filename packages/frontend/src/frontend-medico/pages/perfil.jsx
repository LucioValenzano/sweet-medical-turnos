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

export default function Perfil() {
  const [editando, setEditando] = useState(false);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState("");
  const [medico, setMedico] = useState({
    nombre: "",
    matricula: "",
    usuario: "",
  });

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

        <section className="perfil-data-card">
          <div className="perfil-card-header">
            <div className="perfil-card-icon">
              <AccountCircleOutlinedIcon />
            </div>

            <div>
              <h2 className="perfil-card-title">Informacion de la cuenta</h2>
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
      </div>
    </Layout>
  );
}
