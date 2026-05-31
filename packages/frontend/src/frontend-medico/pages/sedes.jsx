import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import "../styles/medico.css";

export default function Sedes() {
  return (
    <Layout>
      <CrudTable
        title="Sedes"
        buttonText="Agregar Sede"
        columns={[
          { key: "nombre", label: "Nombre" },
          { key: "direccion", label: "Dirección" },
        ]}
        inputs={[
          { name: "nombre", label: "Nombre", type: "text", required: true },
          { name: "direccion", label: "Dirección", type: "text", required: true },
        ]}
        initialData={[]}
      />
    </Layout>
  );
}