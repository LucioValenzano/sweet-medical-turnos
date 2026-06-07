import EditIcon from "@mui/icons-material/Edit";

export default function AdminDataTable({ columns, rows, onEdit, editable = true }) {
  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
            {editable ? <th>Acciones</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (editable ? 1 : 0)} className="admin-table-empty">
                No hay registros para mostrar.
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td key={column.key}>
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
                {editable ? (
                  <td>
                    <button
                      type="button"
                      className="admin-table-edit-btn"
                      onClick={() => onEdit(row)}
                      aria-label="Editar registro"
                    >
                      <EditIcon fontSize="small" />
                      <span>Editar</span>
                    </button>
                  </td>
                ) : null}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
