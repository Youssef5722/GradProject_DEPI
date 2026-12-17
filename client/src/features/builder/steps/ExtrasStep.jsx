
import { usePortfolio } from '../../../store/usePortfolio';
import ListEditor from '../../../components/form/ListEditor';
import TextInput from '../../../components/form/TextInput';
import TextArea from '../../../components/form/TextArea';
import DateRange from '../../../components/form/DateRange';
import TagInput from '../../../components/form/TagInput';

const LINK_PLATFORMS = [
  'github',
  'linkedin',
  'twitter',
  'behance',
  'dribbble',
  'website',
  'other',
];

function Field({ label, value, onChange, placeholder }) {
  return (
    <TextInput
      label={label}
      value={value || ''}
      onChange={onChange}
      placeholder={placeholder || ''}
    />
  );
}

function CertificationForm({ value, onChange }) {
  const update = (field, fieldValue) => {
    onChange({ ...value, [field]: fieldValue });
  };

  return (
    <>
      <Field
        label="Certificate Name"
        value={value.name}
        onChange={(v) => update('name', v)}
      />
      <Field
        label="Issuer"
        value={value.issuer}
        onChange={(v) => update('issuer', v)}
      />
      <Field
        label="Issue Date"
        value={value.issueDate}
        onChange={(v) => update('issueDate', v)}
        placeholder="YYYY-MM"
      />
      <Field
        label="Expiry Date"
        value={value.expiryDate}
        onChange={(v) => update('expiryDate', v)}
        placeholder="YYYY-MM"
      />
      <Field
        label="Credential URL"
        value={value.credentialUrl}
        onChange={(v) => update('credentialUrl', v)}
      />
    </>
  );
}

const LANGUAGE_PROFICIENCIES = [
  { value: 'basic', label: 'Basic' },
  { value: 'conversational', label: 'Conversational' },
  { value: 'fluent', label: 'Fluent' },
  { value: 'native', label: 'Native' },
];

