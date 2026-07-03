import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import { sedesService } from "../services/sedesService";
import DomainAddIcon from '@mui/icons-material/DomainAdd';
import "../styles/pages/sedes.css";
import * as React from "react";


export default function Sedes() {
  return (
    <Layout>
      <section aria-label="Gestión de sedes médicas">
        <CrudTable
          title="Sedes"
          subtitle="Gestioná las sedes que ofrecés en tu perfil médico."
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
          statsIcon={DomainAddIcon}
          mapa={true}
        />
      </section>
    </Layout>
  );
}
