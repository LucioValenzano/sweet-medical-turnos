import { useState } from "react";
import AlertNotification from "../../components/alertNotification";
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
      <AlertNotification
        type={error ? "error" : altaOk ? "success" : "success"}
        message={error || (altaOk ? "Médico dado de alta correctamente." : "")}
      />
      <div className="admin-page">
        <h1>Alta de médico</h1>

        {altaOk ? (
          <div className="admin-form admin-form-success" role="status">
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
            <button
              type="button"
              onClick={() => setAltaOk(null)}
              aria-label="Dar de alta otro médico"
              title="Dar de alta otro médico"
            >
              Dar de alta otro
            </button>
          </div>
        ) : (
          <form className="admin-form" onSubmit={handleSubmit}>
            <label htmlFor="alta-medico-usuario" className="sr-only">Usuario</label>
            <input id="alta-medico-usuario" type="text" name="usuario" placeholder="Usuario" required aria-label="Usuario" />
            <label htmlFor="alta-medico-password" className="sr-only">Contraseña</label>
            <input id="alta-medico-password" type="password" name="password" placeholder="Contraseña" required minLength={6} aria-label="Contraseña" />
            <label htmlFor="alta-medico-matricula" className="sr-only">Matrícula</label>
            <input id="alta-medico-matricula" type="text" name="matricula" placeholder="Matrícula" required aria-label="Matrícula" />
            <label htmlFor="alta-medico-nombre" className="sr-only">Nombre completo</label>
            <input id="alta-medico-nombre" type="text" name="nombre" placeholder="Nombre completo" required aria-label="Nombre completo" />

            <button type="submit" disabled={loading} aria-busy={loading} aria-label="Dar de alta médico">
              {loading ? "Guardando..." : "Dar de alta"}
            </button>
          </form>
        )}
      </div>
    </Layout>
  );
}
