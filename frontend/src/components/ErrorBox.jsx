function ErrorBox({ message, onRetry }) {
  return (
    <div className="error-box" role="alert">
      <p className="error-title">Ocorreu um erro</p>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          Tentar de novo
        </button>
      )}
    </div>
  );
}

export default ErrorBox;
