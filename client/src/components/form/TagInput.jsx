import { useState } from 'react';

export default function TagInput({
  label,
  name,
  value = [],
  onChange,
  placeholder = 'Type and press Enter',
  error = '',
  disabled = false,
}) {
  const [inputValue, setInputValue] = useState('');

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.code === 'NumpadEnter') {
      event.preventDefault();
      event.stopPropagation();

      const newTag = inputValue.trim();

      if (!newTag) return;

      const alreadyExists = value.some((tag) => tag.toLowerCase() === newTag.toLowerCase());

      if (alreadyExists) {
        setInputValue('');
        return;
      }

      onChange?.([...value, newTag]);
      setInputValue('');
    }
  }

  function removeTag(tagToRemove) {
    onChange?.(value.filter((tag) => tag !== tagToRemove));
  }

  return (
    <div className="mb-3">
      {label && (
        <label htmlFor={`tag-${name}`} className="form-label">
          {label}
        </label>
      )}

      <input
        id={`tag-${name}`}
        name={name}
        type="text"
        className={`form-control ${error ? 'is-invalid' : ''}`}
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={Boolean(error)}
      />

      {error && <div className="invalid-feedback">{error}</div>}

      <div className="d-flex flex-wrap gap-2 mt-2">
        {value.map((tag) => (
          <span key={tag} className="badge bg-primary d-inline-flex align-items-center gap-2 p-2">
            {tag}

            <button
              type="button"
              className="btn-close btn-close-white"
              aria-label={`Remove ${tag}`}
              onClick={() => removeTag(tag)}
              disabled={disabled}
              style={{
                fontSize: '0.55rem',
              }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
