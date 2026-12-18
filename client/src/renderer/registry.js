import { TEMPLATE_LIST, TEMPLATE_SPECS } from '../lovable/portfolio/specs.js';
import { resolveTemplateId } from './portfolioAdapter.js';

export const DEFAULT_TEMPLATE_ID = 'modern';

export const templates = TEMPLATE_LIST;
export const templateRegistry = templates;

/**
 * Returns the canonical template spec matching `id` (mapping legacy IDs cleanly),
 * falling back to `modern` if unknown.
 *
 * @param {string | undefined | null} id
 * @returns {object}
 */
export function getTemplate(id) {
  const resolved = resolveTemplateId(id);
  return TEMPLATE_SPECS[resolved] || templates[0];
}

export const getTemplateById = getTemplate;

export default templates;
