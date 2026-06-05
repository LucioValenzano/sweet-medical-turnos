import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import { sedesService } from "../services/sedesService";
import DomainAddIcon from '@mui/icons-material/DomainAdd';
import emptySedes from "../assets/sedescargar.png";
import Box from "@mui/material/Box";
import "../styles/pages/sedes.css";
import * as React from "react";


export default function Sedes() {
  return (
    <Layout>
      <CrudTable
        title="Sedes"
        subtitle="Gestioná las sedes que ofrecés en tu perfil médico."
        buttonText="Agregar Sede"
        service={sedesService}
        columns={[
          { key: "nombre", label: "Nombre" },
          { key: "direccion", label: "Dirección" },
          { key: "telefono", label: "Telefono" },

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
          {
            name: "telefono",
            label: "Telefono",
            type: "text",
            required: true,
          },
        ]}
        statsIcon={DomainAddIcon}
        mapa={true}
      />
    </Layout>
  );
}