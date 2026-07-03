import { Link } from "react-router-dom";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import "./roleSwitcher.css";

const roles = [
  {
    title: "Portal Médico",
    description: "Gestionar perfil, servicios, sedes, disponibilidad y turnos asignados.",
    to: "/perfil",
    icon: LocalHospitalOutlinedIcon,
  },
  {
    title: "Portal Administrador",
    description: "Dar de alta médicos y administrar accesos operativos.",
    to: "/login",
    icon: AdminPanelSettingsOutlinedIcon,
  },
  {
    title: "Portal Paciente",
    description: "Reservar turnos, consultar historial y administrar datos personales.",
    to: "/paciente/perfil",
    icon: PersonOutlineOutlinedIcon,
  },
];

export default function RoleSwitcherPage() {
  return (
    <main className="role-switcher-page">
      <section className="role-switcher-shell" aria-labelledby="role-switcher-title">
        <p className="role-switcher-eyebrow">Sweet Medical</p>
        <h1 id="role-switcher-title">Seleccionar portal</h1>
        <p className="role-switcher-description">
          Acceso rápido para probar los módulos disponibles de la aplicación.
        </p>

        <div className="role-switcher-grid">
          {roles.map((role) => {
            const Icon = role.icon;

            return (
              <Link className="role-card" key={role.title} to={role.to} aria-label={`Ingresar a ${role.title}`}>
                <span className="role-card-icon" aria-hidden="true">
                  <Icon />
                </span>
                <strong>{role.title}</strong>
                <span>{role.description}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
