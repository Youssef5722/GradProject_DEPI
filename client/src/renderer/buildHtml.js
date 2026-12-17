import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DEFAULT_TEMPLATE_ID, getTemplate } from './registry.js';
import {
  deriveSeo,
  getContrastTextColor,
  sanitizeHexColor,
  sanitizeUrl,
} from './shared/helpers.js';
import baseCss from './themes/base.css?raw';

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

/**
 * Compiles a portfolio object into a complete, self-contained HTML5 document string.
 *
 * @param {object} portfolio
 * @returns {string}
 */
export function buildHtml(portfolio = {}) {
  const safePortfolio = portfolio && typeof portfolio === 'object' ? portfolio : {};
  const templateId = safePortfolio.settings?.templateId || DEFAULT_TEMPLATE_ID;
  const template = getTemplate(templateId);

  if (!template?.component) {
    throw new Error(`Template "${templateId}" could not be resolved.`);
  }

  const theme = safePortfolio.settings?.theme || {};
  const defaultTheme = template.defaultTheme || {};

  const mode = theme.mode === 'dark' ? 'dark' : 'light';
  const primaryColor = sanitizeHexColor(theme.primaryColor, defaultTheme.primaryColor || '#2563eb');
  const onPrimaryColor = getContrastTextColor(primaryColor);
  const secondaryColor = sanitizeHexColor(defaultTheme.secondaryColor, '#0f172a');

  // Normalize settings.theme.mode onto the rendered portfolio so the template root
  // always reflects the resolved mode even when settings.theme is omitted.
  const renderPortfolio = {
    ...safePortfolio,
    settings: {
      ...safePortfolio.settings,
      templateId: template.id,
      theme: {
        ...theme,
        primaryColor,
        mode,
      },
    },
  };

  const bodyMarkup = renderToStaticMarkup(
    createElement(template.component, { portfolio: renderPortfolio })
  );

  const seo = deriveSeo(safePortfolio);
  const safeFontUrl = sanitizeUrl(template.fonts);
  const fontLinks = safeFontUrl
    ? `<link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="${escapeHtml(safeFontUrl)}" />`
    : '';

  const themeOverrides = `.tpl-${template.id} {
  --pg-primary: ${primaryColor};
  --pg-on-primary: ${onPrimaryColor};
  --pg-primary-soft: color-mix(in srgb, var(--pg-primary) ${mode === 'dark' ? '20%' : '12%'}, transparent);
  --pg-primary-border: color-mix(in srgb, var(--pg-primary) 34%, var(--pg-border));
  --pg-secondary: ${secondaryColor};
  color-scheme: ${mode};
}`;

  const combinedCss = escapeStyleContent(
    `body { margin: 0; }\n${baseCss}\n${template.css || ''}\n${themeOverrides}`
  );

  const keywordsMeta =
    seo.keywords.length > 0
      ? `\n  <meta name="keywords" content="${escapeHtml(seo.keywords.join(', '))}" />`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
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
