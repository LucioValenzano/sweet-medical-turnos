import { useEffect, useState } from "react";
import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import { disponibilidadesService } from "../services/disponibilidadesService";
import { sedesService } from "../services/sedesService";
import { DIAS_SEMANA_OPTIONS } from "../constants/diasSemana";
import EventNoteIcon from '@mui/icons-material/EventNote';
export default function Disponibilidades() {
  const [sedesOptions, setSedesOptions] = useState([]);

  useEffect(() => {
    const cargarSedes = async () => {
      const sedes = await sedesService.obtener();

      setSedesOptions(
        sedes.map((sede) => ({
          value: sede.nombre,
          label: sede.nombre,
        }))
      );
    };

    cargarSedes();
  }, []);

  return (
    <Layout>
      <section aria-label="Gestión de disponibilidades médicas">
        <CrudTable
          title="Disponibilidades"
          subtitle="Gestioná las disponibilidades que ofrecés en tu perfil médico."
          buttonText="Agregar Disponibilidad"
          service={disponibilidadesService}
          columns={[
            { key: "dia", label: "Día" },
            { key: "desde", label: "Desde" },
            { key: "hasta", label: "Hasta" },
            { key: "sede", label: "Sede" },
          ]}
          inputs={[
            {
              name: "sede",
              label: "Sede",
              type: "select",
              required: true,
              options: sedesOptions,
            },
            {
              name: "diaSemana",
              label: "Día",
              type: "select",
              required: true,
              options: DIAS_SEMANA_OPTIONS,
            },
            {
              name: "desde",
              label: "Desde",
              type: "time",
              required: true,
            },
            {
              name: "hasta",
              label: "Hasta",
              type: "time",
              required: true,
            },
          ]}
          statsIcon={EventNoteIcon}
        />
      </section>
    </Layout>
  );
}
