import "../styles/crudForm.css";

export default function CrudForm({
    title,
    buttonText,
    isEditing,
    inputs,
    formData,
    errors,
    onChange,
    onSubmit,
    onCancel,
}) {
    return (
        <form onSubmit={onSubmit} className="medico-form">
        <h2>{isEditing ? `Editar ${title}` : buttonText}</h2>

        <div className="medico-form-grid">
            {inputs.map((input) => (
            <div className="medico-form-group" key={input.name}>
                <label>{input.label}</label>

                <input
                name={input.name}
                type={input.type || "text"}
                placeholder={input.label}
                value={formData[input.name] || ""}
                onChange={onChange}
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
            <button type="submit" className="medico-action medico-form-submit">
            {isEditing ? "Guardar cambios" : "Guardar"}
            </button>

            <button
            type="button"
            className="medico-secondary-action"
            onClick={onCancel}
            >
            Cancelar
            </button>
        </div>
        </form>
    );
}