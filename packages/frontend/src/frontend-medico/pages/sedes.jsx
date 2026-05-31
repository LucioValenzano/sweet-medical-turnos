import Layout from "../components/layout";
import "../styles/medico.css";

export default function Sedes() {
  return (
    <Layout>
      <div className="medico-page">
        <h1>Sedes</h1>

        <button className="medico-action">
          Agregar Sede
        </button>

        <table className="medico-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Dirección</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>Consultorio Central</td>
              <td>Av. Siempre Viva 123</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Layout>
  );
}