import { AppError } from '../utils/AppError.js';
import { ABOUT_TONES } from '../utils/cvSchemaValidator.js';

export const ALLOWED_TONES = ABOUT_TONES;

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readOptionalString(value, fieldName, maxLength) {
  if (value === undefined) return '';
  if (typeof value !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', `${fieldName} must be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName} must be at most ${maxLength} characters.`
    );
  }
  return trimmed;
}

function readOptionalStringArray(value, fieldName, { maxItems, maxItemLength }) {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    throw new AppError(400, 'VALIDATION_ERROR', `${fieldName} must be an array of strings.`);
  }
  if (value.length > maxItems) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `${fieldName} must contain at most ${maxItems} items.`
    );
  }

  return value
    .map((item, idx) => {
      if (typeof item !== 'string') {
        throw new AppError(400, 'VALIDATION_ERROR', `${fieldName}[${idx}] must be a string.`);
      }
      const trimmed = item.trim();
      if (trimmed.length > maxItemLength) {
        throw new AppError(
          400,
          'VALIDATION_ERROR',
          `${fieldName}[${idx}] must be at most ${maxItemLength} characters.`
        );
      }
      return trimmed;
    })
    .filter(Boolean);
}

function parseTone(tone, { required }) {
  if (tone === undefined || tone === '') {
    if (required) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        `Tone must be one of: ${ALLOWED_TONES.join(', ')}.`
      );
    }
    return undefined;
  }

  if (typeof tone !== 'string' || !ALLOWED_TONES.includes(tone)) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `Tone must be one of: ${ALLOWED_TONES.join(', ')}.`
    );
  }
  return tone;
}

function parseSkills(skills) {
  if (skills === undefined) return [];
  if (!Array.isArray(skills)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'skills must be an array.');
  }
  if (skills.length > 20) {
    throw new AppError(400, 'VALIDATION_ERROR', 'skills must contain at most 20 groups.');
  }

  let totalItems = 0;
  return skills.map((group, idx) => {
    if (!isPlainObject(group)) {
      throw new AppError(400, 'VALIDATION_ERROR', `skills[${idx}] must be an object.`);
    }
    const category = readOptionalString(group.category, `skills[${idx}].category`, 80);
    if (!Array.isArray(group.items)) {
      throw new AppError(400, 'VALIDATION_ERROR', `skills[${idx}].items must be an array.`);
    }

    const items = group.items.map((item, itemIdx) => {
      if (!isPlainObject(item)) {
        throw new AppError(
          400,
          'VALIDATION_ERROR',
          `skills[${idx}].items[${itemIdx}] must be an object.`
        );
      }
      const name = readOptionalString(item.name, `skills[${idx}].items[${itemIdx}].name`, 80);
      if (!name) {
        throw new AppError(
          400,
          'VALIDATION_ERROR',
          `skills[${idx}].items[${itemIdx}].name must be a non-empty string.`
        );
      }
      return { name };
    });

    totalItems += items.length;
    if (totalItems > 100) {
      throw new AppError(400, 'VALIDATION_ERROR', 'skills must contain at most 100 items total.');
    }

    return { category, items };
  });
}

function parseExperience(experience) {
  if (experience === undefined) return [];
  if (!Array.isArray(experience)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'experience must be an array.');
  }
  if (experience.length > 20) {
    throw new AppError(400, 'VALIDATION_ERROR', 'experience must contain at most 20 items.');
  }

  return experience.map((entry, idx) => {
    if (!isPlainObject(entry)) {
      throw new AppError(400, 'VALIDATION_ERROR', `experience[${idx}] must be an object.`);
    }
    return {
      role: readOptionalString(entry.role, `experience[${idx}].role`, 120),
      company: readOptionalString(entry.company, `experience[${idx}].company`, 120),
      highlights: readOptionalStringArray(entry.highlights, `experience[${idx}].highlights`, {
        maxItems: 10,
        maxItemLength: 300,
      }),
    };
  });
}

function parseProjects(projects) {
  if (projects === undefined) return [];
  if (!Array.isArray(projects)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'projects must be an array.');
  }
  if (projects.length > 20) {
    throw new AppError(400, 'VALIDATION_ERROR', 'projects must contain at most 20 items.');
  }

  return projects.map((project, idx) => {
    if (!isPlainObject(project)) {
      throw new AppError(400, 'VALIDATION_ERROR', `projects[${idx}] must be an object.`);
    }
    return {
      title: readOptionalString(project.title, `projects[${idx}].title`, 150),
      techStack: readOptionalStringArray(project.techStack, `projects[${idx}].techStack`, {
        maxItems: 30,
        maxItemLength: 60,
      }),
    };
  });
}

export function validateAboutRequest(req, res, next) {
  if (!isPlainObject(req.body)) {
    return next(new AppError(400, 'VALIDATION_ERROR', 'Request body must be a JSON object.'));
  }

  const tone = parseTone(req.body.tone, { required: true });

  if (req.body.profile !== undefined && !isPlainObject(req.body.profile)) {
    return next(new AppError(400, 'VALIDATION_ERROR', 'profile must be an object.'));
  }

  const rawProfile = req.body.profile || {};
  const profile = {
    fullName: readOptionalString(rawProfile.fullName, 'profile.fullName', 120),
    headline: readOptionalString(rawProfile.headline, 'profile.headline', 200),
  };

  const skills = parseSkills(req.body.skills);
  const experience = parseExperience(req.body.experience);
  const projects = parseProjects(req.body.projects);

  const hasSkill = skills.some((group) => group.items.length > 0);
  const hasContext =
    Boolean(profile.headline) || hasSkill || experience.length > 0 || projects.length > 0;

  if (!hasContext) {
    return next(
      new AppError(
        400,
        'VALIDATION_ERROR',
        'Add your headline and at least one skill, experience, or project before generating an About Me summary.'
      )
    );
  }

  req.validatedBody = { tone, profile, skills, experience, projects };
  return next();
}

export function validateProjectDescriptionRequest(req, res, next) {
  if (!isPlainObject(req.body)) {
    return next(new AppError(400, 'VALIDATION_ERROR', 'Request body must be a JSON object.'));
  }

  const title = readOptionalString(req.body.title, 'title', 150);
  const description = readOptionalString(req.body.description, 'description', 2000);
  const role = readOptionalString(req.body.role, 'role', 120);
  const techStack = readOptionalStringArray(req.body.techStack, 'techStack', {
    maxItems: 30,
    maxItemLength: 60,
  });
  const highlights = readOptionalStringArray(req.body.highlights, 'highlights', {
    maxItems: 10,
    maxItemLength: 300,
  });
  const tone = parseTone(req.body.tone, { required: false });

  if (!title || (!description && highlights.length === 0)) {
    return next(
      new AppError(
        400,
        'VALIDATION_ERROR',
        'Provide a project title and at least a short draft description or one highlight before optimizing.'
      )
    );
  }

  req.validatedBody = { title, description, role, techStack, highlights, tone };
  return next();
}
