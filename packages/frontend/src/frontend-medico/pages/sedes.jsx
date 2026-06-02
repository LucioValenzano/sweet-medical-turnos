import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import { sedesService } from "../services/sedesService";

export default function Sedes() {
  return (
    <Layout>
      <CrudTable
        title="Sedes"
        buttonText="Agregar Sede"
        service={sedesService}
        columns={[
          { key: "nombre", label: "Nombre" },
          { key: "direccion", label: "Dirección" },
        ]}
        inputs={[
          {
            name: "nombre",
            label: "Nombre",
            type: "text",
            required: true,
          },
          {
            name: "direccion",
            label: "Dirección",
            type: "text",
            required: true,
          },
        ]}
      />
    </Layout>
  );
}