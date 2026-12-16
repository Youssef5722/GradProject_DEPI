
import { useState } from 'react';
import { usePortfolio } from '../../../store/usePortfolio';
import TagInput from '../../../components/form/TagInput';

export default function SkillsStep() {
  const { portfolio, addItem, updateItem } = usePortfolio();
  const [category, setCategory] = useState('');

  const skills = portfolio?.skills ?? [];

  function addCategory() {
    const name = category.trim();

    if (!name) return;

    const exists = skills.some(
      (group) => group.category.toLowerCase() === name.toLowerCase()
    );

    if (exists) return;

    addItem('skills', {
      category: name,
      items: [],
    });

    setCategory('');
  }

  function updateSkills(group, names) {
    const items = names.map((name) => {
      const existing = group.items?.find(
        (item) => item.name === name
      );

      return existing ?? { name };
    });

    updateItem('skills', group.id, { items });
  }

  return (
    <section>
      <h2 className="h4 mb-2">Your Skills</h2>
      <p className="text-muted">
        Add your skills and organize them into categories.
      </p>

      <div className="d-flex gap-2 mb-4">
        <input
          className="form-control"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder="Category name (e.g. Frontend)"
        />

        <button
          type="button"
          className="btn btn-primary text-nowrap"
          onClick={addCategory}
          disabled={!category.trim()}
        >
          Add Category
        </button>
      </div>

      {skills.length === 0 && (
        <p className="text-muted border rounded p-3">
          No skill categories added yet.
        </p>
      )}

      {skills.map((group) => (
        <div key={group.id} className="border rounded p-3 mb-3">
          <h3 className="h6 mb-3">{group.category}</h3>

          <TagInput
            label="Skills"
            name={`skills-${group.id}`}
            value={(group.items ?? []).map((item) => item.name)}
            onChange={(names) => updateSkills(group, names)}
            placeholder="Type a skill and press Enter"
          />
        </div>
      ))}
    </section>
  );
}
