import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PortfolioRenderer } from '../lovable/components/portfolio/PortfolioRenderer.jsx';
import { toRendererDraft, toRendererSpec } from './portfolioAdapter.js';
import { DEFAULT_TEMPLATE_ID, getTemplate } from './registry.js';
import { deriveSeo } from './shared/helpers.js';
import baseCss from './themes/base.css?raw';

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeStyleContent(css = '') {
  return String(css).replace(/<\/style/gi, '<\\/style');
}

function shouldSkipStylesheet(sheet) {
  const devId = sheet?.ownerNode?.getAttribute?.('data-vite-dev-id') || '';
  if (devId && (devId.includes('legacy.css') || devId.includes('preview.css'))) {
    return true;
  }
  const href = sheet?.href || '';
  if (href.includes('fonts.googleapis.com')) {
    return true;
  }
  return false;
}

function shouldSkipRule(cssText) {
  if (!cssText) return true;
  const trimmed = cssText.trimStart();
  if (trimmed.startsWith('@scope (.legacy)') || trimmed.startsWith('@scope(.legacy)')) {
    return true;
  }
  if (/^\.pg-(builder|editor|preview|live-|browser-|step-|save-|progress-|modal-|tpl-|device-)/.test(trimmed)) {
    return true;
  }
  return false;
}

/**
 * Collects the compiled Tailwind / design-system CSS from loaded same-origin stylesheets
 * so exported HTML matches the live preview pixel-for-pixel offline.
 */
function collectDesignCss() {
  if (typeof document === 'undefined' || !document.styleSheets) {
    return baseCss;
  }

  const chunks = [];
  for (const sheet of document.styleSheets) {
    if (shouldSkipStylesheet(sheet)) continue;
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    if (!rules) continue;
    for (const rule of rules) {
      const text = rule.cssText;
      if (!shouldSkipRule(text)) {
        chunks.push(text);
      }
    }
  }

  return chunks.length > 0 ? chunks.join('\n') : baseCss;
}

/**
 * Compiles a portfolio object into a complete, self-contained HTML5 document string
 * using the active template (`modern`, `minimal`, or `creative`).
 *
 * @param {object} portfolio
 * @returns {string}
 */
export function buildHtml(portfolio = {}) {
  const safePortfolio = portfolio && typeof portfolio === 'object' ? portfolio : {};
  const templateId = safePortfolio.settings?.templateId || DEFAULT_TEMPLATE_ID;
  const template = getTemplate(templateId);

  if (!template) {
    throw new Error(`Template "${templateId}" could not be resolved.`);
  }

  const draft = toRendererDraft(safePortfolio);
  const spec = toRendererSpec(safePortfolio, { templateId: template.id });
  const mode = spec.mode === 'dark' ? 'dark' : 'light';

  const bodyMarkup = renderToStaticMarkup(
    createElement(PortfolioRenderer, { draft, spec })
  );

  const seo = deriveSeo(safePortfolio);
  const fontLinks = `<link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="${escapeHtml(GOOGLE_FONTS_URL)}" />`;

  const designCss = collectDesignCss();
  const exportShellCss = `html { scroll-behavior: smooth; }
body { margin: 0; min-height: 100vh; }
[data-pf-root] { min-height: 100vh; container-type: inline-size; }
[data-pf-section] { scroll-margin-top: 1.5rem; }`;

  const combinedCss = escapeStyleContent(`${designCss}\n${exportShellCss}`);

  const keywordsMeta =
    seo.keywords.length > 0
      ? `\n  <meta name="keywords" content="${escapeHtml(seo.keywords.join(', '))}" />`
      : '';

  return `<!DOCTYPE html>
<html lang="en" class="${mode === 'dark' ? 'dark' : ''}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="${mode}" />
  <title>${escapeHtml(seo.title)}</title>
  <meta name="description" content="${escapeHtml(seo.description)}" />${keywordsMeta}
  ${fontLinks}
  <style>
${combinedCss}
  </style>
</head>
<body>
  ${bodyMarkup}
</body>
</html>`;
}

export default buildHtml;
