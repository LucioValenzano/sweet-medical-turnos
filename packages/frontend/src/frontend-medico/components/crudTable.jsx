import { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import CrudForm from "./crudForm";
import CrudDataTable from "./crudDataTable";
import LoadingSpinner from "./loadingSpinner";
import AlertNotification from "../../components/alertNotification";

import "../styles/pages/medico.css";
import "../styles/components/crudTable.css";

import AddIcon from "@mui/icons-material/Add";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";

export default function CrudTable({
    title,
    subtitle,
    buttonText,
    emptyMessage,
    columns,
    inputs,
    initialData = [],
    service,
    showCreateButton = true,
    showActions = true,
    mapa = false,
    statsIcon: StatsIcon = MedicalServicesIcon,
}) {
    const [items, setItems] = useState(initialData);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({});
    const [editingIndex, setEditingIndex] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState("");

    const [alert, setAlert] = useState({
        type: "",
        message: "",
    });

    const isEditing = editingIndex !== null;

    const showAlert = (type, message) => {
        setAlert({ type, message });

        setTimeout(() => {
        setAlert({
            type: "",
            message: "",
        });
        }, 3000);
    };

    useEffect(() => {
        if (!service) return;

        const cargarDatos = async () => {
        try {
            setLoading(true);

            const data = await service.obtener();

            setItems(data);
        } catch (error) {
            setServerError(error.message);
            showAlert("error", error.message);
        } finally {
            setLoading(false);
        }
        };

        cargarDatos();
    }, [service]);

    useEffect(() => {
        if (!serverError) return;

        const timer = setTimeout(() => {
        setServerError("");
        }, 5000);

        return () => clearTimeout(timer);
    }, [serverError]);

    const resetForm = () => {
        setFormData({});
        setErrors({});
        setEditingIndex(null);
    };

    const validateForm = () => {
        if (!inputs.length) return true;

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

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
        setServerError("");

        if (service) {
            if (isEditing) {
            const itemId = items[editingIndex].id;

            const data = await service.actualizar(
                itemId,
                formData,
                items
            );

            setItems(data);

            showAlert(
                "success",
                "Registro actualizado correctamente."
            );
            } else {
            const data = await service.crear(formData);

            setItems(data);

            showAlert(
                "success",
                "Registro creado correctamente."
            );
            }
        } else {
            if (isEditing) {
            const updatedItems = [...items];

            updatedItems[editingIndex] = formData;

            setItems(updatedItems);

            showAlert(
                "success",
                "Registro actualizado correctamente."
            );
            } else {
            setItems([...items, formData]);

            showAlert(
                "success",
                "Registro creado correctamente."
            );
            }
        }

        resetForm();
        setShowForm(false);
        } catch (error) {
        showAlert("error", error.message);
        }
    };

    const handleEdit = (index) => {
        setFormData(items[index]);
        setErrors({});
        setEditingIndex(index);
        setShowForm(true);
    };

    const handleDelete = async (index) => {
        try {
        setServerError("");

        if (service) {
            const itemId = items[index].id;

            const data = await service.eliminar(
            itemId,
            items
            );

            setItems(data);
        } else {
            setItems(
            items.filter(
                (_, itemIndex) => itemIndex !== index
            )
            );
        }

        if (editingIndex === index) {
            resetForm();
            setShowForm(false);
        }

        showAlert(
            "success",
            "Registro eliminado correctamente."
        );
        } catch (error) {
        showAlert("error", error.message);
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

    if (loading) {
        return (
        <div className="medico-page">
            <h1 className="page-title">{title}</h1>
            <LoadingSpinner />
        </div>
        );
    }

    return (
        <>
        <AlertNotification
            type={alert.type}
            message={alert.message}
        />

        <div className="card-container">
            <div className="medico-page">
            <div className="crud-page-header">
                <div className="crud-page-header-top">
                <h1 className="page-title">{title}</h1>

                {showCreateButton && (
                    <div className="crud-page-header-actions">
                    <Button
                        variant="contained"
                        className="medico-action"
                        onClick={handleToggleForm}
                        startIcon={
                        !showForm && (
                            <AddIcon className="icon-button-add" />
                        )
                        }
                        sx={{
                        backgroundColor:
                            "var(--color-primary)",
                        }}
                        aria-label={showForm ? "Cancelar formulario" : buttonText}
                        title={showForm ? "Cancelar formulario" : buttonText}
                    >
                        {showForm ? "Cancelar" : buttonText}
                    </Button>
                    </div>
                )}
                </div>

                <div className="crud-page-header-copy">
                <p className="page-subtitle">
                    {subtitle}
                </p>
                </div>
            </div>

            <div className="stats-card">
                <div className="stats-icon">
                <StatsIcon />
                </div>

                <div className="stats-content">
                <span className="stats-title">
                    {title} registradas
                </span>

                <span className="stats-value">
                    {items.length}
                </span>
                </div>
            </div>

            {showForm && inputs.length > 0 && (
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
                showActions={showActions}
                mapa={mapa}
                tableLabel={`Tabla de ${title.toLowerCase()}`}
                />
            )}
            </div>
        </div>
        </>
    );
}
