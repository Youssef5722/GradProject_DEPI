
export const LIST_SECTIONS = [
  'skills',
  'experience',
  'education',
  'projects',
  'certificates',
  'languages',
  'awards',
  'volunteering',
  'interests',
  'links',
];

const PROFILE_FIELDS = [
  'fullName',
  'headline',
  'email',
  'phone',
  'website',
  'availability',
  'location.city',
  'location.country',
];

function normalize(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function getValueAtPath(object, path) {
  return path.split('.').reduce(
    (current, key) => current?.[key],
    object
  );
}

function getDuplicateKey(section, item) {
  switch (section) {
    case 'experience':
      return `${normalize(item.role)}|${normalize(item.company)}`;

    case 'education':
      return `${normalize(item.institution)}|${normalize(item.degree)}`;

    case 'projects':
      return normalize(item.title);

    case 'certificates':
      return `${normalize(item.name)}|${normalize(item.issuer)}`;

    case 'languages':
      return normalize(item.name);

    case 'awards':
      return `${normalize(item.title)}|${normalize(item.issuer)}`;

    case 'volunteering':
      return `${normalize(item.role)}|${normalize(item.organization)}`;

    case 'interests':
      return normalize(item);

    case 'links':
      return `${normalize(item.platform)}|${normalize(item.url)}`;

    default:
      return '';
  }
}

function getSkillDuplicates(existingGroup, incomingGroup) {
  const existingNames = new Set(
    (existingGroup?.items ?? []).map((skill) =>
      normalize(skill.name)
    )
  );

  return (incomingGroup.items ?? []).filter((skill) =>
    existingNames.has(normalize(skill.name))
  );
}

export function buildCvMergePreview(portfolio, cvData) {
  const profileChanges = PROFILE_FIELDS
    .map((field) => {
      const newValue = getValueAtPath(cvData.profile ?? {}, field);

      if (!newValue) return null;

      const oldValue =
        getValueAtPath(portfolio.profile ?? {}, field) ?? '';

      return {
        field,
        oldValue,
        newValue,
        hasConflict: Boolean(String(oldValue).trim()),
      };
    })
    .filter(Boolean);

  const aboutChange = cvData.about?.text
    ? {
        oldValue: portfolio.about?.text ?? '',
        newValue: cvData.about.text,
        hasConflict: Boolean(
          String(portfolio.about?.text ?? '').trim()
        ),
      }
    : null;

  const sections = {};

  for (const section of LIST_SECTIONS) {
    const existingItems = portfolio[section] ?? [];
    const incomingItems = cvData[section] ?? [];

    if (section === 'skills') {
      sections.skills = incomingItems.map((group) => {
        const existingGroup = existingItems.find(
          (item) =>
            normalize(item.category) === normalize(group.category)
        );

        const duplicates = existingGroup
          ? getSkillDuplicates(existingGroup, group)
          : [];

        return {
          item: group,
          existingGroupId: existingGroup?.id ?? null,
          duplicates,
        };
      });

      continue;
    }

    sections[section] = incomingItems.map((item) => ({
      item,
      isDuplicate: existingItems.some(
        (existing) =>
          getDuplicateKey(section, existing) ===
          getDuplicateKey(section, item)
      ),
    }));
  }

  return {
    profileChanges,
    aboutChange,
    sections,
  };
}
