const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const DEFAULT_SECTIONS_META = [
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

const IGNORED_OBJECT_KEYS = new Set([
  'id',
  'isCurrent',
  'featured',
  'source',
  'tone',
  'descriptionSource',
  'visible',
  'order',
]);

const PLATFORM_LABELS = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  twitter: 'Twitter',
  behance: 'Behance',
  dribbble: 'Dribbble',
  website: 'Website',
  other: 'Link',
};

const DATA_IMAGE_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/i;
const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

/**
 * Checks whether a section, array, object, or scalar contains meaningful renderable content.
 * Metadata-only keys (id, isCurrent, featured, etc.) do not count as content.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function hasContent(value) {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value);
  }
  if (typeof value === 'boolean') {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasContent(item));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).some(([key, entryValue]) => {
      if (IGNORED_OBJECT_KEYS.has(key)) {
        return false;
      }
      return hasContent(entryValue);
    });
  }
  return false;
}

/**
 * Formats a YYYY-MM string (e.g. "2025-01") into "Jan 2025" without timezone drift.
 *
 * @param {string | null | undefined} value
 * @returns {string}
 */
export function formatDate(value) {
  if (typeof value !== 'string') {
    return '';
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return '';
  }
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(trimmed);
  if (!match) {
    return trimmed;
  }
  const year = match[1];
  const monthIndex = Number(match[2]) - 1;
  return `${MONTH_NAMES[monthIndex]} ${year}`;
}

/**
 * Formats a start/end/isCurrent range into a human-readable string like "Jan 2025 – Present".
 *
 * @param {string | null | undefined} startDate
 * @param {string | null | undefined} endDate
 * @param {boolean} [isCurrent]
 * @returns {string}
 */
export function formatDateRange(startDate, endDate, isCurrent = false) {
  const start = formatDate(startDate);
  const end = isCurrent ? 'Present' : formatDate(endDate);

  if (start && end) {
    return `${start} – ${end}`;
  }
  if (start) {
    return start;
  }
  if (end) {
    return end;
  }
  return '';
}

/**
 * Formats a schema location object ({ city, country }) or string into plain text.
 *
 * @param {string | { city?: string, country?: string } | null | undefined} location
 * @returns {string}
 */
export function formatLocation(location) {
  if (typeof location === 'string') {
    return location.trim();
  }
  if (location && typeof location === 'object') {
    return [location.city, location.country]
      .filter((part) => typeof part === 'string' && part.trim().length > 0)
      .map((part) => part.trim())
      .join(', ');
  }
  return '';
}

function stripControlChars(value) {
  let out = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code > 0x1f && code !== 0x7f) {
      out += value[i];
    }
  }
  return out;
}

/**
 * Strips ASCII control characters and whitespace from a URL string and returns
 * a safe http(s) URL, or null for unsafe schemes (javascript:, vbscript:, data:, etc.).
 *
 * @param {unknown} rawUrl
 * @returns {string | null}
 */
