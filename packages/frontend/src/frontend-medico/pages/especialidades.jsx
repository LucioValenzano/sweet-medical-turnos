import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import { especialidadesService } from "../services/especialidadesService";

export default function Especialidades() {
  return (
    <Layout>
      <section aria-label="Gestión de especialidades médicas">
        <CrudTable
          title="Especialidades"
          subtitle="Gestioná las especialidades que ofrecés en tu perfil médico."
          buttonText="Agregar Especialidad"
          columns={[
            { key: "especialidad", label: "Especialidad" },
            { key: "duracion", label: "Duración" },
            { key: "costo", label: "Costo" },
          ]}
          inputs={[
            {
              name: "especialidad",
              label: "Especialidad",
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
          service={especialidadesService}
        />
      </section>
    </Layout>
  );
}
