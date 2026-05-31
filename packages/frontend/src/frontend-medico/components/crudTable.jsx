import { useState } from "react";

export default function CrudTable({
    title,
    buttonText,
    emptyMessage,
    columns,
    inputs,
    initialData = [],
}) {
    const [items, setItems] = useState(initialData);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({});
    const [editingIndex, setEditingIndex] = useState(null);
    const [errors, setErrors] = useState({});

    const isEditing = editingIndex !== null;

    const validateForm = () => {
        const newErrors = {};

        inputs.forEach((input) => {
        const value = formData[input.name];

        if (input.required && (!value || value.toString().trim() === "")) {
            newErrors[input.name] = `${input.label} es obligatorio`;
            return;
        }

        if (
            input.type === "number" &&
            value !== undefined &&
            value !== ""
        ) {
            const numericValue = Number(value);

            if (Number.isNaN(numericValue)) {
            newErrors[input.name] = `${input.label} debe ser un número`;
            return;
            }

            if (
            input.min !== undefined &&
            numericValue < input.min
            ) {
            newErrors[input.name] =
                `${input.label} debe ser mayor o igual a ${input.min}`;
            return;
            }

            if (
            input.max !== undefined &&
            numericValue > input.max
            ) {
            newErrors[input.name] =
                `${input.label} debe ser menor o igual a ${input.max}`;
            }
        }
        });

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
        ...formData,
        [name]: value,
        });

        if (errors[name]) {
        setErrors({
            ...errors,
            [name]: null,
        });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        if (isEditing) {
        const updatedItems = [...items];
        updatedItems[editingIndex] = formData;
        setItems(updatedItems);
        } else {
        setItems([...items, formData]);
        }

        setFormData({});
        setErrors({});
        setEditingIndex(null);
        setShowForm(false);
    };

    const handleEdit = (index) => {
        setFormData(items[index]);
        setErrors({});
        setEditingIndex(index);
        setShowForm(true);
    };

    const handleDelete = (index) => {
        const updatedItems = items.filter(
        (_, itemIndex) => itemIndex !== index
        );

        setItems(updatedItems);

        if (editingIndex === index) {
        setFormData({});
        setErrors({});
        setEditingIndex(null);
        setShowForm(false);
        }
    };

    const handleCancel = () => {
        setFormData({});
        setErrors({});
        setEditingIndex(null);
        setShowForm(false);
    };

    return (
        <div className="medico-page">
        <h1>{title}</h1>

        <button
            className="medico-action"
            onClick={() => {
            setFormData({});
            setErrors({});
            setEditingIndex(null);
            setShowForm(!showForm);
            }}
        >
            {showForm ? "Cancelar" : buttonText}
        </button>

        {showForm && (
            <form onSubmit={handleSubmit} className="medico-form">
            <h2>{isEditing ? "Editar" : buttonText}</h2>

            <div className="medico-form-grid">
                {inputs.map((input) => (
                <div
                    className="medico-form-group"
                    key={input.name}
                >
                    <label>{input.label}</label>

                    <input
                    name={input.name}
                    type={input.type || "text"}
                    placeholder={input.label}
                    value={formData[input.name] || ""}
                    onChange={handleChange}
                    />

                    {errors[input.name] && (
                    <span className="medico-error">
                        {errors[input.name]}
                    </span>
                    )}
                </div>
                ))}
            </div>

            <div className="medico-form-actions">
                <button
                type="submit"
                className="medico-action medico-form-submit"
                >
                {isEditing
                    ? "Guardar cambios"
                    : "Guardar"}
                </button>

                <button
                type="button"
                className="medico-secondary-action"
                onClick={handleCancel}
                >
                Cancelar
                </button>
            </div>
            </form>
        )}

        {items.length === 0 ? (
            <div className="medico-empty">
            <p>
                {emptyMessage ||
                `No hay ${title.toLowerCase()} cargadas. Para poder ver la tabla con casos, usá el botón de agregar.`}
            </p>
            </div>
        ) : (
            <table className="medico-table">
            <thead>
                <tr>
                {columns.map((column) => (
                    <th key={column.key}>
                    {column.label}
                    </th>
                ))}
                <th>Acciones</th>
                </tr>
            </thead>

            <tbody>
                {items.map((item, index) => (
                <tr key={index}>
                    {columns.map((column) => (
                    <td key={column.key}>
                        {item[column.key]}
                    </td>
                    ))}

                    <td>
                    <div className="medico-table-actions">
                        <button
                        type="button"
                        className="medico-edit-button"
                        onClick={() => handleEdit(index)}
                        >
                        Editar
                        </button>

                        <button
                        type="button"
                        className="medico-delete-button"
                        onClick={() => handleDelete(index)}
                        >
                        Eliminar
                        </button>
                    </div>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        )}
        </div>
    );
}