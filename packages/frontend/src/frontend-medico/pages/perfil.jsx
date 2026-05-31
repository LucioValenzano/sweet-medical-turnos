import Layout from "../components/layout";
import "../styles/perfil.css";

export default function Perfil() {
  return (
    <Layout>
      
      <div className="perfil-page">
        <h1>Datos Personales</h1>

        <form className="perfil-form">
          <input
            type="text"
            placeholder="Nombre"
          />

          <input
            type="text"
            placeholder="Matrícula"
          />

          <input
            type="email"
            placeholder="Email"
          />

          <button>
            Guardar
          </button>
        </form>
      </div>
    </Layout>
  );
}