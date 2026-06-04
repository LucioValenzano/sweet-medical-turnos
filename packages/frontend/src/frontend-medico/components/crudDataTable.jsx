import "../styles/components/crudDataTable.css";
import React from 'react';
import Button from "@mui/material/Button";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

export default function CrudDataTable({
    columns,
    items,
    onEdit,
    onDelete,
    showActions = true,
}) {
    return (
        <div className="medico-table-wrapper">
            <table className="medico-table">
                <thead>
                <tr >
                    {columns.map((column) => (
                    <th key={column.key}>{column.label}</th>
                    ))}
                    {showActions ? <th>Acciones</th> : null}
                </tr>
                </thead>

                <tbody>
                {items.map((item, index) => (
                    <tr key={index}>
                    {columns.map((column) => (
                        <td key={column.key}>
                            {column.render ? column.render(item[column.key], item, index) : item[column.key]}
                        </td>
                    ))}

                    {showActions ? (
                        <td>
                            <div className="medico-table-actions">

                            <Button
                                variant="outlined"
                                color="primary"
                                className="medico-edit-button"
                                onClick={() => onEdit(index)}
                                startIcon={<EditIcon className="icon-button-add" />}

                            >

                            </Button>
                            <Button
                                variant="outlined"
                                color="error"
                                className="medico-delete-button"
                                onClick={() => onEdit(index)}
                                startIcon={<DeleteIcon className="icon-button-add" />}

                            >

                            </Button>
                            </div>
                        </td>
                    ) : null}
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
