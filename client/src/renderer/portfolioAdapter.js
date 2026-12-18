import { DEFAULT_VISIBILITY, TEMPLATE_SPECS } from '../lovable/portfolio/specs.js';
import {
  formatDate,
  formatDateRange,
  hasContent,
  sanitizeHexColor,
  sanitizeImageUrl,
  sanitizeUrl,
  sortProjectsFeaturedFirst,
} from './shared/helpers.js';

const LEGACY_TEMPLATE_MAP = {
  'modern-minimal': 'modern',
  editorial: 'minimal',
  'dark-terminal': 'creative',
};

/**
 * Resolves a stored or legacy template ID to one of the canonical template IDs
 * (`modern`, `minimal`, `creative`).
 *
 * @param {string | undefined | null} id
 * @returns {'modern' | 'minimal' | 'creative'}
 */
export function resolveTemplateId(id) {
  if (typeof id === 'string') {
    if (TEMPLATE_SPECS[id]) return id;
    if (LEGACY_TEMPLATE_MAP[id]) return LEGACY_TEMPLATE_MAP[id];
  }
  return 'modern';
}

function findLinkUrl(links, platform, domainHint) {
  for (const item of links) {
    if (!item || typeof item.url !== 'string') continue;
    const safe = sanitizeUrl(item.url);
    if (!safe) continue;
    if (item.platform === platform) return safe;
    if (domainHint && safe.toLowerCase().includes(domainHint)) return safe;
  }
  return '';
}

function safeAssetOrImageUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  return sanitizeImageUrl(trimmed) || '';
}

/**
 * Adapts the schema-shaped `PortfolioContext` object into the `draft` structure
 * consumed by `PortfolioRenderer`.
 *
 * @param {object} portfolio
 * @returns {object}
 */
export function toRendererDraft(portfolio = {}) {
  const safe = portfolio && typeof portfolio === 'object' ? portfolio : {};
  const profile = safe.profile || {};
  const links = Array.isArray(safe.links) ? safe.links : [];

  const github = findLinkUrl(links, 'github', 'github.com');
  const linkedin = findLinkUrl(links, 'linkedin', 'linkedin.com');
  const website =
    sanitizeUrl(profile.website) ||
    findLinkUrl(links, 'website') ||
    findLinkUrl(links, 'other') ||
    '';

  const seenSkills = new Set();
  const skills = [];
  if (Array.isArray(safe.skills)) {
    for (const group of safe.skills) {
      for (const item of group?.items || []) {
        const name = typeof item?.name === 'string' ? item.name.trim() : '';
        if (!name) continue;
        const key = name.toLowerCase();
        if (seenSkills.has(key)) continue;
        seenSkills.add(key);
        skills.push(name);
      }
    }
  }

  const projects = sortProjectsFeaturedFirst(safe.projects)
    .filter((project) => hasContent(project))
    .map((project, index) => ({
      id: project.id || `project-${index}`,
      name: typeof project.title === 'string' && project.title.trim() ? project.title.trim() : 'Untitled Project',
      description: typeof project.description === 'string' ? project.description.trim() : '',
      technologies: Array.isArray(project.techStack)
        ? project.techStack.map((t) => String(t || '').trim()).filter(Boolean)
        : [],
      image: safeAssetOrImageUrl(project.imageUrl),
      liveUrl: sanitizeUrl(project.liveUrl) || '',
      githubUrl: sanitizeUrl(project.repoUrl) || '',
    }));

  const experience = (Array.isArray(safe.experience) ? safe.experience : [])
    .filter((item) => hasContent(item))
    .map((item, index) => {
      const highlights = Array.isArray(item.highlights)
        ? item.highlights.map((h) => String(h || '').trim()).filter(Boolean)
        : [];
      const description =
        typeof item.description === 'string' && item.description.trim()
          ? item.description.trim()
          : highlights.join(' • ');

      return {
        id: item.id || `exp-${index}`,
        role: typeof item.role === 'string' ? item.role.trim() : '',
        company: typeof item.company === 'string' ? item.company.trim() : '',
        period: formatDateRange(item.startDate, item.endDate, Boolean(item.isCurrent)),
        description,
      };
    });

  const education = (Array.isArray(safe.education) ? safe.education : [])
    .filter((item) => hasContent(item))
    .map((item, index) => ({
      id: item.id || `edu-${index}`,
      degree: [item.degree, item.field]
        .map((v) => (typeof v === 'string' ? v.trim() : ''))
        .filter(Boolean)
        .join(' — '),
      school: typeof item.institution === 'string' ? item.institution.trim() : '',
      period: formatDateRange(item.startDate, item.endDate, Boolean(item.isCurrent)),
    }));

  const certifications = (Array.isArray(safe.certificates) ? safe.certificates : [])
    .filter((item) => hasContent(item))
    .map((item, index) => ({
      id: item.id || `cert-${index}`,
      name: typeof item.name === 'string' ? item.name.trim() : '',
      issuer: typeof item.issuer === 'string' ? item.issuer.trim() : '',
      year: formatDate(item.issueDate),
    }));

  return {
    personalInfo: {
      fullName: typeof profile.fullName === 'string' ? profile.fullName : '',
      professionalTitle: typeof profile.headline === 'string' ? profile.headline : '',
      profileImage: safeAssetOrImageUrl(profile.photoUrl),
      email: typeof profile.email === 'string' ? profile.email : '',
      github,
      linkedin,
      website,
    },
    about: typeof safe.about?.text === 'string' ? safe.about.text : '',
    skills,
    projects,
    experience,
    education,
    certifications,
  };
}

