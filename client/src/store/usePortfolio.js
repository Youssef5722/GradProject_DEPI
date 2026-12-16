import { useContext } from 'react';
import { PortfolioContext } from './PortfolioContext.jsx';

/**
 * Returns the PortfolioGenie draft store state and mutation helpers.
 * Throws if called outside `<PortfolioProvider>`.
 *
 * @returns {{
 *   portfolio: object,
 *   hasDraft: boolean,
 *   updateSection: (sectionKey: 'profile' | 'about' | 'interests', patch: object | string[]) => void,
 *   addItem: (sectionKey: string, item: object | string) => void,
 *   updateItem: (sectionKey: string, id: string | number, patch: object | string) => void,
 *   removeItem: (sectionKey: string, id: string | number) => void,
 *   resetPortfolio: () => void,
 *   replacePortfolio: (nextPortfolio: object) => void,
 *   updateSettings: (patch: object) => void,
 * }}
 */
export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider.');
  }
  return context;
}
