import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { createInitialPortfolio, createPortfolioSlug, generateId } from './initialPortfolio.js';
import {
  ACTION_TYPES,
  LIST_SECTIONS,
  OBJECT_SECTIONS,
  portfolioReducer,
} from './portfolioReducer.js';

export const STORAGE_KEY = 'portfoliogenie:draft:v1';
export const AUTOSAVE_DELAY_MS = 400;

export const PortfolioContext = createContext(null);

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Validates that a parsed localStorage value has the required top-level draft shape.
 * @param {unknown} candidate
 * @returns {boolean}
 */
export function isValidDraftShape(candidate) {
  if (!isPlainObject(candidate)) return false;
  if (!isPlainObject(candidate.meta) || typeof candidate.meta.id !== 'string') return false;
  if (!isPlainObject(candidate.settings) || typeof candidate.settings.templateId !== 'string') {
    return false;
  }
  if (!isPlainObject(candidate.settings.theme) || !Array.isArray(candidate.settings.sections)) {
    return false;
  }
  if (!isPlainObject(candidate.profile) || !isPlainObject(candidate.about)) return false;

  for (const listKey of LIST_SECTIONS) {
    if (!Array.isArray(candidate[listKey])) return false;
  }
  return true;
}

function loadDraftFromStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { portfolio: createInitialPortfolio(), hasSavedDraft: false };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { portfolio: createInitialPortfolio(), hasSavedDraft: false };
    }
    const parsed = JSON.parse(raw);
    if (!isValidDraftShape(parsed)) {
      return { portfolio: createInitialPortfolio(), hasSavedDraft: false };
    }
    return { portfolio: parsed, hasSavedDraft: true };
  } catch {
    return { portfolio: createInitialPortfolio(), hasSavedDraft: false };
  }
}

function persistDraftToStorage(portfolio) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolio));
    return true;
  } catch {
    return false;
  }
}

function removeDraftFromStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors (blocked or private browsing restrictions).
  }
}

function prepareListItem(sectionKey, item) {
  if (sectionKey === 'interests') {
    if (typeof item !== 'string') {
      throw new Error('Items in "interests" must be strings.');
    }
    return item;
  }

  if (!isPlainObject(item)) {
    throw new Error(`Items in "${sectionKey}" must be objects.`);
  }

  const normalized = {
    ...item,
    id: typeof item.id === 'string' && item.id ? item.id : generateId(),
  };

  if (sectionKey === 'skills') {
    const rawItems = Array.isArray(item.items) ? item.items : [];
    normalized.category = typeof item.category === 'string' ? item.category : '';
    normalized.items = rawItems.map((skill) => ({
      ...skill,
      id: typeof skill?.id === 'string' && skill.id ? skill.id : generateId(),
    }));
  }

  return normalized;
}

function normalizeSkillPatch(patch) {
  if (!isPlainObject(patch) || !Array.isArray(patch.items)) {
    return patch;
  }
  return {
    ...patch,
    items: patch.items.map((skill) => ({
      ...skill,
      id: typeof skill?.id === 'string' && skill.id ? skill.id : generateId(),
    })),
  };
}

function normalizeReplacedPortfolio(nextPortfolio) {
  if (!isValidDraftShape(nextPortfolio)) {
    throw new Error('replacePortfolio requires a valid schema-shaped portfolio object.');
  }
  const now = new Date().toISOString();
  const fullName = nextPortfolio.profile?.fullName || '';
  return {
    ...nextPortfolio,
    meta: {
      ...nextPortfolio.meta,
      slug: nextPortfolio.meta.slug || createPortfolioSlug(fullName),
      updatedAt: now,
    },
  };
}

/**
 * Provides portfolio draft state, mutation helpers, and debounced localStorage persistence.
 * @param {{ children: import('react').ReactNode }} props
 */
