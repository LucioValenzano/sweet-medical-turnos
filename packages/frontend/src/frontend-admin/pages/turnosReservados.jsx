import { useState } from "react";
import Layout from "../components/layout";
import AdminDataTable from "../components/adminDataTable";
import { MOCK_TURNOS_RESERVADOS } from "../data/adminMockData";
import "../styles/gestion.css";

function formatFecha(fechaHora) {
  const fecha = new Date(fechaHora);
  return fecha.toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCosto(costo) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(costo);
}

const COLUMNS = [
  { key: "paciente", label: "Paciente" },
  { key: "medico", label: "Médico" },
  { key: "especialidad", label: "Especialidad" },
  { key: "practica", label: "Práctica" },
  {
    key: "fechaHora",
    label: "Fecha y hora",
    render: (value) => formatFecha(value),
  },
  { key: "sede", label: "Sede" },
  {
    key: "estado",
    label: "Estado",
    render: (value) => <span className="admin-badge">{value}</span>,
  },
  {
    key: "costoPaciente",
    label: "Costo paciente",
    render: (value) => formatCosto(value),
  },
];

export default function TurnosReservados() {
  const [turnos] = useState(MOCK_TURNOS_RESERVADOS);

  return (
    <Layout>
      <div className="admin-page">
        <header className="admin-page-header">
          <h1>Turnos reservados</h1>
          <p className="admin-page-subtitle">
            Vista de solo lectura con turnos ficticios reservados en el sistema.
          </p>
        </header>

        <AdminDataTable columns={COLUMNS} rows={turnos} editable={false} />
      </div>
    </Layout>
  );
}
