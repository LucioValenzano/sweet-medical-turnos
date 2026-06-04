import Layout from "../components/layout";
import React from 'react';
import "../styles/medico.css";
import {NotificationFilled} from "@ant-design/icons";

const notificaciones = [
  {
    id: 1,
    fecha: "01/06/2026",
    detalle: "Se confirmo el turno para el paciente Ricardo Lopez en la sede Central.",
    estado: "Sin leer",
  },
  {
    id: 2,
    fecha: "31/05/2026",
    detalle: "Se cancelo el turno para el paciente Ricardo.",
    estado: "Leida",
  },
];

export default function Notificaciones() {
  return (
    <Layout>
      <div className="medico-page">
        <h1>Notificaciones</h1>

        <table className="medico-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Detalle</th>
              <th>Estado</th>
            </tr>
          </thead>

          <tbody>
            {notificaciones.map((notificacion) => (
              <tr key={notificacion.id}>
                <td>{notificacion.fecha}</td>
                <td>{notificacion.detalle}</td>
                <td>
                  <span
                    className={`estado ${
                      notificacion.estado === "Sin leer"
                        ? "reservado"
                        : "disponible"
                    }`}
                  >
                    {notificacion.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
