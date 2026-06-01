import { useState } from "react";
import CrudForm from "./crudForm";
import CrudDataTable from "./crudDataTable";
import "../styles/medico.css";
import "../styles/crudTable.css";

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

    const resetForm = () => {
        setFormData({});
        setErrors({});
        setEditingIndex(null);
    };

    const validateForm = () => {
        const newErrors = {};

        inputs.forEach((input) => {
        const value = formData[input.name];

        if (input.required && (!value || value.toString().trim() === "")) {
            newErrors[input.name] = `${input.label} es obligatorio`;
            return;
        }

        if (input.type === "number" && value !== undefined && value !== "") {
            const numericValue = Number(value);

            if (Number.isNaN(numericValue)) {
            newErrors[input.name] = `${input.label} debe ser un número`;
            return;
            }

            if (input.min !== undefined && numericValue < input.min) {
            newErrors[input.name] =
                `${input.label} debe ser mayor o igual a ${input.min}`;
            return;
            }

            if (input.max !== undefined && numericValue > input.max) {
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

        resetForm();
        setShowForm(false);
    };

    const handleEdit = (index) => {
        setFormData(items[index]);
        setErrors({});
        setEditingIndex(index);
        setShowForm(true);
    };

    const handleDelete = (index) => {
        setItems(items.filter((_, itemIndex) => itemIndex !== index));

        if (editingIndex === index) {
        resetForm();
        setShowForm(false);
        }
    };

    const handleCancel = () => {
        resetForm();
        setShowForm(false);
    };

    const handleToggleForm = () => {
        resetForm();
        setShowForm(!showForm);
    };

    return (
        <div className="medico-page">
        <h1>{title}</h1>

        <button className="medico-action" onClick={handleToggleForm}>
            {showForm ? "Cancelar" : buttonText}
        </button>

        {showForm && (
            <CrudForm
            title={title}
            buttonText={buttonText}
            isEditing={isEditing}
            inputs={inputs}
            formData={formData}
            errors={errors}
            onChange={handleChange}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            />
        )}

        {items.length === 0 ? (
            <div className="medico-empty">
            <p>
                {emptyMessage ||
                `No hay ${title.toLowerCase()} cargadas. Para poder ver la tabla con casos, usá el botón de agregar.`}
            </p>
            </div>
        ) : (
            <CrudDataTable
            columns={columns}
            items={items}
            onEdit={handleEdit}
            onDelete={handleDelete}
            />
        )}
        </div>
    );
}