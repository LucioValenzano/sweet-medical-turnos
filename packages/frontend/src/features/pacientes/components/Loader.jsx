function Loader({ text = "Cargando turnos..." }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="loader__spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}

export default Loader;
