
import { usePortfolio } from '../../../store/usePortfolio.js';
import ListEditor from '../../../components/form/ListEditor.jsx';
import DateRange from '../../../components/form/DateRange.jsx';
import TextArea from '../../../components/form/TextArea.jsx';

const EMPTY_EXPERIENCE = {
  role: '',
  company: '',
  type: 'full-time',
  location: '',
  startDate: '',
  endDate: null,
  isCurrent: false,
  description: '',
  highlights: [],
  techUsed: [],
};

const EMPLOYMENT_TYPES = [
  'full-time',
  'part-time',
  'internship',
  'freelance',
  'contract',
];

export default function ExperienceStep() {
  const { portfolio, addItem, updateItem, removeItem } = usePortfolio();

  const experiences = portfolio?.experience ?? [];

  function handleAdd(value) {
    addItem('experience', value);
  }

  function handleUpdate(id, value) {
    updateItem('experience', id, value);
  }

  return (
    <section>
      <h2 className="h4 mb-2">Work Experience</h2>

      <p className="text-muted">
        Add your jobs, internships, and freelance experience.
      </p>

      <ListEditor
        title="Experience"
        items={experiences}
        initialValue={EMPTY_EXPERIENCE}
        onAdd={handleAdd}
        onUpdate={handleUpdate}
        onDelete={(id) => removeItem('experience', id)}
        getItemTitle={(item) => item.role || 'Untitled Role'}
        emptyMessage="No experience added yet."
        renderItem={(item) => (
          <div>
            <h3 className="h6 mb-1">{item.role}</h3>

            <p className="text-muted mb-1">
              {item.company}
            </p>

            <p className="small mb-1">
              {item.startDate || 'Start date not set'} –{' '}
              {item.isCurrent ? 'Present' : item.endDate || 'Not set'}
            </p>

            {item.description && (
              <p className="mb-0">{item.description}</p>
            )}
          </div>
        )}
        renderForm={({ value, onChange }) => (
          <div>
            <div className="mb-3">
              <label className="form-label">Job Title *</label>

              <input
                className="form-control"
                value={value.role ?? ''}
                onChange={(e) =>
                  onChange({ ...value, role: e.target.value })
                }
                placeholder="e.g. Frontend Developer"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Company *</label>

              <input
                className="form-control"
                value={value.company ?? ''}
                onChange={(e) =>
                  onChange({ ...value, company: e.target.value })
                }
                placeholder="Company name"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Employment Type</label>

              <select
                className="form-select"
                value={value.type ?? 'full-time'}
                onChange={(e) =>
                  onChange({ ...value, type: e.target.value })
                }
              >
                {EMPLOYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Location</label>

              <input
                className="form-control"
                value={value.location ?? ''}
                onChange={(e) =>
                  onChange({ ...value, location: e.target.value })
                }
                placeholder="City, Country"
              />
            </div>

            <DateRange
              startDate={value.startDate ?? ''}
              endDate={value.endDate ?? ''}
              isCurrent={Boolean(value.isCurrent)}
              onChange={(dates) =>
                onChange({
                  ...value,
                  startDate: dates.startDate,
                  endDate: dates.isCurrent
                    ? null
                    : dates.endDate || null,
                  isCurrent: dates.isCurrent,
                })
              }
            />

            <TextArea
              label="Description"
              name="experience-description"
              value={value.description ?? ''}
              onChange={(e) =>
                onChange({
                  ...value,
                  description: e.target.value,
                })
              }
              placeholder="Describe your responsibilities and achievements..."
              rows={4}
            />
          </div>
        )}
      />
    </section>
  );
}
