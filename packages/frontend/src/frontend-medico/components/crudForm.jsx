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
        {inputs.map((input) => {
          const fieldId = `field-${input.name}`;
          const errorId = `${fieldId}-error`;

          return (
            <div className="medico-form-group" key={input.name}>
              <label htmlFor={fieldId}>{input.label}</label>

              {input.type === "select" ? (
                <select
                  id={fieldId}
                  name={input.name}
                  value={formData[input.name] || ""}
                  onChange={onChange}
                  disabled={isEditing && input.disabledOnEdit}
                  aria-required={Boolean(input.required)}
                  aria-invalid={Boolean(errors[input.name])}
                  aria-describedby={errors[input.name] ? errorId : undefined}
                >
                  <option value="">Seleccionar {input.label}</option>

                  {input.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={fieldId}
                  type={input.type}
                  name={input.name}
                  value={formData[input.name] || ""}
                  onChange={onChange}
                  placeholder={input.label}
                  disabled={isEditing && input.disabledOnEdit}
                  aria-required={Boolean(input.required)}
                  aria-invalid={Boolean(errors[input.name])}
                  aria-describedby={errors[input.name] ? errorId : undefined}
                />
              )}

              {errors[input.name] && (
                <p id={errorId} className="medico-error">
                  {errors[input.name]}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="medico-form-actions">
        <button type="submit" className="medico-form-submit" aria-label={isEditing ? "Guardar cambios" : "Guardar registro"}>
          {isEditing ? "Guardar cambios" : "Guardar"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="medico-form-cancel"
          aria-label="Cancelar edición"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
