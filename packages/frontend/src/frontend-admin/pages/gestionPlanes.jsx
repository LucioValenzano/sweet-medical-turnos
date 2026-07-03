import { useEffect, useMemo, useState } from "react";
import AlertNotification from "../../components/alertNotification";
import Layout from "../components/layout";
import AdminDataTable from "../components/adminDataTable";
import AdminEditModal from "../components/adminEditModal";
import { adminService } from "../services/adminService";
import "../styles/gestion.css";

const COLUMNS = [
  { key: "nombre", label: "Nombre" },
  { key: "obraSocialNombre", label: "Obra social" },
];

export default function GestionPlanes() {
  const [planes, setPlanes] = useState([]);
  const [obrasSociales, setObrasSociales] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const planFields = useMemo(
    () => [
      { name: "nombre", label: "Nombre" },
      {
        name: "obraSocialId",
        label: "Obra social",
        type: "select",
        options: obrasSociales.map((obraSocial) => ({
          value: obraSocial.id,
          label: obraSocial.nombre,
        })),
      },
    ],
    [obrasSociales],
  );

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    setLoading(true);
    setError("");

    try {
      const [planesData, obrasData] = await Promise.all([
        adminService.listarPlanes(),
        adminService.listarObrasSociales(),
      ]);

      const obrasPorId = new Map(obrasData.map((obra) => [obra.id, obra.nombre]));

      setObrasSociales(obrasData);
      setPlanes(
        planesData.map((plan) => ({
          ...plan,
          obraSocialNombre: obrasPorId.get(plan.obraSocialId) ?? "-",
        })),
      );
    } catch (loadError) {
      setError(loadError.message || "No se pudieron cargar los planes");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(values) {
    try {
      const actualizado = await adminService.actualizarPlan(editing.id, values);
      const obraSocial = obrasSociales.find((item) => item.id === values.obraSocialId);

      setPlanes((prev) =>
        prev.map((plan) =>
          plan.id === editing.id
            ? {
                ...actualizado,
                obraSocialNombre: obraSocial?.nombre ?? plan.obraSocialNombre,
              }
            : plan,
        ),
      );
      setEditing(null);
    } catch (saveError) {
      setError(saveError.message || "No se pudo guardar el plan");
    }
  }

  async function handleDelete(plan) {
    const confirmed = window.confirm(
      `¿Eliminar el plan "${plan.nombre}"? No se puede eliminar si tiene pacientes asociados.`,
    );
    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await adminService.eliminarPlan(plan.id);
      setPlanes((prev) => prev.filter((item) => item.id !== plan.id));
    } catch (deleteError) {
      setError(deleteError.message || "No se pudo eliminar el plan");
    }
  }

  return (
    <Layout>
      <AlertNotification type="error" message={error} />
      <div className="admin-page">
        <header className="admin-page-header">
          <h1>Planes</h1>
          <p className="admin-page-subtitle">Gestión conectada al backend.</p>
        </header>

        {loading ? <p role="status">Cargando planes...</p> : null}

        <AdminDataTable
          columns={COLUMNS}
          rows={planes}
          onEdit={setEditing}
          onDelete={handleDelete}
          tableLabel="Tabla de planes"
        />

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
