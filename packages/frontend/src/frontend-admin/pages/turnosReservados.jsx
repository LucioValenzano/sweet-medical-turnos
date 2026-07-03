import { useEffect, useState } from "react";
import AlertNotification from "../../components/alertNotification";
import Layout from "../components/layout";
import AdminDataTable from "../components/adminDataTable";
import { adminService } from "../services/adminService";
import "../styles/gestion.css";

function formatFecha(fechaHora) {
  const fecha = new Date(fechaHora);
  if (Number.isNaN(fecha.getTime())) {
    return "-";
  }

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
  }).format(costo ?? 0);
}

const COLUMNS = [
  {
    key: "paciente",
    label: "Paciente",
    render: (_, row) => row.paciente?.nombre ?? "-",
  },
  {
    key: "medico",
    label: "Médico",
    render: (_, row) => row.medico?.nombre ?? "-",
  },
  {
    key: "servicio",
    label: "Servicio",
    render: (_, row) => row.servicio?.nombre ?? "-",
  },
  {
    key: "fechaHora",
    label: "Fecha y hora",
    render: (value) => formatFecha(value),
  },
  {
    key: "sede",
    label: "Sede",
    render: (value) => (typeof value === "string" ? value : value?.nombre ?? "-"),
  },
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
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    cargarTurnos();
  }, []);

  async function cargarTurnos() {
    setLoading(true);
    setError("");

    try {
      const response = await adminService.listarTurnosReservados();
      setTurnos(
        (response.data ?? []).map((turno) => ({
          ...turno,
          id: turno.id ?? turno._id,
        })),
      );
    } catch (loadError) {
      setError(loadError.message || "No se pudieron cargar los turnos");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <AlertNotification type="error" message={error} />
      <div className="admin-page">
        <header className="admin-page-header">
          <h1>Turnos reservados</h1>
          <p className="admin-page-subtitle">Vista conectada al backend.</p>
        </header>

        {loading ? <p role="status">Cargando turnos...</p> : null}

        <AdminDataTable
          columns={COLUMNS}
          rows={turnos}
          editable={false}
          tableLabel="Tabla de turnos reservados"
        />
      </div>
    </Layout>
  );
}
