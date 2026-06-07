import { useState } from "react";
import Layout from "../components/layout";
import AdminDataTable from "../components/adminDataTable";
import AdminEditModal from "../components/adminEditModal";
import { MOCK_PACIENTES } from "../data/adminMockData";
import "../styles/gestion.css";

const PACIENTE_FIELDS = [
  { name: "nombre", label: "Nombre" },
  { name: "apellido", label: "Apellido" },
  { name: "usuario", label: "Usuario" },
  { name: "dni", label: "DNI" },
  { name: "email", label: "Email", type: "email" },
  { name: "obraSocial", label: "Obra social", required: false },
];

const COLUMNS = [
  { key: "nombre", label: "Nombre" },
  { key: "apellido", label: "Apellido" },
  { key: "usuario", label: "Usuario" },
  { key: "dni", label: "DNI" },
  { key: "email", label: "Email" },
  { key: "obraSocial", label: "Obra social" },
];

export default function GestionPacientes() {
  const [pacientes, setPacientes] = useState(MOCK_PACIENTES);
  const [editing, setEditing] = useState(null);

  function handleSave(values) {
    setPacientes((prev) =>
      prev.map((paciente) => (paciente.id === editing.id ? { ...paciente, ...values } : paciente))
    );
    setEditing(null);
  }

  return (
    <Layout>
      <div className="admin-page">
        <header className="admin-page-header">
          <h1>Cuentas de pacientes</h1>
          <p className="admin-page-subtitle">
            Datos ficticios de demostración. Podés editar cualquier cuenta.
          </p>
        </header>

        <AdminDataTable columns={COLUMNS} rows={pacientes} onEdit={setEditing} />

        <AdminEditModal
          open={Boolean(editing)}
          title="Editar paciente"
          fields={PACIENTE_FIELDS}
          initialValues={editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
        />
      </div>
    </Layout>
  );
}
