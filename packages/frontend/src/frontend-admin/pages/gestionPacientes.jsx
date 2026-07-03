import { useEffect, useMemo, useState } from "react";
import AlertNotification from "../../components/alertNotification";
import Layout from "../components/layout";
import AdminDataTable from "../components/adminDataTable";
import AdminEditModal from "../components/adminEditModal";
import { adminService } from "../services/adminService";
import "../styles/gestion.css";

const CONFIRM_FIELDS = [
  {
    name: "usuario",
    message:
      "¿Confirmás el cambio de usuario de login? La persona deberá usar el nuevo nombre para ingresar.",
  },
  {
    name: "dni",
    message: "¿Confirmás el cambio de DNI? Es un dato identificatorio del paciente.",
  },
];

const COLUMNS = [
  { key: "nombre", label: "Nombre" },
  { key: "usuario", label: "Usuario" },
  { key: "dni", label: "DNI" },
  {
    key: "obraSocial",
    label: "Obra social",
    render: (value) => value?.nombre ?? "-",
  },
  {
    key: "plan",
    label: "Plan",
    render: (value) => value?.nombre ?? "-",
  },
];

function toModalValues(paciente) {
  return {
    nombre: paciente.nombre,
    usuario: paciente.usuario,
    dni: paciente.dni,
    obraSocialId: paciente.obraSocial?.id ?? "",
    planId: paciente.plan?.id ?? "",
    password: "",
  };
}

export default function GestionPacientes() {
  const [pacientes, setPacientes] = useState([]);
  const [obrasSociales, setObrasSociales] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [editing, setEditing] = useState(null);
  const [modalValues, setModalValues] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pacienteFields = useMemo(() => {
    const obraSocialId = modalValues?.obraSocialId ?? editing?.obraSocial?.id ?? "";
    const planOptions = planes
      .filter((plan) => {
        const planObraSocialId = plan.obraSocialId ?? plan.obraSocial?.id;
        return !obraSocialId || String(planObraSocialId) === String(obraSocialId);
      })
      .map((plan) => ({
        value: plan.id ?? plan._id,
        label: plan.nombre,
      }));

    return [
      { name: "nombre", label: "Nombre completo" },
      { name: "usuario", label: "Usuario de login" },
      { name: "dni", label: "DNI", numericOnly: true, pattern: "\\d+", inputMode: "numeric", title: "Solo números" },
      {
        name: "obraSocialId",
        label: "Obra social",
        type: "select",
        options: obrasSociales.map((obra) => ({
          value: obra.id ?? obra._id,
          label: obra.nombre,
        })),
      },
      {
        name: "planId",
        label: "Plan",
        type: "select",
        options: planOptions,
      },
      {
        name: "password",
        label: "Nueva contraseña (opcional)",
        type: "password",
        required: false,
        minLength: 6,
        placeholder: "Mínimo 6 caracteres",
      },
    ];
  }, [obrasSociales, planes, modalValues, editing]);

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    setLoading(true);
    setError("");

    try {
      const [pacientesData, obrasData, planesData] = await Promise.all([
        adminService.listarPacientes(),
        adminService.listarObrasSociales(),
        adminService.listarPlanes(),
      ]);

      setPacientes(Array.isArray(pacientesData) ? pacientesData : []);
      setObrasSociales(Array.isArray(obrasData) ? obrasData : []);
      setPlanes(
        Array.isArray(planesData)
          ? planesData.map((plan) => ({
              ...plan,
              id: plan.id ?? plan._id,
              obraSocialId: plan.obraSocialId ?? plan.obraSocial?.id,
            }))
          : [],
      );
    } catch (loadError) {
      setError(loadError.message || "No se pudieron cargar los pacientes");
    } finally {
      setLoading(false);
    }
  }

  function abrirEdicion(paciente) {
    setEditing(paciente);
    setModalValues(toModalValues(paciente));
  }

  async function handleSave(values) {
    const actualizado = await adminService.actualizarPaciente(editing.id, {
      nombre: values.nombre.trim(),
      usuario: values.usuario.trim(),
      dni: values.dni.trim(),
      obraSocialId: values.obraSocialId,
      planId: values.planId,
    });

    if (values.password?.trim()) {
      await adminService.reiniciarPassword({
        pacienteId: editing.id,
        password: values.password.trim(),
      });
    }

    setPacientes((prev) =>
      prev.map((paciente) => (paciente.id === editing.id ? actualizado : paciente)),
    );
    setEditing(null);
    setModalValues(null);
  }

  async function handleDelete(paciente) {
    const confirmed = window.confirm(
      `¿Eliminar al paciente "${paciente.nombre}"? También se eliminará su cuenta de acceso si existe.`,
    );
    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await adminService.eliminarPaciente(paciente.id);
      setPacientes((prev) => prev.filter((item) => item.id !== paciente.id));
    } catch (deleteError) {
      setError(deleteError.message || "No se pudo eliminar el paciente");
    }
  }

  return (
    <Layout>
      <AlertNotification type="error" message={error} />
      <div className="admin-page">
        <header className="admin-page-header">
          <h1>Cuentas de pacientes</h1>
          <p className="admin-page-subtitle">
            Editá todos los atributos del paciente y reiniciá su contraseña de acceso.
          </p>
        </header>

        {loading ? <p role="status">Cargando pacientes...</p> : null}

        <AdminDataTable
          columns={COLUMNS}
          rows={pacientes}
          onEdit={abrirEdicion}
          onDelete={handleDelete}
          tableLabel="Tabla de cuentas de pacientes"
        />

        <AdminEditModal
          open={Boolean(editing)}
          title="Editar paciente"
          fields={pacienteFields}
          initialValues={modalValues}
          confirmFields={CONFIRM_FIELDS}
          onClose={() => {
            setEditing(null);
            setModalValues(null);
          }}
          onSave={handleSave}
          onValuesChange={(_name, _value, nextValues) => setModalValues(nextValues)}
        />
      </div>
    </Layout>
  );
}
