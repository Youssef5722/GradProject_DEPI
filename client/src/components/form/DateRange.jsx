
export default function DateRange({
  startDate = '',
  endDate = '',
  isCurrent = false,
  onChange,
  error = '',
  disabled = false,
}) {
  function handleChange(field, value) {
    onChange?.({
      startDate,
      endDate,
      isCurrent,
      [field]: value,
    });
  }

  function handleCurrentChange(checked) {
    onChange?.({
      startDate,
      endDate: checked ? null : endDate || null,
      isCurrent: checked,
    });
  }

  return (
    <div className="mb-3">
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <label htmlFor="startDate" className="form-label">
            From
          </label>

          <input
            id="startDate"
            type="month"
            className="form-control"
            value={startDate ?? ''}
            onChange={(event) =>
              handleChange('startDate', event.target.value)
            }
            disabled={disabled}
          />
        </div>

        <div className="col-12 col-md-6">
          <label htmlFor="endDate" className="form-label">
            To
          </label>

          <input
            id="endDate"
            type="month"
            className="form-control"
            value={endDate ?? ''}
            onChange={(event) =>
              handleChange('endDate', event.target.value)
            }
            disabled={disabled || isCurrent}
          />
        </div>
      </div>

      <div className="form-check mt-3">
        <input
          id="isCurrent"
          type="checkbox"
          className="form-check-input"
          checked={isCurrent}
          onChange={(event) =>
            handleCurrentChange(event.target.checked)
          }
          disabled={disabled}
        />

        <label htmlFor="isCurrent" className="form-check-label">
          Present
        </label>
      </div>

      {error && (
        <div className="text-danger small mt-2">
          {error}
        </div>
      )}
    </div>
  );
}
