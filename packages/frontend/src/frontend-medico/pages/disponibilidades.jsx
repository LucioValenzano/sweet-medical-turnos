import Layout from "../components/layout";
import CrudTable from "../components/crudTable";

export default function Disponibilidades() {

  const sedesDelMedico = [
    { id: 1, nombre: "Central" },
    { id: 2, nombre: "Caballito" },
    { id: 3, nombre: "Palermo" },
  ];

  return (
    <Layout>
      <CrudTable
        title="Disponibilidades"
        buttonText="Agregar Disponibilidad"
        columns={[
          { key: "sede", label: "Sede" },
          { key: "dia", label: "Día" },
          { key: "desde", label: "Desde" },
          { key: "hasta", label: "Hasta" },
        ]}
        inputs={[
          { name: "sede", label: "Sede", type: "text", required: true, options: sedesDelMedico.map((sede) => 
            ({value: sede.nombre,label: sede.nombre,})), },
          { name: "dia", label: "Día", type: "text", required: true },
          { name: "desde", label: "Desde", type: "time", required: true },
          { name: "hasta", label: "Hasta", type: "time", required: true },
        ]}
        initialData={[]}
      />
    </Layout>
  );
}