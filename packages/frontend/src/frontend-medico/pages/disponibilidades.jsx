import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import "../styles/medico.css";

export default function Disponibilidades() {
  return (
    <Layout>
      <CrudTable
        title="Disponibilidades"
        buttonText="Agregar Disponibilidad"
        columns={[
          { key: "dia", label: "Día" },
          { key: "desde", label: "Desde" },
          { key: "hasta", label: "Hasta" },
          { key: "sede", label: "Sede" },
        ]}
        inputs={[
          { name: "dia", label: "Día", type: "text", required: true },
          { name: "desde", label: "Desde", type: "time", required: true },
          { name: "hasta", label: "Hasta", type: "time", required: true },
          { name: "sede", label: "Sede", type: "text", required: true },
        ]}
        initialData={[]}
      />
    </Layout>
  );
}