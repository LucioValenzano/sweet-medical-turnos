import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import "../styles/pages/medico.css";
import NotificationsIcon from '@mui/icons-material/Notifications';

const notificaciones = [
  {
    id: 1,
    fecha: "01/06/2026",
    detalle: "Se confirmo el turno para el paciente Ricardo Lopez en la sede Central.",
    estado: "Sin leer",
  },
  {
    id: 2,
    fecha: "31/05/2026",
    detalle: "Se cancelo el turno para el paciente Ricardo.",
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
