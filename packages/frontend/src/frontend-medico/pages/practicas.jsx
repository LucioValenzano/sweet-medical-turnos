import Layout from "../components/layout";
import "../styles/medico.css";

export default function Practicas() {
  return (
    <Layout>


      <div className="medico-page">
        <h1>Prácticas</h1>

        <button className="medico-action">
          Agregar Práctica
        </button>

        <table className="medico-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Duración</th>
              <th>Costo</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>P001</td>
              <td>Electrocardiograma</td>
              <td>20 min</td>
              <td>$12000</td>
            </tr>
          </tbody>
        </table>
      </div>      
    </Layout>
  );
}