
export default function TextInput({
  label,
  value = '',
  onChange,
  placeholder = '',
  type = 'text',
  name,
  error = '',
  onBlur,
  required = false,
}) {
  return (
    <div className="form-field">
      {label && (
        <label htmlFor={name}>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={(event) => onChange?.(event.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error && name ? `${name}-error` : undefined}
      />

      {error && (
        <small
          id={name ? `${name}-error` : undefined}
          className="form-error"
          role="alert"
        >
          {error}
        </small>
      )}
    </div>
  );
}
