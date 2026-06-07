import Layout from "../components/layoutPaciente";
import CrudTable from "../../frontend-medico/components/crudTable.jsx";
import "../styles/pages/paciente.css";
import NotificationsIcon from '@mui/icons-material/Notifications';

const notificaciones = [
  {
    id: 1,
    fecha: "5/06/2026",
    detalle: "Se reservó el turno para Cardiologia en la sede Central.",
    estado: "Sin leer",
  },
  {
    id: 2,
    fecha: "14/05/2026",
    detalle: "Se cancelo exitosamente el turno para Electrocardiografia en la sede Central.",
    estado: "Leida",
  },
];

export default function Notificaciones() {
  return (
    <Layout>
      <CrudTable
        title="Notificaciones"
        subtitle="Gestioná las notificaciones que ofrecés en tu perfil médico."
        initialData={notificaciones}
        columns={[
          { key: "fecha", label: "Fecha" },
          { key: "detalle", label: "Detalle" },
          {
            key: "estado",
            label: "Estado",
            render: (value) => (
              <span
                className={`estado ${
                  value === "Sin leer" ? "reservado" : "disponible"
                }`}
              >
                {value}
              </span>
            ),
          },
        ]}
        inputs={[]}
        statsIcon={NotificationsIcon}
        showCreateButton={false}
        showActions={false}
        emptyMessage="No hay notificaciones para mostrar."
      />
    </Layout>
  );
}
