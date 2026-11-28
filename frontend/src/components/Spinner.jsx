function Spinner({ message = "A carregar…" }) {
  return (
    <div className="spinner-box" role="status">
      <span className="spinner" aria-hidden="true"></span>
      <span>{message}</span>
    </div>
  );
}

export default Spinner;
