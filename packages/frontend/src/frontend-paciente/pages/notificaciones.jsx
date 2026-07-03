import Layout from "../components/layoutPaciente";
import NotificationsBoard from "../../components/NotificationsBoard";
import { notificacionesService } from "../services/notificacionesService";

export default function Notificaciones() {
  return (
    <Layout>
      <NotificationsBoard
        service={notificacionesService}
        title="Notificaciones del paciente"
        subtitle="Consulta el historial de avisos relacionados con tus turnos."
      />
    </Layout>
  );
}
