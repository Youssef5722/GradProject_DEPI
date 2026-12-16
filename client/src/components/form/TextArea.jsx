
export default function TextArea({
  label,
  name,
  value = '',
  onChange,
  onBlur,
  placeholder = '',
  error = '',
  rows = 4,
  maxLength,
  required = false,
  disabled = false,
}) {
  const inputId = `textarea-${name}`;
  const currentLength = value.length;

  return (
    <div className="mb-3">
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="text-danger ms-1">*</span>}
        </label>
      )}

      <textarea
        id={inputId}
        name={name}
        rows={rows}
        maxLength={maxLength}
        className={`form-control ${error ? 'is-invalid' : ''}`}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={[
          error ? `${inputId}-error` : null,
          maxLength ? `${inputId}-counter` : null,
        ].filter(Boolean).join(' ') || undefined}
      />

      <div className="d-flex justify-content-between mt-1">
        <div>
          {error && (
            <div id={`${inputId}-error`} className="text-danger small">
              {error}
            </div>
          )}
        </div>

        {maxLength && (
          <small
            id={`${inputId}-counter`}
            className="text-muted"
          >
            {currentLength}/{maxLength}
          </small>
        )}
      </div>
    </div>
  );
}
