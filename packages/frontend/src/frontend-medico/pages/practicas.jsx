import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import "../styles/medico.css";

export default function Practicas() {
  return (
    <Layout>
      <CrudTable
        title="Prácticas"
        buttonText="Agregar Práctica"
        columns={[
          { key: "codigo", label: "Código" },
          { key: "nombre", label: "Nombre" },
          { key: "duracion", label: "Duración" },
          { key: "costo", label: "Costo" },
        ]}
        inputs={[
          { name: "codigo", label: "Código", type: "text", required: true },
          { name: "nombre", label: "Nombre", type: "text", required: true },
          { name: "duracion", label: "Duración", type: "number", required: true, min: 1 },
          { name: "costo", label: "Costo", type: "number", required: true, min: 0 },
        ]}
        initialData={[]}
      />
    </Layout>
  );
}