import { useState } from "react";
import Layout from "../components/layout";
import { adminService } from "../services/adminService";
import "../styles/forms.css";

export default function AltaMedico() {
  const [altaOk, setAltaOk] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(event.target);

    try {
      const resultado = await adminService.crearMedico({
        usuario: formData.get("usuario"),
        password: formData.get("password"),
        matricula: formData.get("matricula"),
        nombre: formData.get("nombre"),
      });

      setAltaOk({
        usuario: resultado.usuario?.nombreUsuario ?? formData.get("usuario"),
        password: formData.get("password"),
        medico: resultado.medico?.nombre ?? formData.get("nombre"),
      });

      event.target.reset();
    } catch (submitError) {
      setError(submitError.message || "No se pudo dar de alta al médico");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="admin-page">
        <h1>Alta de médico</h1>

        {altaOk ? (
          <div className="admin-form admin-form-success">
            <p>Médico dado de alta.</p>
            <p>
              <strong>Nombre:</strong> {altaOk.medico}
            </p>
            <p>
              <strong>Usuario:</strong> {altaOk.usuario}
            </p>
            <p>
              <strong>Contraseña:</strong> {altaOk.password}
            </p>
            <button type="button" onClick={() => setAltaOk(null)}>
              Dar de alta otro
            </button>
          </div>
        ) : (
          <form className="admin-form" onSubmit={handleSubmit}>
            <input type="text" name="usuario" placeholder="Usuario" required />
            <input type="password" name="password" placeholder="Contraseña" required minLength={6} />
            <input type="text" name="matricula" placeholder="Matrícula" required />
            <input type="text" name="nombre" placeholder="Nombre completo" required />

            {error ? <p className="login-error">{error}</p> : null}

            <button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Dar de alta"}
            </button>
          </form>
        )}
      </div>
    </Layout>
  );
}
