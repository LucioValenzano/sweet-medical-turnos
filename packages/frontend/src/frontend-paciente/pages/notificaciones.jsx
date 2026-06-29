import Layout from "../components/layoutPaciente";
import CrudTable from "../../frontend-medico/components/crudTable.jsx";
import { notificacionesTableService } from "../../services/notificacionService";
import "../styles/pages/paciente.css";
import NotificationsIcon from "@mui/icons-material/Notifications";

export default function NotificacionesPaciente() {
  return (
    <Layout>
      <CrudTable
        title="Notificaciones"
        subtitle="Consultá las novedades de tus turnos y reservas."
        service={notificacionesTableService}
        columns={[
          { key: "fecha", label: "Fecha" },
          { key: "detalle", label: "Detalle" },
          {
            key: "estado",
            label: "Estado",
            render: (value) => (
              <span
                className={`estado ${value === "Sin leer" ? "reservado" : "disponible"}`}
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
