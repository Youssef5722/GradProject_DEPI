
import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../store/usePortfolio.js';
import { buildCvMergePreview, LIST_SECTIONS } from '../utils/cvMerge.js';

const sectionNames = {
  skills: 'Skills',
  experience: 'Work Experience',
  education: 'Education',
  projects: 'Projects',
  certificates: 'Certificates',
  languages: 'Languages',
  awards: 'Awards',
  volunteering: 'Volunteering',
  interests: 'Interests',
  links: 'Links',
};

const profileLabels = {
  fullName: 'Full Name',
  headline: 'Headline',
  email: 'Email',
  phone: 'Phone',
  website: 'Website',
  availability: 'Availability',
  'location.city': 'City',
  'location.country': 'Country',
};

function formatLabel(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase());
}

function getItemTitle(section, item) {
  if (typeof item === 'string') return item;

  return (
    item.title ||
    item.name ||
    item.role ||
    item.category ||
    item.institution ||
    item.platform ||
    'Untitled item'
  );
}

function getItemDescription(item) {
  if (typeof item === 'string') return '';

  return [
    item.company,
    item.institution,
    item.degree,
    item.issuer,
    item.organization,
    item.description,
    item.url,
  ]
    .filter(Boolean)
    .join(' • ');
}

function getSkillNames(group) {
  return (group.items ?? [])
    .map((skill) => skill.name)
    .filter(Boolean);
}

