import "../styles/components/crudDataTable.css";

export default function CrudDataTable({ columns, items, onEdit, onDelete }) {
    return (
        <div className="medico-table-wrapper">
            <table className="medico-table">
                <thead>
                <tr >
                    {columns.map((column) => (
                    <th key={column.key}>{column.label}</th>
                    ))}
                    <th>Acciones</th>
                </tr>
                </thead>

                <tbody>
                {items.map((item, index) => (
                    <tr key={index}>
                    {columns.map((column) => (
                        <td key={column.key}>{item[column.key]}</td>
                    ))}

                    <td>
                        <div className="medico-table-actions">
                        <button
                            type="button"
                            className="medico-edit-button"
                            onClick={() => onEdit(index)}
                        >
                            Editar
                        </button>

                        <button
                            type="button"
                            className="medico-delete-button"
                            onClick={() => onDelete(index)}
                        >
                            Eliminar
                        </button>
                        </div>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}