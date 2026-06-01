import Layout from "../components/layout";
import "../styles/medico.css";
import "../styles/estados.css";

export default function Turnos() {
  return (
    <Layout>
      <div className="medico-page">

        <h1>Gestión de Turnos</h1>

        <div className="filtros">
          <select>
            <option>Todos</option>
            <option>Disponibles</option>
            <option>Reservados</option>
            <option>Cancelados</option>
          </select>
        </div>

        <table className="medico-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Paciente</th>
              <th>Estado</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>18/06/2026</td>
              <td>09:00</td>
              <td>Juan Pérez</td>
              <td>
                <span className="estado reservado">
                  Reservado
                </span>
              </td>
            </tr>

            <tr>
              <td>19/06/2026</td>
              <td>10:30</td>
              <td>-</td>
              <td>
                <span className="estado disponible">
                  Disponible
                </span>
              </td>
            </tr>
          </tbody>
        </table>

      </div>
    </Layout>
  );
}