/**
 * Resolves the `spec` object for `PortfolioRenderer` from `portfolio.settings`.
 *
 * @param {object} portfolio
 * @param {{ templateId?: string, mode?: 'light' | 'dark' }} [overrides]
 * @returns {object}
 */
export function toRendererSpec(portfolio = {}, overrides = {}) {
  const settings = portfolio?.settings || {};
  const templateId = resolveTemplateId(overrides.templateId || settings.templateId);
  const template = TEMPLATE_SPECS[templateId];
  const mode =
    overrides.mode === 'dark' || overrides.mode === 'light'
      ? overrides.mode
      : settings.theme?.mode === 'dark'
        ? 'dark'
        : 'light';

  const visibility = { ...DEFAULT_VISIBILITY };
  if (Array.isArray(settings.sections)) {
    for (const sec of settings.sections) {
      if (!sec || typeof sec.id !== 'string') continue;
      if (sec.id === 'certificates') {
        visibility.certifications = sec.visible !== false;
      } else if (sec.id === 'links') {
        visibility.contact = sec.visible !== false;
      } else if (Object.hasOwn(visibility, sec.id)) {
        visibility[sec.id] = sec.visible !== false;
      }
    }
  }

  const rawColor = settings.theme?.primaryColor;
  const defaultColor = template.defaultTheme?.primaryColor;
  const customPrimaryColor =
    typeof rawColor === 'string' &&
    rawColor.trim() &&
    rawColor.trim().toLowerCase() !== String(defaultColor || '').toLowerCase() &&
    rawColor.trim().toLowerCase() !== '#2563eb'
      ? sanitizeHexColor(rawColor, '')
      : '';

  return {
    ...template,
    visibility,
    mode,
    customPrimaryColor: customPrimaryColor || undefined,
  };
}

/**
 * Returns true if the schema-shaped portfolio has any user-entered content.
 *
 * @param {object} portfolio
 * @returns {boolean}
 */
export function portfolioHasUserData(portfolio) {
  if (!portfolio || typeof portfolio !== 'object') return false;
  const profile = portfolio.profile || {};
  return Boolean(
    hasContent(profile.fullName) ||
      hasContent(profile.headline) ||
      hasContent(profile.email) ||
      hasContent(profile.phone) ||
      hasContent(profile.website) ||
      hasContent(profile.photoUrl) ||
      hasContent(profile.availability) ||
      hasContent(profile.location) ||
      hasContent(portfolio.about?.text) ||
      hasContent(portfolio.skills) ||
      hasContent(portfolio.projects) ||
      hasContent(portfolio.experience) ||
      hasContent(portfolio.education) ||
      hasContent(portfolio.certificates) ||
      hasContent(portfolio.awards) ||
      hasContent(portfolio.volunteering) ||
      hasContent(portfolio.interests) ||
      hasContent(portfolio.links)
  );
}
