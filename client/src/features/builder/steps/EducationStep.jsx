
import { usePortfolio } from '../../../store/usePortfolio';
import ListEditor from '../../../components/form/ListEditor';
import TextInput from '../../../components/form/TextInput';
import DateRange from '../../../components/form/DateRange';

const EMPTY_EDUCATION = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startDate: '',
  endDate: null,
  isCurrent: false,
};

function EducationForm({ value, onChange }) {
  const update = (field, fieldValue) => {
    onChange({
      ...value,
      [field]: fieldValue,
    });
  };

  return (
    <div className="education-form">
      <TextInput
        label="Institution"
        value={value.institution || ''}
        onChange={(v) => update('institution', v)}
        placeholder="University or institution name"
      />

      <TextInput
        label="Degree"
        value={value.degree || ''}
        onChange={(v) => update('degree', v)}
        placeholder="Bachelor's Degree"
      />

      <TextInput
        label="Field of Study"
        value={value.fieldOfStudy || ''}
        onChange={(v) => update('fieldOfStudy', v)}
        placeholder="Computer Science"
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
    </div>
  );
}

export default function EducationStep() {
  const {
    portfolio,
    addItem,
    updateItem,
    removeItem,
  } = usePortfolio();

  const education = portfolio?.education || [];

  const handleAdd = (item) => {
    addItem('education', item);
  };

  const handleUpdate = (id, updatedItem) => {
    updateItem('education', id, updatedItem);
  };

  const handleDelete = (id) => {
    removeItem('education', id);
  };

  return (
    <section className="builder-step">
      <h2>Education</h2>
      <p>Add your educational background.</p>

      <ListEditor
        title="Education"
        items={education}
        initialValue={EMPTY_EDUCATION}
        onAdd={handleAdd}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        getItemTitle={(item) =>
          item.institution || 'New Education'
        }
        emptyMessage="No education added yet."
        renderForm={({ value, onChange }) => (
          <EducationForm
            value={value}
            onChange={onChange}
          />
        )}
        renderItem={(item) => (
          <div>
            <strong>{item.degree}</strong>
            <p>{item.institution}</p>
            <p>{item.fieldOfStudy}</p>
          </div>
        )}
      />
    </section>
  );
}
