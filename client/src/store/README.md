# Portfolio Store (`client/src/store`)

**Golden rule:** All portfolio data lives in the Store (autosaved to `localStorage`). Use local component state only for UI (modals, current step, loading).

## API

```js
import { PortfolioProvider, usePortfolio } from '../store';

const {
  portfolio, // full schema-shaped draft
  hasDraft, // true if a valid saved draft exists in localStorage
  updateSection, // (sectionKey, patch) -> shallow-merge object section
  addItem, // (sectionKey, item) -> append list item (auto-generates id)
  updateItem, // (sectionKey, id, patch) -> shallow-merge list item by id
  removeItem, // (sectionKey, id) -> remove list item by id
  resetPortfolio, // () -> clear localStorage & start fresh draft
  replacePortfolio, // (nextPortfolio) -> replace entire draft (CV import)
  updateSettings, // (patch) -> merge settings, deep-merging settings.theme
} = usePortfolio();
```

## Examples

```js
// 1. Update profile (auto-regenerates meta.slug from fullName)
updateSection('profile', { fullName: 'Omar Hassan', headline: 'Developer' });
// 2. Add project (generates item.id automatically if omitted)
addItem('projects', { title: 'App', description: '...', featured: true });
// 3. Update project by id
updateItem('projects', projectId, { featured: false });
// 4. Remove project by id
removeItem('projects', projectId);
// 5. Reset draft & clear localStorage
resetPortfolio();
```
