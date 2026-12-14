export default function Feedback({ error, loading }) {
  return (
    <>
      {error && <p className="alert error" role="alert">{error}</p>}
      {loading && !error && <p className="center">Carregando…</p>}
    </>
  );
}
