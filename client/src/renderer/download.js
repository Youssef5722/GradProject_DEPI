import { buildHtml } from './buildHtml.js';
import { validatePortfolioForExport } from './validatePortfolio.js';

function normalizeSlug(raw = '') {
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Computes `<meta.slug>-portfolio.html` per SPEC FR-EXP-05, falling back to `my-portfolio.html`
 * when no valid slug or full name is present.
 *
 * @param {object} portfolio
 * @returns {string}
 */
export function getPortfolioDownloadFileName(portfolio = {}) {
  const fullName =
    typeof portfolio?.profile?.fullName === 'string' ? portfolio.profile.fullName.trim() : '';
  const metaSlug =
    typeof portfolio?.meta?.slug === 'string' ? normalizeSlug(portfolio.meta.slug) : '';
  const nameSlug = normalizeSlug(fullName);

  const slug = metaSlug || nameSlug;
  if (!slug || (!fullName && slug === 'developer-portfolio')) {
    return 'my-portfolio.html';
  }
  return `${slug}-portfolio.html`;
}

/**
 * Triggers a browser download for a compiled HTML string.
 *
 * @param {string} html
 * @param {string} [fileName]
 */
export function triggerHtmlDownload(html, fileName = 'my-portfolio.html') {
  if (typeof html !== 'string' || !html) {
    throw new Error('There is no portfolio HTML content to download.');
  }

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();

  // Delay revoking slightly so all browsers finish reading the Blob URL.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Validates the portfolio against the schema and publish rules, builds the exact same
 * HTML used in the preview via `buildHtml`, and triggers the `<meta.slug>-portfolio.html` download.
 *
 * @param {object} portfolio
 * @returns {{ ok: boolean, fileName?: string, html?: string, errors?: Array<{ field: string, message: string, step: string, stepLabel: string }> }}
 */
export function downloadPortfolio(portfolio) {
  const validation = validatePortfolioForExport(portfolio);
  if (!validation.valid) {
    return {
      ok: false,
      errors: validation.errors,
    };
  }

  const html = buildHtml(portfolio);
  const fileName = getPortfolioDownloadFileName(portfolio);
  triggerHtmlDownload(html, fileName);

  return {
    ok: true,
    fileName,
    html,
  };
}

export default downloadPortfolio;
