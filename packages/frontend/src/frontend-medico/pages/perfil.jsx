import { useState } from "react";
import Layout from "../components/layout";
import "../styles/perfil.css";

export default function Perfil() {
  const [editando, setEditando] = useState(false);

  const [medico, setMedico] = useState({
    nombre: "Juan Pérez",
    matricula: "MN 123456",
    email: "juan@email.com",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setMedico({
      ...medico,
      [name]: value,
    });
  };

  const handleGuardar = () => {
    // llamada al backend

    console.log("Guardando", medico);

    setEditando(false);
  };

  return (
  <Layout>
    <div className="perfil-page">
      <h1>Datos Personales</h1>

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
        <input
          type="text"
          name="nombre"
          value={medico.nombre}
          onChange={handleChange}
          disabled={!editando}
        />

        <input
          type="text"
          name="matricula"
          value={medico.matricula}
          onChange={handleChange}
          disabled={!editando}
        />

        <input
          type="email"
          name="email"
          value={medico.email}
          onChange={handleChange}
          disabled={!editando}
        />
      </form>
    </div>
  </Layout>
);
}