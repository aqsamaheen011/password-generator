# TODO - Light Theme + Home Page Animation Improvements

## Plan (high level)
- Audit current theme variables and CSS overrides affecting `index.html`.
- Fix light theme issues by ensuring all hero/text/cards/buttons use theme variables (no hardcoded dark values).
- Add professional, performant animations on the home page (hero elements + stats/feature cards) using CSS keyframes and/or IntersectionObserver.
- Ensure theme toggle continues to work across all pages.
- Validate responsiveness and `prefers-reduced-motion` accessibility.

## Steps
1. Inspect current home page structure (`frontend/index.html`) and related CSS files (`frontend/assets/modern-styles.css`, `frontend/assets/style.css`).
2. Identify why light mode looks bad (conflicting rules / hardcoded colors / missing light overrides).
3. Update CSS (prefer `modern-styles.css` theme variables) to correct light-mode colors for navbar, hero, cards, and generator section.
4. Add animations on home page:
   - Hero background gradients + shield/cards float
   - Staggered entrance animations for hero left/right and section cards
   - Subtle hover motion and focus styles
5. Add `prefers-reduced-motion` fallback and keep animations lightweight (opacity/transform only).
6. Ensure JS theme initialization still works; do not duplicate or conflict with `frontend/assets/script.js`.
7. Run quick sanity checks by loading pages (index.html, generator.html, dashboard.html) and verify theme toggle.
8. Final polish: ensure consistent look between dark and light themes and remove any conflicting legacy hero styles.