function normalize(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function createId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createSlug(fullName) {
  if (typeof fullName !== 'string') return 'developer-portfolio';
  const normalized = fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || 'developer-portfolio';
}

function hasExistingPortfolioData(portfolio) {
  const profile = portfolio?.profile ?? {};
  const hasProfile =
    Boolean(profile.fullName?.trim()) ||
    Boolean(profile.headline?.trim()) ||
    Boolean(profile.email?.trim()) ||
    Boolean(profile.phone?.trim()) ||
    Boolean(profile.website?.trim()) ||
    Boolean(profile.photoUrl?.trim()) ||
    Boolean(profile.availability?.trim()) ||
    Boolean(profile.location?.city?.trim()) ||
    Boolean(profile.location?.country?.trim());

  const hasAbout = Boolean(portfolio?.about?.text?.trim());
  const hasListData = LIST_SECTIONS.some(
    (section) => (portfolio?.[section] ?? []).length > 0
  );

  return hasProfile || hasAbout || hasListData;
}

export default function CvReviewPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const { portfolio, replacePortfolio } = usePortfolio();

  const cvData = location.state?.cvData ?? null;

  const preview = useMemo(() => {
    if (!cvData) return null;

    return buildCvMergePreview(portfolio, cvData);
  }, [portfolio, cvData]);

  const [selectedItems, setSelectedItems] = useState({});
  const [profileChoices, setProfileChoices] = useState({});
  const [aboutChoice, setAboutChoice] = useState(null);
  const [error, setError] = useState('');

  if (!cvData || !preview) {
    return (
      <main className="container py-5">
        <h1>Review Your CV</h1>

        <p className="text-muted">
          No CV data found. Please upload your CV first.
        </p>

        <Link to="/upload-cv" className="btn btn-primary">
          Upload CV
        </Link>
      </main>
    );
  }

  const isSelected = (key, defaultSelected = true) =>
    selectedItems[key] ?? defaultSelected;

  const toggleItem = (key, defaultSelected = true) => {
    setSelectedItems((current) => {
      const currentValue = current[key] ?? defaultSelected;
      return {
        ...current,
        [key]: !currentValue,
      };
    });
  };

  const handleApply = () => {
    try {
      setError('');

      let appliedAny = false;
      const hadExistingData = hasExistingPortfolioData(portfolio);

      const nextProfile = {
        ...portfolio.profile,
        location: { ...(portfolio.profile?.location ?? {}) },
      };
      let nextAbout = { ...portfolio.about };
      let nextSkills = (portfolio.skills ?? []).map((group) => ({
        ...group,
        items: [...(group.items ?? [])],
      }));

      // 1. Merge profile fields without overwriting existing values by default.
      for (const change of preview.profileChanges) {
        const choice =
          profileChoices[change.field] ??
          (change.hasConflict ? 'old' : 'new');

        if (choice !== 'new') continue;

        appliedAny = true;
        if (change.field.startsWith('location.')) {
          const locationField = change.field.split('.')[1];
          nextProfile.location[locationField] = change.newValue;
        } else {
          nextProfile[change.field] = change.newValue;
        }
      }

      // 2. Merge About Me.
      if (preview.aboutChange) {
        const selectedAboutChoice =
          aboutChoice ??
          (preview.aboutChange.hasConflict ? 'old' : 'new');

        if (selectedAboutChoice === 'new') {
          appliedAny = true;
          nextAbout = {
            ...nextAbout,
            text: preview.aboutChange.newValue,
            source: 'manual',
          };
        }
      }

      // 3. Collect skill changes and update each group only once.
      const pendingSkillGroups = new Map();
      const skillEntries = preview.sections.skills ?? [];

      skillEntries.forEach((entry, index) => {
        const key = `skills-${index}`;

        if (!isSelected(key)) return;

        const incomingGroup = entry.item;

        const existingGroup = nextSkills.find(
          (group) => group.id === entry.existingGroupId
        );

        const categoryKey = normalize(incomingGroup.category);

        const groupKey = existingGroup
          ? `existing:${existingGroup.id}`
          : `new:${categoryKey}`;

        if (!pendingSkillGroups.has(groupKey)) {
          pendingSkillGroups.set(groupKey, {
            existingId: existingGroup?.id ?? null,

            group: existingGroup
              ? {
                  ...existingGroup,
                  items: [...(existingGroup.items ?? [])],
                }
              : {
                  ...incomingGroup,
                  id:
                    typeof incomingGroup.id === 'string' && incomingGroup.id
                      ? incomingGroup.id
                      : createId(),
                  items: [],
                },

            skillNames: new Set(
              (existingGroup?.items ?? []).map((skill) =>
                normalize(skill.name)
              )
            ),
          });
        }

        const pending = pendingSkillGroups.get(groupKey);

        for (const skill of incomingGroup.items ?? []) {
          const skillName = normalize(skill.name);

          if (!skillName || pending.skillNames.has(skillName)) {
            continue;
          }

          pending.skillNames.add(skillName);
          pending.group.items.push({
            ...skill,
            id: typeof skill?.id === 'string' && skill.id ? skill.id : createId(),
          });
        }
      });

      // Apply each skill group once.
      for (const pending of pendingSkillGroups.values()) {
        if (pending.group.items.length === 0) continue;

        appliedAny = true;
        if (pending.existingId) {
          nextSkills = nextSkills.map((group) =>
            group.id === pending.existingId
              ? { ...group, items: pending.group.items }
              : group
          );
        } else {
          nextSkills.push(pending.group);
        }
      }

      // 4. Merge the remaining list sections.
      const nextSections = {};
      for (const section of LIST_SECTIONS) {
        if (section === 'skills') continue;

        const existingItems = [...(portfolio[section] ?? [])];
        const entries = preview.sections[section] ?? [];

        entries.forEach((entry, index) => {
          const key = `${section}-${index}`;

          if (!isSelected(key, !entry.isDuplicate)) return;

          appliedAny = true;
          if (section === 'interests') {
            existingItems.push(entry.item);
          } else {
            existingItems.push({
              ...entry.item,
              id:
                typeof entry.item?.id === 'string' && entry.item.id
                  ? entry.item.id
                  : createId(),
            });
          }
        });

        nextSections[section] = existingItems;
      }

      if (appliedAny) {
        const nextDataSource =
          hadExistingData || portfolio.meta?.dataSource === 'mixed'
            ? 'mixed'
            : 'cv';

        replacePortfolio({
          ...portfolio,
          meta: {
            ...portfolio.meta,
            dataSource: nextDataSource,
            slug: createSlug(nextProfile.fullName),
          },
          profile: nextProfile,
          about: nextAbout,
          skills: nextSkills,
          ...nextSections,
        });
      }

      navigate('/templates');
    } catch (err) {
      setError(err.message || 'Could not save your CV data.');
    }
  };

  return (
    <main className="container py-5">
      <div className="mb-4">
        <h1>Review Your CV</h1>

        <p className="text-muted">
          Select the information you want to add to your portfolio.
        </p>
      </div>

      {/* Personal Information */}
      {preview.profileChanges.length > 0 && (
        <section className="card shadow-sm p-4 mb-4">
          <h3 className="mb-3">Personal Information</h3>

          {preview.profileChanges.map((change) => {
            const choice =
              profileChoices[change.field] ??
              (change.hasConflict ? 'old' : 'new');

            return (
              <div
                className="border rounded p-3 mb-3"
                key={change.field}
              >
                <h6>
                  {profileLabels[change.field] ||
                    formatLabel(change.field)}
                </h6>

                {change.hasConflict ? (
                  <>
                    <div className="form-check mb-2">
                      <input
                        className="form-check-input"
                        type="radio"
                        name={change.field}
                        checked={choice === 'old'}
                        onChange={() =>
                          setProfileChoices((current) => ({
                            ...current,
                            [change.field]: 'old',
                          }))
                        }
                      />

                      <label className="form-check-label">
                        Keep existing: {change.oldValue}
                      </label>
                    </div>

                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name={change.field}
                        checked={choice === 'new'}
                        onChange={() =>
                          setProfileChoices((current) => ({
                            ...current,
                            [change.field]: 'new',
                          }))
                        }
                      />

                      <label className="form-check-label">
                        Use CV data: {change.newValue}
                      </label>
                    </div>
                  </>
                ) : (
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={choice === 'new'}
                      onChange={() =>
                        setProfileChoices((current) => ({
                          ...current,
                          [change.field]:
                            choice === 'new' ? 'old' : 'new',
                        }))
                      }
                    />

                    <label className="form-check-label">
                      {change.newValue}
                    </label>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* About Me */}
      {preview.aboutChange && (
        <section className="card shadow-sm p-4 mb-4">
          <h3 className="mb-3">About Me</h3>

          {preview.aboutChange.hasConflict ? (
            <>
              <div className="form-check mb-2">
                <input
                  className="form-check-input"
                  type="radio"
                  name="about"
                  checked={(aboutChoice ?? 'old') === 'old'}
                  onChange={() => setAboutChoice('old')}
                />

                <label className="form-check-label">
                  Keep existing summary
                </label>
              </div>

              <p className="text-muted">
                {preview.aboutChange.oldValue}
              </p>

              <div className="form-check mb-2">
                <input
                  className="form-check-input"
                  type="radio"
                  name="about"
                  checked={(aboutChoice ?? 'old') === 'new'}
                  onChange={() => setAboutChoice('new')}
                />

                <label className="form-check-label">
                  Replace with CV summary
                </label>
              </div>
            </>
          ) : (
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                id="include-cv-about"
                checked={(aboutChoice ?? 'new') === 'new'}
                onChange={(event) =>
                  setAboutChoice(
                    event.target.checked ? 'new' : 'old'
                  )
                }
              />

              <label
                className="form-check-label"
                htmlFor="include-cv-about"
              >
                Add this summary to my portfolio
              </label>
            </div>
          )}

          <div className="border rounded p-3">
            <p className="mb-0">
              {preview.aboutChange.newValue}
            </p>
          </div>
        </section>
      )}

      {/* List Sections */}
      {LIST_SECTIONS.map((section) => {
        const entries = preview.sections[section] ?? [];

        if (entries.length === 0) return null;

        return (
          <section
            className="card shadow-sm p-4 mb-4"
            key={section}
          >
            <h3 className="mb-3">
              {sectionNames[section] || formatLabel(section)}
            </h3>

            {entries.map((entry, index) => {
              const key = `${section}-${index}`;
              const item = entry.item;

              const duplicate =
                section === 'skills'
                  ? entry.duplicates.length > 0
                  : entry.isDuplicate;

              const defaultSelected =
                section === 'skills' ? true : !entry.isDuplicate;

              return (
                <div
                  className="border rounded p-3 mb-3"
                  key={key}
                >
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={isSelected(key, defaultSelected)}
                      onChange={() => toggleItem(key, defaultSelected)}
                    />

                    <label className="form-check-label fw-semibold">
                      {getItemTitle(section, item)}
                    </label>
                  </div>

                  {section === 'skills' ? (
                    <p className="text-muted small mt-2 mb-0">
                      {getSkillNames(item).join(', ')}
                    </p>
                  ) : (
                    <p className="text-muted small mt-2 mb-0">
                      {getItemDescription(item)}
                    </p>
                  )}

                  {duplicate && (
                    <div className="alert alert-warning mt-3 mb-0">
                      Similar information already exists.

                      {section === 'skills' &&
                        ` ${entry.duplicates.length} skill(s) will not be added again.`}

                      {section !== 'skills' &&
                        ' Unchecked by default to avoid duplication — select it if you still want to add it.'}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        );
      })}

      {/* Error */}
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="d-flex gap-3 flex-wrap">
        <Link
          to="/upload-cv"
          className="btn btn-outline-secondary"
        >
          Back
        </Link>

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleApply}
        >
          Add selected to my portfolio
        </button>
      </div>
    </main>
  );
}
