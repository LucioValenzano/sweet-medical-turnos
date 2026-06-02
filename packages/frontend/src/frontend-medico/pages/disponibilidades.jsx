import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import { disponibilidadesService } from "../services/disponibilidadesService";
import { DIAS_SEMANA_OPTIONS } from "../constants/diasSemana";

export default function Disponibilidades() {
  return (
    <Layout>
      <CrudTable
        title="Disponibilidades"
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
          {
            name: "sede",
            label: "Sede",
            type: "text",
            required: true,
          },
        ]}
      />
    </Layout>
  );
}