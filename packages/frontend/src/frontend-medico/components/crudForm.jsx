import "../styles/components/crudForm.css";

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
    <form className="medico-form" onSubmit={onSubmit}>
      <h2>{isEditing ? `Editar ${title}` : buttonText}</h2>

      <div className="medico-form-grid">
        {inputs.map((input) => (
          <div className="medico-form-group" key={input.name}>
            <label>{input.label}</label>

            {input.type === "select" ? (
              <select
                name={input.name}
                value={formData[input.name] || ""}
                onChange={onChange}
                disabled={isEditing && input.disabledOnEdit}
              >
                <option value="">
                  Seleccionar {input.label}
                </option>

                {input.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={input.type}
                name={input.name}
                value={formData[input.name] || ""}
                onChange={onChange}
                placeholder={input.label}
                disabled={isEditing && input.disabledOnEdit}
              />
            )}

            {errors[input.name] && (
              <p className="medico-error">{errors[input.name]}</p>
            )}
          </div>
        ))}
      </div>

      <div className="medico-form-actions">
        <button type="submit" className="medico-form-submit">
          {isEditing ? "Guardar cambios" : "Guardar"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="medico-form-cancel"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}