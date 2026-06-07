import { useState } from "react";
import Layout from "../components/layout";
import AdminDataTable from "../components/adminDataTable";
import AdminEditModal from "../components/adminEditModal";
import { MOCK_MEDICOS } from "../data/adminMockData";
import "../styles/gestion.css";

const MEDICO_FIELDS = [
  { name: "nombre", label: "Nombre" },
  { name: "apellido", label: "Apellido" },
  { name: "usuario", label: "Usuario" },
  { name: "matricula", label: "Matrícula" },
  { name: "especialidad", label: "Especialidad" },
];

const COLUMNS = [
  { key: "nombre", label: "Nombre" },
  { key: "apellido", label: "Apellido" },
  { key: "usuario", label: "Usuario" },
  { key: "matricula", label: "Matrícula" },
  { key: "especialidad", label: "Especialidad" },
];

export default function GestionMedicos() {
  const [medicos, setMedicos] = useState(MOCK_MEDICOS);
  const [editing, setEditing] = useState(null);

  function handleSave(values) {
    setMedicos((prev) =>
      prev.map((medico) => (medico.id === editing.id ? { ...medico, ...values } : medico))
    );
    setEditing(null);
  }

  return (
    <Layout>
      <div className="admin-page">
        <header className="admin-page-header">
          <h1>Cuentas de médicos</h1>
          <p className="admin-page-subtitle">
            Datos ficticios de demostración. Podés editar cualquier cuenta.
          </p>
        </header>

        <AdminDataTable columns={COLUMNS} rows={medicos} onEdit={setEditing} />

        <AdminEditModal
          open={Boolean(editing)}
          title="Editar médico"
          fields={MEDICO_FIELDS}
          initialValues={editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
        />
      </div>
    </Layout>
  );
}
