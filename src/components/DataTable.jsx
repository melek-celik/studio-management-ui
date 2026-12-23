import EmptyState from "./EmptyState.jsx";

// columns: [{ key, header, render?(row) }]  rows: düz nesne listesi
// Dar ekranda tablo, kart listesine döner (CSS); her hücrenin başlığı data-label ile gösterilir.
export default function DataTable({ columns, rows, emptyTitle = "Kayıt bulunamadı", emptyText }) {
  if (rows.length === 0) return <EmptyState title={emptyTitle} text={emptyText} />;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{columns.map((c) => <th key={c.key}>{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((c) => <td key={c.key} data-label={c.header}>{c.render ? c.render(row) : row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
