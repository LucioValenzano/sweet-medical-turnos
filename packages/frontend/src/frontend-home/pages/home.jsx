import { NavLink } from "react-router-dom";
import Button from "@mui/material/Button";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import HealthAndSafetyOutlinedIcon from "@mui/icons-material/HealthAndSafetyOutlined";
import "../styles/home.css";

export default function Home() {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <span className="home-badge">Sweet Medical</span>

          <h1>Gestioná tu salud de forma simple, rápida y segura</h1>

          <p>
            Sweet Medical conecta pacientes, médicos y centros de atención para
            reservar turnos, administrar agendas y consultar servicios médicos
            desde una única plataforma.
          </p>

          <div className="home-actions">
            <NavLink to="/login">
              <Button
                variant="contained"
                className="home-primary-button"
                aria-label="Ir a iniciar sesión"
                title="Ir a iniciar sesión"
              >
                Iniciar sesión
              </Button>
            </NavLink>

            <NavLink to="/register">
              <Button
                variant="outlined"
                className="home-secondary-button"
                aria-label="Ir al registro de paciente"
                title="Ir al registro de paciente"
              >
                Registrarme
              </Button>
            </NavLink>
          </div>
        </div>

        <div className="home-hero-card" aria-label="Resumen de Sweet Medical">
          <LocalHospitalOutlinedIcon className="home-hero-icon" />
          <h2>Atención médica organizada</h2>
          <p>
            Turnos, profesionales, sedes, prácticas y especialidades en un solo
            lugar.
          </p>
        </div>
      </section>

      <section className="home-section">
        <h2>¿Cómo nos manejamos?</h2>

        <div className="home-cards">
          <article className="home-card">
            <CalendarMonthOutlinedIcon />
            <h3>Turnos online</h3>
            <p>
              Los pacientes pueden buscar turnos disponibles según profesional,
              sede, especialidad o práctica.
            </p>
          </article>

          <article className="home-card">
            <HealthAndSafetyOutlinedIcon />
            <h3>Cobertura médica</h3>
            <p>
              La plataforma contempla obra social y plan para informar si una
              prestación está cubierta total o parcialmente.
            </p>
          </article>

          <article className="home-card">
            <NotificationsActiveOutlinedIcon />
            <h3>Notificaciones</h3>
            <p>
              Médicos y pacientes reciben avisos ante reservas, cancelaciones y
              cambios importantes.
            </p>
          </article>
        </div>
      </section>

      <section className="home-about">
        <div>
          <h2>Acerca de nosotros</h2>
          <p>
            Somos Sweet Medical, una solución pensada para mejorar la
            organización de la atención médica. Nuestro objetivo es facilitar la
            comunicación entre pacientes y profesionales, reduciendo procesos
            manuales y haciendo que la reserva de turnos sea clara e intuitiva.
          </p>
        </div>
      </section>
    </main>
  );
}
