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

    name: "matricula",

    message: "¿Confirmás el cambio de matrícula? Es un dato identificatorio del médico.",

  },

];



const COLUMNS = [

  { key: "nombre", label: "Nombre" },

  { key: "usuario", label: "Usuario" },

  { key: "matricula", label: "Matrícula" },

  {

    key: "especialidad",

    label: "Especialidad",

    render: (_, row) => row.especialidades?.[0]?.nombre ?? "-",

  },

];



function mapMedico(medico) {

  return {

    id: medico._id ?? medico.id,

    nombre: medico.nombre,

    usuario: medico.usuario,

    matricula: medico.matricula,

    especialidades: medico.especialidades ?? [],

    practicas: medico.practicas ?? [],

    sedes: medico.sedes ?? [],

  };

}



function toModalValues(medico) {

  return {

    nombre: medico.nombre,

    usuario: medico.usuario,

    matricula: medico.matricula,

    password: "",

    especialidadesJson: JSON.stringify(medico.especialidades ?? [], null, 2),

    practicasJson: JSON.stringify(medico.practicas ?? [], null, 2),

    sedesJson: JSON.stringify(medico.sedes ?? [], null, 2),

  };

}



function parseJsonField(raw, label) {

  try {

    const parsed = JSON.parse(raw || "[]");

    if (!Array.isArray(parsed)) {

      throw new Error(`${label} debe ser un array JSON`);

    }

    return parsed;

  } catch (error) {

    throw new Error(`${label}: JSON inválido (${error.message})`);

  }

}



function normalizeEspecialidades(items) {

  return items.map((item) => ({

    nombre: item.nombre,

    duracionTurnoEnMins: Number(item.duracionTurnoEnMins),

    costoConsulta: Number(item.costoConsulta),

  }));

}



function normalizePracticas(items) {

  return items.map((item) => ({

    codigo: item.codigo,

    nombre: item.nombre,

    duracionTurnoEnMins: Number(item.duracionTurnoEnMins),

    costo: Number(item.costo),

  }));

}



function normalizeSedes(items) {

  return items.map((item) => ({

    nombre: item.nombre,

    direccion: item.direccion,

  }));

}



export default function GestionMedicos() {

  const [medicos, setMedicos] = useState([]);

  const [editing, setEditing] = useState(null);

  const [modalValues, setModalValues] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");



  const medicoFields = useMemo(

    () => [

      { name: "nombre", label: "Nombre completo" },

      { name: "usuario", label: "Usuario de login" },

      { name: "matricula", label: "Matrícula" },

      {

        name: "password",

        label: "Nueva contraseña (opcional)",

        type: "password",

        required: false,

        minLength: 6,

        placeholder: "Mínimo 6 caracteres",

      },

      {

        name: "especialidadesJson",

        label: "Especialidades (JSON)",

        type: "textarea",

        rows: 6,

        hint: "Array con nombre, duracionTurnoEnMins y costoConsulta.",

      },

      {

        name: "practicasJson",

        label: "Prácticas (JSON)",

        type: "textarea",

        rows: 6,

        hint: "Array con codigo, nombre, duracionTurnoEnMins y costo.",

      },

      {

        name: "sedesJson",

        label: "Sedes (JSON)",

        type: "textarea",

        rows: 4,

        hint: "Array con nombre y direccion.",

      },

    ],

    [],

  );



  useEffect(() => {

    cargarMedicos();

  }, []);



  async function cargarMedicos() {

    setLoading(true);

    setError("");



    try {

      const data = await adminService.listarMedicos();

      setMedicos(Array.isArray(data) ? data.map(mapMedico) : []);

    } catch (loadError) {

      setError(loadError.message || "No se pudieron cargar los médicos");

    } finally {

      setLoading(false);

    }

  }



  async function abrirEdicion(medico) {

    setError("");

    try {

      const detalle = await adminService.obtenerMedico(medico.id);

      const mapped = mapMedico(detalle);

      setEditing(mapped);

      setModalValues(toModalValues(mapped));

    } catch (loadError) {

      setError(loadError.message || "No se pudo cargar el detalle del médico");

    }

  }



  async function handleSave(values) {

    const especialidades = normalizeEspecialidades(

      parseJsonField(values.especialidadesJson, "Especialidades"),

    );

    const practicas = normalizePracticas(parseJsonField(values.practicasJson, "Prácticas"));

    const sedes = normalizeSedes(parseJsonField(values.sedesJson, "Sedes"));



    const actualizado = await adminService.actualizarMedico(editing.id, {

      nombre: values.nombre.trim(),

      usuario: values.usuario.trim(),

      matricula: values.matricula.trim(),

      especialidades,

      practicas,

      sedes,

    });



    if (values.password?.trim()) {

      await adminService.reiniciarPassword({

        medicoId: editing.id,

        password: values.password.trim(),

      });

    }



    setMedicos((prev) =>

      prev.map((medico) => (medico.id === editing.id ? mapMedico(actualizado) : medico)),

    );

    setEditing(null);

    setModalValues(null);

  }



  async function handleDelete(medico) {
    const confirmed = window.confirm(
      `¿Eliminar al médico "${medico.nombre}"? También se eliminará su cuenta de acceso si existe.`,
    );
    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await adminService.eliminarMedico(medico.id);
      setMedicos((prev) => prev.filter((item) => item.id !== medico.id));
    } catch (deleteError) {
      setError(deleteError.message || "No se pudo eliminar el médico");
    }
  }



  return (

    <Layout>
      <AlertNotification type="error" message={error} />

      <div className="admin-page">

        <header className="admin-page-header">

          <h1>Cuentas de médicos</h1>

          <p className="admin-page-subtitle">

            Editá todos los atributos del médico y reiniciá su contraseña de acceso.

          </p>

        </header>



        {loading ? <p role="status">Cargando médicos...</p> : null}



        <AdminDataTable
          columns={COLUMNS}
          rows={medicos}
          onEdit={abrirEdicion}
          onDelete={handleDelete}
          tableLabel="Tabla de cuentas de médicos"
        />



        <AdminEditModal

          open={Boolean(editing)}

          title="Editar médico"

          fields={medicoFields}

          initialValues={modalValues}

          confirmFields={CONFIRM_FIELDS}

          onClose={() => {

            setEditing(null);

            setModalValues(null);

          }}

          onSave={handleSave}

        />

      </div>

    </Layout>

  );

}
