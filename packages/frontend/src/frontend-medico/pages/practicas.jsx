import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import { practicasService } from "../services/practicasService";

export default function Practicas() {
  return (
    <Layout>
      <section aria-label="Gestión de prácticas médicas">
        <CrudTable
          title="Prácticas"
          subtitle="Gestioná las practicas que ofrecés en tu perfil médico."
          buttonText="Agregar Práctica"
          service={practicasService}
          columns={[
            { key: "codigo", label: "Código" },
            { key: "nombre", label: "Nombre" },
            { key: "duracion", label: "Duración" },
            { key: "costo", label: "Costo" },
          ]}
          inputs={[
            {
              name: "codigo",
              label: "Código",
              type: "text",
              required: true,
              disabledOnEdit: true,
            },
            {
              name: "nombre",
              label: "Nombre",
              type: "text",
              required: true,
              disabledOnEdit: true,
            },
            {
              name: "duracion",
              label: "Duración",
              type: "number",
              required: true,
              min: 1,
            },
            {
              name: "costo",
              label: "Costo",
              type: "number",
              required: true,
              min: 0,
            },
          ]}
        />
      </section>
    </Layout>
  );
}
