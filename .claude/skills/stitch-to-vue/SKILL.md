---
name: stitch-to-vue
description: Use when turning Google Stitch designs or the Stitch design system into Vue components or CSS tokens for this project.
---

# Stitch to Vue

1. Fetch the screen or design system with the Stitch MCP tools (`get_screen`, `list_design_systems`), or read the export in docs/design/.
2. Put colors, typography, spacing and radii into client/src/styles/tokens.css as CSS custom properties. Name them by role (`--color-surface`, `--color-danger`, `--space-2`), not by value.
3. Build each screen as a Vue SFC in client/src/views/ and reusable parts in client/src/components/. Use only `var(--token)` values, no hardcoded hex or px font sizes.
4. Keep Stitch's layout but replace its generated markup with semantic elements (`button`, `nav`, `dialog`, labelled inputs) so Playwright and screen readers can find them.
5. Keep contrast at WCAG AA (4.5:1 for body text) and make every control usable by keyboard.
6. Save a screenshot of the Stitch screen next to the export in docs/design/ for the report.
