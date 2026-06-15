import { useMemo, useState } from "react";
import Layout from "../components/layout";
import AdminDataTable from "../components/adminDataTable";
import AdminEditModal from "../components/adminEditModal";
import { MOCK_OBRAS_SOCIALES, MOCK_PLANES } from "../data/adminMockData";
import "../styles/gestion.css";

const COLUMNS = [
  { key: "nombre", label: "Nombre" },
  { key: "obraSocial", label: "Obra social" },
];

export default function GestionPlanes() {
  const [planes, setPlanes] = useState(MOCK_PLANES);
  const [editing, setEditing] = useState(null);

  const planFields = useMemo(
    () => [
      { name: "nombre", label: "Nombre" },
      {
        name: "obraSocialId",
        label: "Obra social",
        type: "select",
        options: MOCK_OBRAS_SOCIALES.map((obraSocial) => ({
          value: obraSocial.id,
          label: obraSocial.nombre,
        })),
      },
    ],
    [],
  );

  function handleSave(values) {
    const obraSocial = MOCK_OBRAS_SOCIALES.find((item) => item.id === values.obraSocialId);

    setPlanes((prev) =>
      prev.map((plan) =>
        plan.id === editing.id
          ? {
              ...plan,
              nombre: values.nombre,
              obraSocialId: values.obraSocialId,
              obraSocial: obraSocial?.nombre ?? plan.obraSocial,
            }
          : plan,
      ),
    );
    setEditing(null);
  }

  return (
    <Layout>
      <div className="admin-page">
        <header className="admin-page-header">
          <h1>Planes</h1>
          <p className="admin-page-subtitle">
            Datos ficticios de demostración. Podés editar cualquier plan.
          </p>
        </header>

        <AdminDataTable columns={COLUMNS} rows={planes} onEdit={setEditing} />

        <AdminEditModal
          open={Boolean(editing)}
          title="Editar plan"
          fields={planFields}
          initialValues={editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
        />
      </div>
    </Layout>
  );
}
