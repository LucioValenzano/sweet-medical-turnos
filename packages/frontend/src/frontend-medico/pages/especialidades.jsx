import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import "../styles/medico.css";

export default function Especialidades() {
  return (
    <Layout>
      <CrudTable
        title="Especialidades"
        buttonText="Agregar Especialidad"
        columns={[
          { key: "especialidad", label: "Especialidad" },
          { key: "duracion", label: "Duración" },
          { key: "costo", label: "Costo" },
        ]}
        inputs={[
          { name: "especialidad", label: "Especialidad", type: "text", required: true },
          { name: "duracion", label: "Duración", type: "number", required: true, min: 1 },
          { name: "costo", label: "Costo", type: "number", required: true, min: 0 },
        ]}
        initialData={[]}
      />
    </Layout>
  );
}