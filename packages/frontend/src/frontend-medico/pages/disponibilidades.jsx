import Layout from "../components/layout";
import "../styles/medico.css";

export default function Disponibilidades() {
  return (
    <Layout>
      <div className="medico-page">
        <h1>Disponibilidades</h1>

        <button className="medico-action">
          Agregar Disponibilidad
        </button>

        <table className="medico-table">
          <thead>
            <tr>
              <th>Día</th>
              <th>Desde</th>
              <th>Hasta</th>
              <th>Sede</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>Lunes</td>
              <td>08:00</td>
              <td>12:00</td>
              <td>Consultorio Central</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Layout>
  );
}