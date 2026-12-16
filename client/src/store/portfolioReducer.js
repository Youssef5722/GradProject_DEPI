import { createPortfolioSlug } from './initialPortfolio.js';

export const OBJECT_SECTIONS = new Set(['profile', 'about']);

export const LIST_SECTIONS = new Set([
  'skills',
  'experience',
  'education',
  'projects',
  'certificates',
  'languages',
  'awards',
  'volunteering',
  'interests',
  'links',
]);

export const ACTION_TYPES = {
  UPDATE_SECTION: 'UPDATE_SECTION',
  ADD_ITEM: 'ADD_ITEM',
  UPDATE_ITEM: 'UPDATE_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  REPLACE_PORTFOLIO: 'REPLACE_PORTFOLIO',
  RESET: 'RESET',
};

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Pure portfolio state reducer. Side effects, timestamps, and ID generation
 * happen in action creators before dispatching.
 *
 * Section handling:
 * - Object sections (`profile`, `about`): shallow-merged; `profile.location` is also
 *   shallow-merged when patched, and `profile.fullName` updates `meta.slug`.
 * - Object list sections (`experience`, `education`, `projects`, `certificates`,
 *   `languages`, `awards`, `volunteering`, `links`): arrays of `{ id, ... }` items.
 * - `skills`: list of `{ id, category, items: [{ id, name, level? }] }` groups;
 *   action creators ensure both group `id` and nested `items[].id` exist.
 * - `interests`: array of plain strings (not `{ id }` objects); `addItem`/`removeItem`
 *   append or remove string entries, and `updateSection('interests', nextArray)` replaces it.
 * - `settings`: managed via `UPDATE_SETTINGS` (deep-merging `settings.theme`).
 *
 * @param {object} state
 * @param {{ type: string, payload?: any }} action
 * @returns {object}
 */
export function portfolioReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.UPDATE_SECTION: {
      const { sectionKey, patch, updatedAt } = action.payload;

      if (sectionKey === 'interests' && Array.isArray(patch)) {
        return {
          ...state,
          meta: { ...state.meta, updatedAt },
          interests: [...patch],
        };
      }

      if (!OBJECT_SECTIONS.has(sectionKey) || !isPlainObject(patch)) {
        return state;
      }

      const prevSection = state[sectionKey];
      const nextSection = { ...prevSection, ...patch };

      if (sectionKey === 'profile' && isPlainObject(patch.location)) {
        nextSection.location = {
          ...(isPlainObject(prevSection?.location) ? prevSection.location : {}),
          ...patch.location,
        };
      }

      const nextMeta = { ...state.meta, updatedAt };
      if (sectionKey === 'profile' && 'fullName' in patch) {
        nextMeta.slug = createPortfolioSlug(nextSection.fullName);
      }

      return {
        ...state,
        meta: nextMeta,
        [sectionKey]: nextSection,
      };
    }

    case ACTION_TYPES.ADD_ITEM: {
      const { sectionKey, item, updatedAt } = action.payload;
      if (!LIST_SECTIONS.has(sectionKey)) {
        return state;
      }

      return {
        ...state,
        meta: { ...state.meta, updatedAt },
        [sectionKey]: [...state[sectionKey], item],
      };
    }

    case ACTION_TYPES.UPDATE_ITEM: {
      const { sectionKey, id, patch, updatedAt } = action.payload;
      if (!LIST_SECTIONS.has(sectionKey)) {
        return state;
      }

      if (sectionKey === 'interests') {
        const nextInterests = state.interests.map((entry, index) =>
          entry === id || index === id ? patch : entry
        );
        return {
          ...state,
          meta: { ...state.meta, updatedAt },
          interests: nextInterests,
        };
      }

      if (!isPlainObject(patch)) {
        return state;
      }

      return {
        ...state,
        meta: { ...state.meta, updatedAt },
        [sectionKey]: state[sectionKey].map((entry) =>
          entry.id === id ? { ...entry, ...patch } : entry
        ),
      };
    }

    case ACTION_TYPES.REMOVE_ITEM: {
      const { sectionKey, id, updatedAt } = action.payload;
      if (!LIST_SECTIONS.has(sectionKey)) {
        return state;
      }

      if (sectionKey === 'interests') {
        return {
          ...state,
          meta: { ...state.meta, updatedAt },
          interests: state.interests.filter((entry, index) => entry !== id && index !== id),
        };
      }

      return {
        ...state,
        meta: { ...state.meta, updatedAt },
        [sectionKey]: state[sectionKey].filter((entry) => entry.id !== id),
      };
    }

    case ACTION_TYPES.UPDATE_SETTINGS: {
      const { patch, updatedAt } = action.payload;
      if (!isPlainObject(patch)) {
        return state;
      }

      const nextSettings = {
        ...state.settings,
        ...patch,
      };

      if (isPlainObject(patch.theme)) {
        nextSettings.theme = {
          ...state.settings.theme,
          ...patch.theme,
        };
      }

      return {
        ...state,
        meta: { ...state.meta, updatedAt },
        settings: nextSettings,
      };
    }

    case ACTION_TYPES.REPLACE_PORTFOLIO: {
      return action.payload.nextPortfolio;
    }

    case ACTION_TYPES.RESET: {
      return action.payload.initialPortfolio;
    }

    default:
      return state;
  }
}
