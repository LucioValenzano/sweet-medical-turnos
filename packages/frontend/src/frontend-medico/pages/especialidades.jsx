import Layout from "../components/layout";
import "../styles/medico.css";

export default function Especialidades() {
  return (
    <Layout>

      <div className="medico-page">
        <h1>Especialidades</h1>

        <button className="medico-action">
          Agregar Especialidad
        </button>

        <table className="medico-table">
          <thead>
            <tr>
              <th>Especialidad</th>
              <th>Duración</th>
              <th>Costo</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>Cardiología</td>
              <td>30 min</td>
              <td>$15000</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Layout>
  );
}