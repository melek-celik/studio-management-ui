import EmptyState from "./EmptyState.jsx";

// columns: [{ key, header, render?(row) }]  rows: düz nesne listesi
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
              {columns.map((c) => <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
