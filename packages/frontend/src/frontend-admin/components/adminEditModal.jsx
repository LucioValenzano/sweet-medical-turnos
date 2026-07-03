import { useEffect, useState } from "react";
import AlertNotification from "../../components/alertNotification";

export default function AdminEditModal({
  open,
  title,
  fields,
  initialValues,
  confirmFields = [],
  onClose,
  onSave,
  onValuesChange,
}) {
  const [values, setValues] = useState(initialValues || {});
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (open) {
      setValues(initialValues || {});
      setSubmitError("");
    }
  }, [open, initialValues]);

  if (!open) {
    return null;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    const field = fields.find((item) => item.name === name);
    const nextValue = field?.numericOnly ? value.replace(/\D/g, "") : value;

    setValues((prev) => {
      const next = { ...prev, [name]: nextValue };

      if (name === "obraSocialId") {
        next.planId = "";
      }

      onValuesChange?.(name, nextValue, next);
      return next;
    });
  }

  function confirmCriticalChanges() {
    for (const field of confirmFields) {
      const original = initialValues?.[field.name];
      const actual = values[field.name];

      if (String(original ?? "") !== String(actual ?? "")) {
        const confirmed = window.confirm(field.message);
        if (!confirmed) {
          return false;
        }
      }
    }

    if (values.password?.trim()) {
      const confirmed = window.confirm(
        "¿Confirmás el reinicio de la contraseña de acceso de esta cuenta?",
      );
      if (!confirmed) {
        return false;
      }
    }

    return true;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    if (!confirmCriticalChanges()) {
      return;
    }

    try {
      await onSave(values);
    } catch (error) {
      setSubmitError(error?.message || "No se pudo guardar");
    }
  }

  return (
    <div className="admin-modal-overlay" onClick={onClose} role="presentation">
      <AlertNotification type="error" message={submitError} />
      <div
        className="admin-modal admin-modal-wide"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
      >
        <h2 id="admin-modal-title">{title}</h2>

        <form className="admin-form admin-modal-form" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <label key={field.name} className="admin-field" htmlFor={`admin-field-${field.name}`}>
              <span>{field.label}</span>
              {field.hint ? <small className="admin-field-hint">{field.hint}</small> : null}
              {field.type === "select" ? (
                <select
                  id={`admin-field-${field.name}`}
                  name={field.name}
                  value={values[field.name] ?? ""}
                  onChange={handleChange}
                  required={field.required !== false}
                  aria-required={field.required !== false}
                >
                  <option value="">Seleccionar...</option>
                  {(field.options ?? []).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  id={`admin-field-${field.name}`}
                  name={field.name}
                  value={values[field.name] ?? ""}
                  onChange={handleChange}
                  required={field.required !== false}
                  aria-required={field.required !== false}
                  placeholder={field.placeholder}
                  rows={field.rows ?? 5}
                />
              ) : (
                <input
                  id={`admin-field-${field.name}`}
                  type={field.type || "text"}
                  name={field.name}
                  value={values[field.name] ?? ""}
                  onChange={handleChange}
                  required={field.required !== false && field.type !== "password"}
                  aria-required={field.required !== false && field.type !== "password"}
                  placeholder={field.placeholder}
                  minLength={field.minLength}
                  pattern={field.pattern}
                  inputMode={field.inputMode}
                  title={field.title}
                />
              )}
            </label>
          ))}

          <div className="admin-modal-actions">
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={onClose}
              aria-label="Cancelar edición"
              title="Cancelar edición"
            >
              Cancelar
            </button>
            <button type="submit" aria-label="Guardar cambios" title="Guardar cambios">
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
