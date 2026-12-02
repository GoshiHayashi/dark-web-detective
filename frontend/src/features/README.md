# Frontend feature layout

- `app/(home)/home` owns the `/home` route; `features/home` owns the home screen.
- `app/(cases)/case-001/[screen]` maps `/case-001/*` URLs to a Case 001 screen.
- `features/cases/case-001` contains that case's game flow and data.
- `app/layout.tsx` and `app/globals.css` hold the shared shell and styles.

To add another case, create a `features/cases/case-NNN` folder and its route under
`app/(cases)/case-NNN`. Keep case-only data and interactions inside that feature.
