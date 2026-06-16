import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

export default function AdminDataTable({
  columns,
  rows,
  onEdit,
  onDelete,
  editable = true,
  deletable = true,
  deleteLabel = "Eliminar",
}) {
  const showActions = editable || deletable;

  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
            {showActions ? <th>Acciones</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (showActions ? 1 : 0)} className="admin-table-empty">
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
                {showActions ? (
                  <td className="admin-table-actions">
                    {editable ? (
                      <button
                        type="button"
                        className="admin-table-edit-btn"
                        onClick={() => onEdit(row)}
                        aria-label="Editar registro"
                      >
                        <EditIcon fontSize="small" />
                        <span>Editar</span>
                      </button>
                    ) : null}
                    {deletable && onDelete ? (
                      <button
                        type="button"
                        className="admin-table-delete-btn"
                        onClick={() => onDelete(row)}
                        aria-label="Eliminar registro"
                      >
                        <DeleteIcon fontSize="small" />
                        <span>{deleteLabel}</span>
                      </button>
                    ) : null}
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
