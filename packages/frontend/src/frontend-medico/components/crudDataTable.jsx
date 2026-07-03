import "../styles/components/crudDataTable.css";
import React from "react";
import Button from "@mui/material/Button";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";

export default function CrudDataTable({
    columns,
    items,
    onEdit,
    onDelete,
    mapa = false,
    showActions = true,
    expandedRowRender,
    expandedRowKey,
    tableLabel = "Tabla de datos médicos",
}) {
    return (
        <div className="medico-table-wrapper">
            <table className="medico-table" aria-label={tableLabel}>
                <caption className="sr-only">{tableLabel}</caption>
                <thead>
                <tr>
                    {columns.map((column) => (
                    <th key={column.key} scope="col">
                        {column.label}
                    </th>
                    ))}
                    {showActions ? <th scope="col">Acciones</th> : null}
                    {mapa ? <th scope="col">Mapa</th> : null}
                </tr>
                </thead>

                <tbody>
                {items.map((item, index) => {
                    const isExpanded =
                    expandedRowKey !== undefined && expandedRowKey === item.id;
                    const extraColumns = (showActions ? 1 : 0) + (mapa ? 1 : 0);
                    const colSpan = columns.length + extraColumns;

                    return (
                        <React.Fragment key={item.id ?? index}>
                            <tr>
                            {columns.map((column) => (
                                <td key={column.key}>
                                {column.render
                                    ? column.render(item[column.key], item, index)
                                    : item[column.key]}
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
                                    aria-label="Editar registro"
                                    title="Editar registro"
                                    />

                                    <Button
                                    variant="outlined"
                                    color="error"
                                    onClick={() => onDelete(index)}
                                    startIcon={<DeleteIcon className="icon-button-add" />}
                                    aria-label="Eliminar registro"
                                    title="Eliminar registro"
                                    />
                                </div>
                                </td>
                            ) : null}

                            {mapa ? (
                                <td>
                                <Button
                                    variant="outlined"
                                    color="black"
                                    onClick={() =>
                                    window.open(
                                        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                        item.direccion
                                        )}`,
                                        "_blank"
                                    )
                                    }
                                    startIcon={
                                    <PlaceOutlinedIcon className="icon-button-add" />
                                    }
                                    aria-label={`Ver ${item.nombre || "sede"} en el mapa`}
                                    title={`Ver ${item.nombre || "sede"} en el mapa`}
                                >
                                    Ver en el mapa
                                </Button>
                                </td>
                            ) : null}
                            </tr>

                            {isExpanded && expandedRowRender ? (
                            <tr>
                                <td colSpan={colSpan}>{expandedRowRender(item, index)}</td>
                            </tr>
                            ) : null}
                        </React.Fragment>
                    );
                })}
                </tbody>
            </table>
        </div>
    );
}
