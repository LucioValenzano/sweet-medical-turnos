const estadoLabels = {
  futuro: "Futuro",
  pasado: "Pasado",
  cancelado: "Cancelado",
};

function EstadoTurnoBadge({ estado }) {
  const label = estadoLabels[estado] || "Sin estado";

  return (
    <span className={`estado-badge estado-badge--${estado}`}>
      {label}
    </span>
  );
}

export default EstadoTurnoBadge;
