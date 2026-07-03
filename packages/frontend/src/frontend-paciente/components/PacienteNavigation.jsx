const accionesPaciente = [
  { id: "datos", label: "Datos personales", href: "#datos-personales" },
  { id: "reservar", label: "Reservar turno", href: "#reservar-turno" },
  { id: "turnos", label: "Mis turnos", href: "#mis-turnos" },
];

function PacienteNavigation({ activeSection = "turnos" }) {
  return (
    <nav className="paciente-nav" aria-label="Navegacion del modulo paciente">
      {accionesPaciente.map((accion) => (
        <a
          key={accion.id}
          className={
            accion.id === activeSection
              ? "paciente-nav__link paciente-nav__link--active"
              : "paciente-nav__link"
          }
          href={accion.href}
          aria-current={accion.id === activeSection ? "page" : undefined}
          title={accion.label}
        >
          {accion.label}
        </a>
      ))}
    </nav>
  );
}

export default PacienteNavigation;