export function sanitizeUrl(rawUrl) {
  if (typeof rawUrl !== 'string') {
    return null;
  }
  const cleaned = stripControlChars(rawUrl).trim();
  if (!cleaned) {
    return null;
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Allows only https:// image URLs or PNG/JPEG/WebP base64 data URLs.
 * Blocks javascript:, vbscript:, SVG data URLs, and arbitrary data: URLs.
 *
 * @param {unknown} rawUrl
 * @returns {string | null}
 */
export function sanitizeImageUrl(rawUrl) {
  if (typeof rawUrl !== 'string') {
    return null;
  }
  const cleaned = stripControlChars(rawUrl).trim();
  if (!cleaned) {
    return null;
  }
  if (DATA_IMAGE_RE.test(cleaned)) {
    return cleaned;
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Validates a hex color string; returns fallback if invalid.
 *
 * @param {unknown} color
 * @param {string} fallback
 * @returns {string}
 */
export function sanitizeHexColor(color, fallback = '#2563eb') {
  if (typeof color === 'string') {
    const trimmed = color.trim();
    if (HEX_COLOR_RE.test(trimmed)) {
      return trimmed;
    }
  }
  return fallback;
}

/**
 * Computes a WCAG AA-friendly foreground color (#ffffff or #0f172a) for a hex background.
 *
 * @param {string} hexColor
 * @returns {'#ffffff' | '#0f172a'}
 */
export function getContrastTextColor(hexColor) {
  const normalized = sanitizeHexColor(hexColor, '#2563eb').slice(1);
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : normalized.slice(0, 6);

  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;

  const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  return luminance > 0.36 ? '#0f172a' : '#ffffff';
}

/**
 * Returns a new array of projects with featured items pinned first without mutating input.
 *
 * @param {Array<object>} projects
 * @returns {Array<object>}
 */
export function sortProjectsFeaturedFirst(projects = []) {
  if (!Array.isArray(projects)) {
    return [];
  }
  return [...projects].sort((a, b) => Number(Boolean(b?.featured)) - Number(Boolean(a?.featured)));
}

/**
 * Resolves section ordering, visibility, and headings from settings.sections[] with safe defaults.
 *
 * @param {Array<object>} sections
 * @returns {Array<{ id: string, visible: boolean, order: number, title: string }>}
 */
export function getOrderedSections(sections) {
  if (!Array.isArray(sections) || sections.length === 0) {
    return DEFAULT_SECTIONS_META.map((item) => ({ ...item }));
  }

  const byId = new Map();
  for (const item of sections) {
    if (item && typeof item.id === 'string') {
      byId.set(item.id, item);
    }
  }

  return DEFAULT_SECTIONS_META.map((fallback) => {
    const custom = byId.get(fallback.id);
    return {
      id: fallback.id,
      visible: custom?.visible !== false,
      order: typeof custom?.order === 'number' ? custom.order : fallback.order,
      title:
        typeof custom?.title === 'string' && custom.title.trim()
          ? custom.title.trim()
          : fallback.title,
    };
  }).sort((a, b) => a.order - b.order);
}

/**
 * Maps a link platform enum to a readable label.
 *
 * @param {string} [platform]
 * @param {string} [label]
 * @returns {string}
 */
export function getLinkLabel(platform, label) {
  if (typeof label === 'string' && label.trim()) {
    return label.trim();
  }
  return PLATFORM_LABELS[platform] || 'Link';
}

/**
 * Safely truncates plain text to maxCodePoints without splitting surrogate pairs.
 *
 * @param {string} text
 * @param {number} maxCodePoints
 * @returns {string}
 */
function truncateCodePoints(text, maxCodePoints = 155) {
  const normalized = text.replace(/\s+/g, ' ').trim();
  const points = Array.from(normalized);
  if (points.length <= maxCodePoints) {
    return normalized;
  }
  return `${points
    .slice(0, maxCodePoints - 3)
    .join('')
    .trimEnd()}...`;
}

/**
 * Automatically derives SEO title, description, and keywords from portfolio content.
 *
 * @param {object} portfolio
 * @returns {{ title: string, description: string, keywords: string[] }}
 */
export function deriveSeo(portfolio = {}) {
  const fullName =
    typeof portfolio.profile?.fullName === 'string' ? portfolio.profile.fullName.trim() : '';
  const headline =
    typeof portfolio.profile?.headline === 'string' ? portfolio.profile.headline.trim() : '';
  const aboutText = typeof portfolio.about?.text === 'string' ? portfolio.about.text : '';

  const title =
    fullName && headline
      ? `${fullName} — ${headline}`
      : fullName || headline || 'Developer Portfolio';

  const description = aboutText.trim()
    ? truncateCodePoints(aboutText, 155)
    : fullName && headline
      ? `${fullName} — ${headline}`
      : fullName || headline || 'Personal developer portfolio.';

  const keywordSet = new Set();
  if (fullName) keywordSet.add(fullName);
  if (headline) keywordSet.add(headline);

  if (Array.isArray(portfolio.skills)) {
    for (const group of portfolio.skills) {
      if (Array.isArray(group?.items)) {
        for (const item of group.items) {
          if (typeof item?.name === 'string' && item.name.trim()) {
            keywordSet.add(item.name.trim());
          }
        }
      }
    }
  }

  if (Array.isArray(portfolio.projects)) {
    for (const project of portfolio.projects) {
      if (Array.isArray(project?.techStack)) {
        for (const tech of project.techStack) {
          if (typeof tech === 'string' && tech.trim()) {
            keywordSet.add(tech.trim());
          }
        }
      }
    }
  }

  return {
    title,
    description,
    keywords: Array.from(keywordSet).slice(0, 15),
  };
}