export function PortfolioProvider({ children }) {
  const [initialLoad] = useState(() => loadDraftFromStorage());

  const [portfolio, dispatch] = useReducer(portfolioReducer, initialLoad.portfolio);
  const [hasDraft, setHasDraft] = useState(initialLoad.hasSavedDraft);

  const skipAutosaveForRef = useRef(initialLoad.portfolio);
  const timerRef = useRef(null);
  const pendingDraftRef = useRef(null);

  const flushPendingSave = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (pendingDraftRef.current) {
      const saved = persistDraftToStorage(pendingDraftRef.current);
      pendingDraftRef.current = null;
      if (saved) {
        setHasDraft(true);
      }
    }
  }, []);

  useEffect(() => {
    if (portfolio === skipAutosaveForRef.current) {
      return undefined;
    }

    pendingDraftRef.current = portfolio;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      flushPendingSave();
    }, AUTOSAVE_DELAY_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [portfolio, flushPendingSave]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePageHide = () => flushPendingSave();
    window.addEventListener('pagehide', handlePageHide);
    return () => window.removeEventListener('pagehide', handlePageHide);
  }, [flushPendingSave]);

  /**
   * Shallow-merges a patch into an object section (`profile`, `about`), or replaces `interests`.
   * Updating `profile.fullName` automatically regenerates `meta.slug`.
   * @param {'profile' | 'about' | 'interests'} sectionKey
   * @param {object | string[]} patch
   */
  const updateSection = useCallback((sectionKey, patch) => {
    if (sectionKey === 'interests' && Array.isArray(patch)) {
      dispatch({
        type: ACTION_TYPES.UPDATE_SECTION,
        payload: { sectionKey, patch, updatedAt: new Date().toISOString() },
      });
      return;
    }
    if (!OBJECT_SECTIONS.has(sectionKey)) {
      throw new Error(`updateSection does not support section "${sectionKey}".`);
    }
    if (!isPlainObject(patch)) {
      throw new Error(`updateSection("${sectionKey}", patch) requires a plain object patch.`);
    }
    dispatch({
      type: ACTION_TYPES.UPDATE_SECTION,
      payload: { sectionKey, patch, updatedAt: new Date().toISOString() },
    });
  }, []);

  /**
   * Appends an item to a list section, generating `item.id` when omitted.
   * For `skills`, generates missing `id` on both the skill group and nested `items[]`.
   * @param {string} sectionKey
   * @param {object | string} item
   */
  const addItem = useCallback((sectionKey, item) => {
    if (!LIST_SECTIONS.has(sectionKey)) {
      throw new Error(`addItem does not support section "${sectionKey}".`);
    }
    const preparedItem = prepareListItem(sectionKey, item);
    dispatch({
      type: ACTION_TYPES.ADD_ITEM,
      payload: { sectionKey, item: preparedItem, updatedAt: new Date().toISOString() },
    });
  }, []);

  /**
   * Shallow-merges `patch` into an existing item in a list section by `id`.
   * For `interests`, `id` may be the existing string value or array index and `patch` the new string.
   * @param {string} sectionKey
   * @param {string | number} id
   * @param {object | string} patch
   */
  const updateItem = useCallback((sectionKey, id, patch) => {
    if (!LIST_SECTIONS.has(sectionKey)) {
      throw new Error(`updateItem does not support section "${sectionKey}".`);
    }
    const normalizedPatch = sectionKey === 'skills' ? normalizeSkillPatch(patch) : patch;
    dispatch({
      type: ACTION_TYPES.UPDATE_ITEM,
      payload: { sectionKey, id, patch: normalizedPatch, updatedAt: new Date().toISOString() },
    });
  }, []);

  /**
   * Removes an item from a list section by `id` (or string value/index for `interests`).
   * @param {string} sectionKey
   * @param {string | number} id
   */
  const removeItem = useCallback((sectionKey, id) => {
    if (!LIST_SECTIONS.has(sectionKey)) {
      throw new Error(`removeItem does not support section "${sectionKey}".`);
    }
    dispatch({
      type: ACTION_TYPES.REMOVE_ITEM,
      payload: { sectionKey, id, updatedAt: new Date().toISOString() },
    });
  }, []);

  /**
   * Shallow-merges `patch` into `portfolio.settings` and deep-merges `settings.theme`.
   * @param {object} patch
   */
  const updateSettings = useCallback((patch) => {
    if (!isPlainObject(patch)) {
      throw new Error('updateSettings(patch) requires a plain object patch.');
    }
    dispatch({
      type: ACTION_TYPES.UPDATE_SETTINGS,
      payload: { patch, updatedAt: new Date().toISOString() },
    });
  }, []);

  /**
   * Replaces the entire portfolio draft (used for CV import and testing).
   * @param {object} nextPortfolio
   */
  const replacePortfolio = useCallback((nextPortfolio) => {
    const normalized = normalizeReplacedPortfolio(nextPortfolio);
    dispatch({
      type: ACTION_TYPES.REPLACE_PORTFOLIO,
      payload: { nextPortfolio: normalized },
    });
  }, []);

  /**
   * Discards any saved draft in localStorage and resets to a fresh initial portfolio.
   */
  const resetPortfolio = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    pendingDraftRef.current = null;
    removeDraftFromStorage();
    setHasDraft(false);

    const freshPortfolio = createInitialPortfolio();
    skipAutosaveForRef.current = freshPortfolio;
    dispatch({
      type: ACTION_TYPES.RESET,
      payload: { initialPortfolio: freshPortfolio },
    });
  }, []);

  const value = useMemo(
    () => ({
      portfolio,
      hasDraft,
      updateSection,
      addItem,
      updateItem,
      removeItem,
      resetPortfolio,
      replacePortfolio,
      updateSettings,
    }),
    [
      portfolio,
      hasDraft,
      updateSection,
      addItem,
      updateItem,
      removeItem,
      resetPortfolio,
      replacePortfolio,
      updateSettings,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}
