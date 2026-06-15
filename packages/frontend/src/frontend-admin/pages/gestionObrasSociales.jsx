import { useState } from "react";
import Layout from "../components/layout";
import AdminDataTable from "../components/adminDataTable";
import AdminEditModal from "../components/adminEditModal";
import { MOCK_OBRAS_SOCIALES } from "../data/adminMockData";
import "../styles/gestion.css";

const OBRA_SOCIAL_FIELDS = [{ name: "nombre", label: "Nombre" }];

const COLUMNS = [{ key: "nombre", label: "Nombre" }];

export default function GestionObrasSociales() {
  const [obrasSociales, setObrasSociales] = useState(MOCK_OBRAS_SOCIALES);
  const [editing, setEditing] = useState(null);

  function handleSave(values) {
    setObrasSociales((prev) =>
      prev.map((obraSocial) =>
        obraSocial.id === editing.id ? { ...obraSocial, ...values } : obraSocial,
      ),
    );
    setEditing(null);
  }

  return (
    <Layout>
      <div className="admin-page">
        <header className="admin-page-header">
          <h1>Obras sociales</h1>
          <p className="admin-page-subtitle">
            Datos ficticios de demostración. Podés editar cualquier obra social.
          </p>
        </header>

        <AdminDataTable columns={COLUMNS} rows={obrasSociales} onEdit={setEditing} />

        <AdminEditModal
          open={Boolean(editing)}
          title="Editar obra social"
          fields={OBRA_SOCIAL_FIELDS}
          initialValues={editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
        />
      </div>
    </Layout>
  );
}