function LanguageForm({ value, onChange }) {
  function handleProficiencyChange(proficiency) {
    const next = { ...value };
    if (proficiency) {
      next.proficiency = proficiency;
    } else {
      delete next.proficiency;
    }
    onChange(next);
  }

  return (
    <>
      <Field
        label="Language"
        value={value.name}
        onChange={(v) => onChange({ ...value, name: v })}
        placeholder="English"
      />
      <div className="mb-3">
        <label htmlFor="language-proficiency" className="form-label">
          Proficiency
        </label>
        <select
          id="language-proficiency"
          className="form-select"
          value={value.proficiency || ''}
          onChange={(event) => handleProficiencyChange(event.target.value)}
        >
          <option value="">Select proficiency (optional)</option>
          {LANGUAGE_PROFICIENCIES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}

function AwardForm({ value, onChange }) {
  const update = (field, fieldValue) => {
    onChange({ ...value, [field]: fieldValue });
  };

  return (
    <>
      <Field
        label="Award Title"
        value={value.title}
        onChange={(v) => update('title', v)}
      />
      <Field
        label="Issuer"
        value={value.issuer}
        onChange={(v) => update('issuer', v)}
      />
      <Field
        label="Date"
        value={value.date}
        onChange={(v) => update('date', v)}
        placeholder="YYYY-MM"
      />
      <TextArea
        label="Description"
        value={value.description || ''}
        onChange={(v) => update('description', v)}
        placeholder="Describe this award..."
      />
    </>
  );
}

function VolunteeringForm({ value, onChange }) {
  const update = (field, fieldValue) => {
    onChange({ ...value, [field]: fieldValue });
  };

  return (
    <>
      <Field
        label="Role"
        value={value.role}
        onChange={(v) => update('role', v)}
      />
      <Field
        label="Organization"
        value={value.organization}
        onChange={(v) => update('organization', v)}
      />

      <DateRange
        startDate={value.startDate || ''}
        endDate={value.endDate ?? ''}
        isCurrent={Boolean(value.isCurrent)}
        onChange={(dates) =>
          onChange({
            ...value,
            startDate: dates.startDate,
            endDate: dates.isCurrent ? null : dates.endDate || null,
            isCurrent: dates.isCurrent,
          })
        }
      />

      <TextArea
        label="Description"
        value={value.description || ''}
        onChange={(v) => update('description', v)}
        placeholder="Describe your volunteering experience..."
      />
    </>
  );
}

function LinkForm({ value, onChange }) {
  const update = (field, fieldValue) => {
    onChange({ ...value, [field]: fieldValue });
  };

  return (
    <>
      <div className="mb-3">
        <label htmlFor="extra-link-platform" className="form-label">
          Platform
        </label>
        <select
          id="extra-link-platform"
          className="form-select"
          value={value.platform || 'github'}
          onChange={(event) => update('platform', event.target.value)}
        >
          {LINK_PLATFORMS.map((platform) => (
            <option key={platform} value={platform}>
              {platform.charAt(0).toUpperCase() + platform.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <TextInput
        name="extra-link-label"
        label={value.platform === 'other' ? 'Label *' : 'Label (optional)'}
        value={value.label || ''}
        onChange={(v) => update('label', v)}
        placeholder="e.g. Portfolio Blog"
        required={value.platform === 'other'}
      />

      <TextInput
        name="extra-link-url"
        label="URL"
        type="url"
        value={value.url || ''}
        onChange={(v) => update('url', v)}
        placeholder="https://example.com"
        required
      />
    </>
  );
}

const EXTRA_SECTIONS = [
  {
    key: 'certificates',
    title: 'Certifications',
    emptyMessage: 'No certifications added yet.',
    initialValue: {
      name: '',
      issuer: '',
      issueDate: '',
      expiryDate: '',
      credentialUrl: '',
    },
    getTitle: (item) => item.name || 'New Certification',
    renderItem: (item) => (
      <>
        <strong>{item.name}</strong>
        <p>{item.issuer}</p>
      </>
    ),
    Form: CertificationForm,
  },
  {
    key: 'languages',
    title: 'Languages',
    emptyMessage: 'No languages added yet.',
    initialValue: {
      name: '',
    },
    getTitle: (item) => item.name || 'New Language',
    renderItem: (item) => (
      <>
        <strong>{item.name}</strong>
        <p>{item.proficiency}</p>
      </>
    ),
    Form: LanguageForm,
  },
  {
    key: 'awards',
    title: 'Awards',
    emptyMessage: 'No awards added yet.',
    initialValue: {
      title: '',
      issuer: '',
      date: '',
      description: '',
    },
    getTitle: (item) => item.title || 'New Award',
    renderItem: (item) => (
      <>
        <strong>{item.title}</strong>
        <p>{item.issuer}</p>
      </>
    ),
    Form: AwardForm,
  },
  {
    key: 'volunteering',
    title: 'Volunteering',
    emptyMessage: 'No volunteering experiences added yet.',
    initialValue: {
      role: '',
      organization: '',
      startDate: '',
      endDate: null,
      isCurrent: false,
      description: '',
    },
    getTitle: (item) => item.role || 'New Experience',
    renderItem: (item) => (
      <>
        <strong>{item.role}</strong>
        <p>{item.organization}</p>
      </>
    ),
    Form: VolunteeringForm,
  },
  {
    key: 'links',
    title: 'Links',
    emptyMessage: 'No links added yet.',
    initialValue: {
      platform: 'github',
      label: '',
      url: '',
    },
    getTitle: (item) => item.label || item.platform || 'New Link',
    renderItem: (item) => (
      <>
        <strong>{item.label || item.platform}</strong>
        <p>{item.url}</p>
      </>
    ),
    Form: LinkForm,
  },
];

function ExtraSection({ section, portfolio, addItem, updateItem, removeItem }) {
  const items = portfolio?.[section.key] || [];
  const Form = section.Form;

  return (
    <details className="extras-section">
      <summary>{section.title}</summary>

      <ListEditor
        title={section.title}
        items={items}
        initialValue={section.initialValue}
        onAdd={(item) => addItem(section.key, item)}
        onUpdate={(id, item) => updateItem(section.key, id, item)}
        onDelete={(id) => removeItem(section.key, id)}
        getItemTitle={section.getTitle}
        emptyMessage={section.emptyMessage}
        renderForm={({ value, onChange }) => (
          <Form value={value} onChange={onChange} />
        )}
        renderItem={section.renderItem}
      />
    </details>
  );
}

export default function ExtrasStep() {
  const {
    portfolio,
    updateSection,
    addItem,
    updateItem,
    removeItem,
  } = usePortfolio();

  return (
    <section className="builder-step">
      <h2>Extras</h2>
      <p>Add any additional information to your portfolio.</p>

      <div className="extras-list">
        {EXTRA_SECTIONS.map((section) => (
          <ExtraSection
            key={section.key}
            section={section}
            portfolio={portfolio}
            addItem={addItem}
            updateItem={updateItem}
            removeItem={removeItem}
          />
        ))}

        <details className="extras-section">
          <summary>Interests</summary>
          <div className="mt-3">
            <TagInput
              label="Hobbies & Interests"
              name="extras-interests"
              value={portfolio?.interests ?? []}
              onChange={(items) => updateSection('interests', items)}
              placeholder="Type an interest and press Enter"
            />
          </div>
        </details>
      </div>
    </section>
  );
}
