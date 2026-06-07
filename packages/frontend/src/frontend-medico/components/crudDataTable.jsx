import "../styles/components/crudDataTable.css";
import React from 'react';
import Button from "@mui/material/Button";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';

export default function CrudDataTable({
    columns,
    items,
    onEdit,
    onDelete,
    mapa = false,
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
                    {mapa ? <th></th> : null}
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
                                onClick={() => onEdit(index)}
                                startIcon={<EditIcon className="icon-button-add" />}

                            >

                            </Button>
                            <Button
                                variant="outlined"
                                color="error"

                                onClick={() => onEdit(index)}
                                startIcon={<DeleteIcon className="icon-button-add" />}

                            >

                            </Button>
                            </div>
                        </td>
                    ) : null}
                        {mapa ?  (
                        <td>
                            <Button
                                variant="outlined"
                                color="black"
                                onClick={() =>   window.open(
                                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.direccion)}`,
                                    "_blank"
                                )}
                                startIcon={<PlaceOutlinedIcon className="icon-button-add" />}

                            >
                                Ver en el mapa
                            </Button>
                        </td>): null}
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
