# Store Conventions

- Global stores live in `src/store/modules/` and represent cross-module state (theme, layout, user preferences).
- Feature stores live in `src/modules/<Feature>/store/` and only manage state for that feature.
- Store IDs use PascalCase (e.g., `UserAccount`, `Project`, `App`).
- Persist only user preferences and layout choices; avoid persisting API data caches.
