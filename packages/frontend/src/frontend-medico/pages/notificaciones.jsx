import Layout from "../components/layout";
import CrudTable from "../components/crudTable";
import { notificacionesTableService } from "../../services/notificacionService";
import "../styles/pages/medico.css";
import NotificationsIcon from "@mui/icons-material/Notifications";

export default function Notificaciones() {
  return (
    <Layout>
      <CrudTable
        title="Notificaciones"
        subtitle="Consultá las notificaciones de tu cuenta médica."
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
