function Loader({ text = "Cargando turnos..." }) {
  return (
    <div className="loader" role="status" aria-live="polite" aria-atomic="true">
      <span className="loader__spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}

export default Loader;
