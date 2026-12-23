import Icon from "./Icon.jsx";
import { errorLines } from "../api.js";

// Yükleniyor / hata / başarılı durumlarını tek yerde gösterir.
// Kullanım: <ApiBoundary res={useApiData(...)}>{(data) => ...}</ApiBoundary>
export default function ApiBoundary({ res, children }) {
  const { data, error, reload } = res;
  if (error && !data) {
    return (
      <section className="card api-error" role="alert">
        <span className="empty-icon"><Icon name="alert" size={26} /></span>
        <strong>Veriler alınamadı</strong>
        {errorLines(error).map((l) => <p key={l}>{l}</p>)}
        <button type="button" className="btn btn-primary btn-sm" onClick={reload}>Tekrar dene</button>
      </section>
    );
  }
  if (!data) return <section className="card api-loading" aria-busy="true"><span className="spinner" />Yükleniyor…</section>;
  return children(data);
}
