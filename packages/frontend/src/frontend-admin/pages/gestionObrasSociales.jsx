import { useEffect, useState } from "react";
import AlertNotification from "../../components/alertNotification";
import Layout from "../components/layout";
import AdminDataTable from "../components/adminDataTable";
import AdminEditModal from "../components/adminEditModal";
import { adminService } from "../services/adminService";
import "../styles/gestion.css";

const OBRA_SOCIAL_FIELDS = [{ name: "nombre", label: "Nombre" }];

const COLUMNS = [{ key: "nombre", label: "Nombre" }];

export default function GestionObrasSociales() {
  const [obrasSociales, setObrasSociales] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    cargarObrasSociales();
  }, []);

  async function cargarObrasSociales() {
    setLoading(true);
    setError("");

    try {
      const data = await adminService.listarObrasSociales();
      setObrasSociales(data);
    } catch (loadError) {
      setError(loadError.message || "No se pudieron cargar las obras sociales");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(values) {
    try {
      const actualizada = await adminService.actualizarObraSocial(editing.id, values);
      setObrasSociales((prev) =>
        prev.map((obraSocial) =>
          obraSocial.id === editing.id ? actualizada : obraSocial,
        ),
      );
      setEditing(null);
    } catch (saveError) {
      setError(saveError.message || "No se pudo guardar la obra social");
    }
  }

  async function handleDelete(obraSocial) {
    const confirmed = window.confirm(
      `¿Eliminar la obra social "${obraSocial.nombre}"? Se eliminarán también sus planes si no tienen pacientes asociados.`,
    );
    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await adminService.eliminarObraSocial(obraSocial.id);
      setObrasSociales((prev) => prev.filter((item) => item.id !== obraSocial.id));
    } catch (deleteError) {
      setError(deleteError.message || "No se pudo eliminar la obra social");
    }
  }

  return (
    <Layout>
      <AlertNotification type="error" message={error} />
      <div className="admin-page">
        <header className="admin-page-header">
          <h1>Obras sociales</h1>
          <p className="admin-page-subtitle">Gestión conectada al backend.</p>
        </header>

        {loading ? <p role="status">Cargando obras sociales...</p> : null}

        <AdminDataTable
          columns={COLUMNS}
          rows={obrasSociales}
          onEdit={setEditing}
          onDelete={handleDelete}
          tableLabel="Tabla de obras sociales"
        />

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
