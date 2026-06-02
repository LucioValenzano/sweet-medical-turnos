import { useEffect, useState } from "react";
import Layout from "../components/layout";
import LoadingSpinner from "../components/loadingSpinner";
import { perfilService } from "../services/perfilService";
import "../styles/pages/perfil.css";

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
      setEditando(false);
    } catch (error) {
      setServerError(error.message);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="perfil-page">
          <h1>Datos Personales</h1>
          <LoadingSpinner />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="perfil-page">
        <h1>Datos Personales</h1>

        {serverError && (
          <div className="medico-server-error">
            {serverError}
          </div>
        )}

        {!editando ? (
          <button
            className="medico-action"
            type="button"
            onClick={() => setEditando(true)}
          >
            Editar Perfil
          </button>
        ) : (
          <button
            className="medico-action"
            type="button"
            onClick={handleGuardar}
          >
            Guardar Cambios
          </button>
        )}

        <form className="perfil-form">
          <div className="perfil-field">
            <label>Nombre</label>
            <input
              type="text"
              name="nombre"
              value={medico.nombre}
              onChange={handleChange}
              disabled={!editando}
            />
          </div>

          <div className="perfil-field">
            <label>Matrícula</label>
            <input
              type="text"
              name="matricula"
              value={medico.matricula}
              onChange={handleChange}
              disabled={!editando}
            />
          </div>

          <div className="perfil-field">
            <label>Usuario</label>
            <input
              type="text"
              name="usuario"
              value={medico.usuario}
              onChange={handleChange}
              disabled={!editando}
            />
          </div>
        </form>
      </div>
    </Layout>
  );
}