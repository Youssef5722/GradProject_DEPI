import DarkTerminal from './presets/DarkTerminal.jsx';
import Editorial from './presets/Editorial.jsx';
import ModernMinimal from './presets/ModernMinimal.jsx';
import darkTerminalCss from './themes/dark-terminal.css?raw';
import editorialCss from './themes/editorial.css?raw';
import modernMinimalCss from './themes/modern-minimal.css?raw';

export const DEFAULT_TEMPLATE_ID = 'modern-minimal';

export const templates = [
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    description: 'Clean Swiss-inspired layout with crisp spacing and balanced typography.',
    tags: ['Minimal', 'Modern', 'Professional'],
    component: ModernMinimal,
    css: modernMinimalCss,
    fonts:
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap',
    defaultTheme: {
      primaryColor: '#2563eb',
      secondaryColor: '#0f172a',
      fontHeading: "'Space Grotesk', system-ui, -apple-system, sans-serif",
      fontBody: "'Inter', system-ui, -apple-system, sans-serif",
      mode: 'light',
    },
  },
  {
    id: 'dark-terminal',
    name: 'Dark Terminal',
    description: 'Developer-focused layout with monospace headings and structured cards.',
    tags: ['Developer', 'Terminal', 'Tech'],
    component: DarkTerminal,
    css: darkTerminalCss,
    fonts:
      'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap',
    defaultTheme: {
      primaryColor: '#16a34a',
      secondaryColor: '#1e293b',
      fontHeading: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
      fontBody: "'IBM Plex Sans', system-ui, -apple-system, sans-serif",
      mode: 'dark',
    },
  },
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Magazine-inspired serif typography with warm, classic hierarchy.',
    tags: ['Editorial', 'Classic', 'Serif'],
    component: Editorial,
    css: editorialCss,
    fonts:
      'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:wght@600;700&display=swap',
    defaultTheme: {
      primaryColor: '#b45309',
      secondaryColor: '#292524',
      fontHeading: "'Playfair Display', Georgia, 'Times New Roman', serif",
      fontBody: "'DM Sans', system-ui, -apple-system, sans-serif",
      mode: 'light',
    },
  },
];

export const templateRegistry = templates;

/**
 * Returns the template matching `id`, falling back to the first template if unknown.
 *
 * @param {string | undefined | null} id
 * @returns {object}
 */
export function getTemplate(id) {
  return templates.find((item) => item.id === id) || templates[0];
}

export const getTemplateById = getTemplate;

export default templates;
