import { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import NotificationsIcon from "@mui/icons-material/Notifications";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import AlertNotification from "./alertNotification";
import CrudDataTable from "../frontend-medico/components/crudDataTable";
import LoadingSpinner from "../frontend-medico/components/loadingSpinner";
import "../frontend-medico/styles/pages/medico.css";
import "../frontend-medico/styles/components/crudTable.css";

function ordenarNotificaciones(a, b) {
  if (a.leida !== b.leida) {
    return a.leida ? 1 : -1;
  }

  return new Date(b.fechaHoraCreacion).getTime() - new Date(a.fechaHoraCreacion).getTime();
}

function estadoClase(estado) {
  return estado === "Sin leer" ? "reservado" : "disponible";
}

export default function NotificationsBoard({
  service,
  title = "Notificaciones",
  subtitle,
  emptyMessage = "No hay notificaciones para mostrar.",
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "", message: "" });
  const [expandedNotificationId, setExpandedNotificationId] = useState(null);

  useEffect(() => {
    let active = true;

    const cargarDatos = async () => {
      try {
        setLoading(true);
        const data = await service.obtener();

        if (active) {
          setItems(data);
        }
      } catch (error) {
        if (active) {
          setAlert({ type: "error", message: error.message });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    cargarDatos();

    return () => {
      active = false;
    };
  }, [service]);

  useEffect(() => {
    if (!alert.message) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setAlert({ type: "", message: "" });
    }, 3000);

    return () => clearTimeout(timer);
  }, [alert]);

  const abrirOCerrarMensaje = async (item) => {
    if (expandedNotificationId === item.id) {
      setExpandedNotificationId(null);
      return;
    }

    if (!item.leida) {
      try {
        const actualizada = await service.marcarComoLeida(item.id);

        setItems((prevItems) =>
          prevItems
            .map((currentItem) => (currentItem.id === item.id ? actualizada : currentItem))
            .sort(ordenarNotificaciones),
        );

        setExpandedNotificationId(item.id);
        window.dispatchEvent(new Event("notificaciones-actualizadas"));
        return;
      } catch (error) {
        setAlert({ type: "error", message: error.message });
        return;
      }
    }

    setExpandedNotificationId(item.id);
  };

  const renderMensajeExpandido = (item) => (
    <div
      style={{
        padding: "0.9rem 0.25rem",
        whiteSpace: "normal",
        color: "var(--color-text-primary, #1f2937)",
      }}
    >
      <strong>Mensaje:</strong> {item.mensaje}
    </div>
  );

  const renderBotonMensaje = (item) => {
    const expanded = expandedNotificationId === item.id;

    return (
      <Button
        variant="outlined"
        size="small"
        startIcon={expanded ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
        onClick={() => abrirOCerrarMensaje(item)}
        aria-label={expanded ? "Ocultar mensaje de la notificación" : "Ver mensaje de la notificación"}
        title={expanded ? "Ocultar mensaje de la notificación" : "Ver mensaje de la notificación"}
      >
        {expanded ? "Ocultar mensaje" : "Ver mensaje"}
      </Button>
    );
  };

  const renderRemitente = (item) => {
    const nombre = item.remitente?.nombreUsuario?.trim();
    const email = item.remitente?.email?.trim();

    return nombre || email || "-";
  };

  if (loading) {
    return (
      <div className="medico-page">
        <h1 className="page-title">{title}</h1>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <>
      <AlertNotification type={alert.type} message={alert.message} />

      <div className="card-container">
        <div className="medico-page">
          <div className="crud-page-header">
            <div className="crud-page-header-top">
              <h1 className="page-title">{title}</h1>
            </div>

            <div className="crud-page-header-copy">
              <p className="page-subtitle">{subtitle}</p>
            </div>
          </div>

          <div className="stats-card">
            <div className="stats-icon">
              <NotificationsIcon />
            </div>

            <div className="stats-content">
              <span className="stats-title">{title} registradas</span>
              <span className="stats-value">{items.length}</span>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="medico-empty">
              <p>{emptyMessage}</p>
            </div>
          ) : (
            <CrudDataTable
              columns={[
                { key: "fecha", label: "Fecha" },
                {
                  key: "remitente",
                  label: "Remitente",
                  render: (_, item) => renderRemitente(item),
                },
                {
                  key: "estado",
                  label: "Estado",
                  render: (value) => <span className={`estado ${estadoClase(value)}`}>{value}</span>,
                },
                {
                  key: "accionesNotificacion",
                  label: "Accion",
                  render: (_, item) => renderBotonMensaje(item),
                },
              ]}
              items={items}
              showActions={false}
              expandedRowKey={expandedNotificationId}
              expandedRowRender={renderMensajeExpandido}
              tableLabel="Tabla de notificaciones"
            />
          )}
        </div>
      </div>
    </>
  );
}
