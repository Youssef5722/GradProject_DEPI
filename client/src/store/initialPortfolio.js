import { SCHEMA_VERSION } from '@pg/shared';

export const DEFAULT_PORTFOLIO_SLUG = 'developer-portfolio';
export const DEFAULT_TEMPLATE_ID = 'modern';

export const DEFAULT_THEME = {
  primaryColor: '#80583d',
  secondaryColor: '#35231d',
  fontHeading: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
  fontBody: "'Inter', system-ui, -apple-system, sans-serif",
  mode: 'light',
};

export const DEFAULT_SECTIONS = [
  { id: 'about', visible: true, order: 1, title: 'About Me' },
  { id: 'skills', visible: true, order: 2, title: 'Technical Skills' },
  { id: 'projects', visible: true, order: 3, title: 'Featured Projects' },
  { id: 'experience', visible: true, order: 4, title: 'Experience' },
  { id: 'education', visible: true, order: 5, title: 'Education' },
  { id: 'certificates', visible: true, order: 6, title: 'Certificates' },
  { id: 'awards', visible: true, order: 7, title: 'Awards' },
  { id: 'volunteering', visible: true, order: 8, title: 'Volunteering' },
  { id: 'languages', visible: true, order: 9, title: 'Languages' },
  { id: 'interests', visible: true, order: 10, title: 'Interests' },
  { id: 'links', visible: true, order: 11, title: 'Links' },
];

/**
 * Generates a UUID string for portfolio metadata and repeatable list items.
 * @returns {string}
 */
export function generateId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Derives a schema-compliant slug (`^[a-z0-9-]+$`) from profile.fullName.
 * Falls back to "developer-portfolio" when no ASCII alphanumeric characters exist.
 * @param {string} [fullName]
 * @returns {string}
 */
export function createPortfolioSlug(fullName) {
  if (typeof fullName !== 'string') {
    return DEFAULT_PORTFOLIO_SLUG;
  }
  const normalized = fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || DEFAULT_PORTFOLIO_SLUG;
}

/**
 * Creates a fresh, empty schema-shaped portfolio draft without personal mock data.
 * @param {{ now?: string, id?: string }} [options]
 * @returns {object}
 */
export function createInitialPortfolio({ now = new Date().toISOString(), id = generateId() } = {}) {
  return {
    meta: {
      id,
      userId: 'local',
      slug: DEFAULT_PORTFOLIO_SLUG,
      createdAt: now,
      updatedAt: now,
      dataSource: 'manual',
      schemaVersion: SCHEMA_VERSION,
    },
    profile: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: {
        city: '',
        country: '',
      },
      availability: '',
    },
    about: {
      text: '',
      source: 'manual',
      tone: 'Professional',
    },
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certificates: [],
    languages: [],
    awards: [],
    volunteering: [],
    interests: [],
    links: [],
    settings: {
      templateId: DEFAULT_TEMPLATE_ID,
      theme: { ...DEFAULT_THEME },
      sections: DEFAULT_SECTIONS.map((section) => ({ ...section })),
    },
  };
}

/**
 * Dev-only helper that loads shared/mock-portfolio.json via replacePortfolio for demos.
 * @param {(nextPortfolio: object) => void} replacePortfolio
 * @returns {Promise<object | null>}
 */
export async function loadMockPortfolio(replacePortfolio) {
  if (!import.meta.env?.DEV) {
    return null;
  }
  const mod = await import('@pg/shared/mock-portfolio.json');
  const mock = structuredClone(mod.default ?? mod);
  replacePortfolio(mock);
  return mock;
}
