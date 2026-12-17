const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const YEAR_MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const SLUG_RE = /^[a-z0-9-]+$/;
const PHOTO_URL_RE = /^(https:\/\/\S+|data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*)$/;

const EMPLOYMENT_TYPES = new Set(['full-time', 'part-time', 'internship', 'freelance', 'contract']);
const LANGUAGE_PROFICIENCY = new Set(['basic', 'conversational', 'fluent', 'native']);
const LINK_PLATFORMS = new Set([
  'github',
  'linkedin',
  'twitter',
  'behance',
  'dribbble',
  'website',
  'other',
]);

export const STEP_LABELS = {
  basics: 'Basics',
  about: 'About',
  skills: 'Skills',
  projects: 'Projects',
  experience: 'Experience',
  education: 'Education',
  extras: 'Extras',
  review: 'Review & Style',
};

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidHttpUri(value) {
  if (!isNonEmptyString(value)) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidImageValue(value) {
  if (typeof value !== 'string') return false;
  if (value.length > 450000) return false;
  return PHOTO_URL_RE.test(value.trim());
}

/**
 * Returns publish-readiness summary checks (required fields per SPEC FR-FORM-05).
 *
 * @param {object} portfolio
 * @returns {Array<{ key: string, label: string, step: string, stepLabel: string, complete: boolean }>}
 */
export function getPublishReadinessChecks(portfolio = {}) {
  const profile = portfolio?.profile || {};
  const email = typeof profile.email === 'string' ? profile.email.trim() : '';
  const projects = Array.isArray(portfolio?.projects) ? portfolio.projects : [];
  const hasCompleteProject =
    projects.length > 0 &&
    projects.every((proj) => isNonEmptyString(proj?.title) && isNonEmptyString(proj?.description));

  const checks = [
    {
      key: 'fullName',
      label: 'Full Name',
      step: 'basics',
      complete: isNonEmptyString(profile.fullName),
    },
    {
      key: 'headline',
      label: 'Headline',
      step: 'basics',
      complete: isNonEmptyString(profile.headline),
    },
    {
      key: 'email',
      label: 'Valid Email Address',
      step: 'basics',
      complete: Boolean(email) && EMAIL_RE.test(email),
    },
    {
      key: 'about',
      label: 'About Me Summary',
      step: 'about',
      complete: isNonEmptyString(portfolio?.about?.text),
    },
    {
      key: 'projects',
      label: 'At least 1 Project (with title and description)',
      step: 'projects',
      complete: hasCompleteProject,
    },
    {
      key: 'templateId',
      label: 'Template Selected',
      step: 'review',
      complete: isNonEmptyString(portfolio?.settings?.templateId),
    },
  ];

  return checks.map((check) => ({
    ...check,
    stepLabel: STEP_LABELS[check.step] || 'Builder',
  }));
}

/**
 * Strictly validates a portfolio object against portfolio.schema.json and MVP publish rules
 * before HTML export, mapping each violation to a plain-English message and builder step.
 *
 * @param {object} portfolio
 * @returns {{ valid: boolean, errors: Array<{ field: string, message: string, step: string, stepLabel: string }> }}
 */
export function validatePortfolioForExport(portfolio) {
  const errors = [];

  const addError = (field, message, step) => {
    errors.push({
      field,
      message,
      step,
      stepLabel: STEP_LABELS[step] || 'Builder',
    });
  };

  if (!portfolio || typeof portfolio !== 'object') {
    addError(
      'portfolio',
      'Portfolio data is missing. Fill out the builder before exporting.',
      'basics'
    );
    return { valid: false, errors };
  }

  const profile = portfolio.profile || {};
  const about = portfolio.about || {};
  const settings = portfolio.settings || {};

  // Required-for-publish fields (FR-FORM-05, FR-EXP-01)
  if (!isNonEmptyString(profile.fullName)) {
    addError('profile.fullName', 'Add your full name in Basics.', 'basics');
  }
  if (!isNonEmptyString(profile.headline)) {
    addError('profile.headline', 'Add your professional headline in Basics.', 'basics');
  }
  if (!isNonEmptyString(profile.email)) {
    addError('profile.email', 'Add your contact email address in Basics.', 'basics');
  } else if (!EMAIL_RE.test(profile.email.trim())) {
    addError('profile.email', 'Enter a valid contact email address in Basics.', 'basics');
  }

  if (isNonEmptyString(profile.website) && !isValidHttpUri(profile.website)) {
    addError(
      'profile.website',
      'Personal website must be a valid http:// or https:// URL.',
      'basics'
    );
  }
  if (isNonEmptyString(profile.photoUrl) && !isValidImageValue(profile.photoUrl)) {
    addError(
      'profile.photoUrl',
      'Profile photo must be an https:// URL or a PNG/JPEG/WebP image under 450,000 characters.',
      'basics'
    );
  }

  if (!isNonEmptyString(about.text)) {
    addError('about.text', 'Write your About Me summary in About.', 'about');
  }

  if (!isNonEmptyString(settings.templateId)) {
    addError('settings.templateId', 'Select a portfolio template in Review & Style.', 'review');
  }

  // Projects (minItems: 1)
  const projects = Array.isArray(portfolio.projects) ? portfolio.projects : [];
  if (projects.length === 0) {
    addError('projects', 'Add at least one project in Projects before exporting.', 'projects');
  } else {
    projects.forEach((project, idx) => {
      const label = isNonEmptyString(project?.title) ? `"${project.title.trim()}"` : `#${idx + 1}`;

      if (!isNonEmptyString(project?.title)) {
        addError(`projects[${idx}].title`, `Project ${label} is missing a title.`, 'projects');
      }
      if (!isNonEmptyString(project?.description)) {
        addError(
          `projects[${idx}].description`,
          `Project ${label} is missing a description.`,
          'projects'
        );
      }
      if (isNonEmptyString(project?.liveUrl) && !isValidHttpUri(project.liveUrl)) {
        addError(
          `projects[${idx}].liveUrl`,
          `Project ${label} Live URL must be a valid http:// or https:// URL.`,
          'projects'
        );
      }
      if (isNonEmptyString(project?.repoUrl) && !isValidHttpUri(project.repoUrl)) {
        addError(
          `projects[${idx}].repoUrl`,
          `Project ${label} GitHub URL must be a valid http:// or https:// URL.`,
          'projects'
        );
      }
      if (isNonEmptyString(project?.imageUrl) && !isValidImageValue(project.imageUrl)) {
        addError(
          `projects[${idx}].imageUrl`,
          `Project ${label} cover image must be an https:// URL or a PNG/JPEG/WebP image under 450,000 characters.`,
          'projects'
        );
      }
      if (isNonEmptyString(project?.startDate) && !YEAR_MONTH_RE.test(project.startDate.trim())) {
        addError(
          `projects[${idx}].startDate`,
          `Project ${label} start date must use YYYY-MM format.`,
          'projects'
        );
      }
      if (
        project?.endDate !== null &&
        isNonEmptyString(project?.endDate) &&
        !YEAR_MONTH_RE.test(project.endDate.trim())
      ) {
        addError(
          `projects[${idx}].endDate`,
          `Project ${label} end date must use YYYY-MM format.`,
          'projects'
        );
      }
    });
  }

  // Experience
  const experience = Array.isArray(portfolio.experience) ? portfolio.experience : [];
  experience.forEach((item, idx) => {
    const label = isNonEmptyString(item?.role) ? `"${item.role.trim()}"` : `#${idx + 1}`;
    if (!isNonEmptyString(item?.role)) {
      addError(
        `experience[${idx}].role`,
        `Experience entry ${label} is missing a job title.`,
        'experience'
      );
    }
    if (!isNonEmptyString(item?.company)) {
      addError(
        `experience[${idx}].company`,
        `Experience entry ${label} is missing a company name.`,
        'experience'
      );
    }
    if (!isNonEmptyString(item?.startDate) || !YEAR_MONTH_RE.test(item.startDate.trim())) {
      addError(
        `experience[${idx}].startDate`,
        `Experience entry ${label} needs a start date in YYYY-MM format.`,
        'experience'
      );
    }
    if (
      !item?.isCurrent &&
      item?.endDate !== null &&
      isNonEmptyString(item?.endDate) &&
      !YEAR_MONTH_RE.test(item.endDate.trim())
    ) {
      addError(
        `experience[${idx}].endDate`,
        `Experience entry ${label} end date must use YYYY-MM format.`,
        'experience'
      );
    }
    if (isNonEmptyString(item?.type) && !EMPLOYMENT_TYPES.has(item.type)) {
      addError(
        `experience[${idx}].type`,
        `Experience entry ${label} has an invalid employment type.`,
        'experience'
      );
    }
  });

  // Education
  const education = Array.isArray(portfolio.education) ? portfolio.education : [];
  education.forEach((item, idx) => {
    const label = isNonEmptyString(item?.institution)
      ? `"${item.institution.trim()}"`
      : `#${idx + 1}`;
    if (!isNonEmptyString(item?.institution)) {
      addError(
        `education[${idx}].institution`,
        `Education entry ${label} is missing an institution name.`,
        'education'
      );
    }
    if (!isNonEmptyString(item?.degree)) {
      addError(
        `education[${idx}].degree`,
        `Education entry ${label} is missing a degree.`,
        'education'
      );
    }
    if (isNonEmptyString(item?.startDate) && !YEAR_MONTH_RE.test(item.startDate.trim())) {
      addError(
        `education[${idx}].startDate`,
        `Education entry ${label} start date must use YYYY-MM format.`,
        'education'
      );
    }
    if (
      !item?.isCurrent &&
      item?.endDate !== null &&
      isNonEmptyString(item?.endDate) &&
      !YEAR_MONTH_RE.test(item.endDate.trim())
    ) {
      addError(
        `education[${idx}].endDate`,
        `Education entry ${label} end date must use YYYY-MM format.`,
        'education'
      );
    }
  });

  // Links (edited in Basics or Extras)
  const links = Array.isArray(portfolio.links) ? portfolio.links : [];
  links.forEach((link, idx) => {
    if (isNonEmptyString(link?.platform) && !LINK_PLATFORMS.has(link.platform)) {
      addError(
        `links[${idx}].platform`,
        `Social link #${idx + 1} has an unsupported platform.`,
        'basics'
      );
    }
    if (!isNonEmptyString(link?.url) || !isValidHttpUri(link.url)) {
      addError(
        `links[${idx}].url`,
        `Link #${idx + 1} must have a valid http:// or https:// URL.`,
        'basics'
      );
    }
  });

  // Extras: certificates, languages, awards, volunteering
  const certificates = Array.isArray(portfolio.certificates) ? portfolio.certificates : [];
  certificates.forEach((cert, idx) => {
    if (!isNonEmptyString(cert?.name)) {
      addError(`certificates[${idx}].name`, `Certificate #${idx + 1} is missing a name.`, 'extras');
    }
    if (!isNonEmptyString(cert?.issuer)) {
      addError(
        `certificates[${idx}].issuer`,
        `Certificate #${idx + 1} is missing an issuer.`,
        'extras'
      );
    }
    if (isNonEmptyString(cert?.issueDate) && !YEAR_MONTH_RE.test(cert.issueDate.trim())) {
      addError(
        `certificates[${idx}].issueDate`,
        `Certificate #${idx + 1} issue date must use YYYY-MM format.`,
        'extras'
      );
    }
    if (
      cert?.expiryDate !== null &&
      isNonEmptyString(cert?.expiryDate) &&
      !YEAR_MONTH_RE.test(cert.expiryDate.trim())
    ) {
      addError(
        `certificates[${idx}].expiryDate`,
        `Certificate #${idx + 1} expiry date must use YYYY-MM format.`,
        'extras'
      );
    }
    if (isNonEmptyString(cert?.credentialUrl) && !isValidHttpUri(cert.credentialUrl)) {
      addError(
        `certificates[${idx}].credentialUrl`,
        `Certificate #${idx + 1} credential URL must be a valid http:// or https:// URL.`,
        'extras'
      );
    }
  });

  const languages = Array.isArray(portfolio.languages) ? portfolio.languages : [];
  languages.forEach((lang, idx) => {
    if (!isNonEmptyString(lang?.name)) {
      addError(`languages[${idx}].name`, `Language #${idx + 1} is missing a name.`, 'extras');
    }
    if (isNonEmptyString(lang?.proficiency) && !LANGUAGE_PROFICIENCY.has(lang.proficiency)) {
      addError(
        `languages[${idx}].proficiency`,
        `Language #${idx + 1} has an invalid proficiency value.`,
        'extras'
      );
    }
  });

  const awards = Array.isArray(portfolio.awards) ? portfolio.awards : [];
  awards.forEach((award, idx) => {
    if (!isNonEmptyString(award?.title)) {
      addError(`awards[${idx}].title`, `Award #${idx + 1} is missing a title.`, 'extras');
    }
    if (isNonEmptyString(award?.date) && !YEAR_MONTH_RE.test(award.date.trim())) {
      addError(`awards[${idx}].date`, `Award #${idx + 1} date must use YYYY-MM format.`, 'extras');
    }
  });

  const volunteering = Array.isArray(portfolio.volunteering) ? portfolio.volunteering : [];
  volunteering.forEach((item, idx) => {
    if (!isNonEmptyString(item?.role)) {
      addError(
        `volunteering[${idx}].role`,
        `Volunteering #${idx + 1} is missing a role.`,
        'extras'
      );
    }
    if (!isNonEmptyString(item?.organization)) {
      addError(
        `volunteering[${idx}].organization`,
        `Volunteering #${idx + 1} is missing an organization.`,
        'extras'
      );
    }
    if (isNonEmptyString(item?.startDate) && !YEAR_MONTH_RE.test(item.startDate.trim())) {
      addError(
        `volunteering[${idx}].startDate`,
        `Volunteering #${idx + 1} start date must use YYYY-MM format.`,
        'extras'
      );
    }
    if (
      !item?.isCurrent &&
      item?.endDate !== null &&
      isNonEmptyString(item?.endDate) &&
      !YEAR_MONTH_RE.test(item.endDate.trim())
    ) {
      addError(
        `volunteering[${idx}].endDate`,
        `Volunteering #${idx + 1} end date must use YYYY-MM format.`,
        'extras'
      );
    }
  });

  // Meta slug format
  const slug = portfolio.meta?.slug;
  if (isNonEmptyString(slug) && !SLUG_RE.test(slug.trim())) {
    addError(
      'meta.slug',
      'Portfolio slug contains unsupported characters. Update your full name in Basics.',
      'basics'
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
