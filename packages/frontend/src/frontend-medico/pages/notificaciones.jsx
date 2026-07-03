import Layout from "../components/layout";
import NotificationsBoard from "../../components/NotificationsBoard";
import { notificacionesService } from "../services/notificacionesService";

export default function Notificaciones() {
  return (
    <Layout>
      <NotificationsBoard
        service={notificacionesService}
        title="Notificaciones médicas"
        subtitle="Consulta y administra las notificaciones de tu perfil medico."
      />
    </Layout>
  );
}
