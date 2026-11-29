# Repository Guidelines

## Project Structure

This is a Vite and React portfolio. `src/main.jsx` starts the app and `src/App.jsx` defines routes. Page compositions live in `src/pages/`; the portfolio sections are in `src/components/sections/`, shared site elements in `src/components/shared/`, and reusable controls in `src/components/ui/`. Shared hooks and data helpers are in `src/hooks/` and `src/lib/`. Global styles are in `src/index.css`. Static files, including resumes and icons, belong in `public/`.

## Development and Build Commands

- `npm install` installs dependencies from `package.json` and `package-lock.json`.
- `npm run dev` starts the Vite development server; use the local URL printed in the terminal.
- `npm run build` creates the production bundle in `dist/`.
- `npm run preview` serves the production build locally after building.

## Code Style

Use the existing JavaScript and JSX conventions: two-space indentation, single quotes in most application files, semicolons only where the surrounding file uses them, and functional React components. Name components and page files in PascalCase (for example, `ProjectCard.jsx`); use camelCase for functions, hooks, and variables. Keep page-specific content in its section component and shared behavior in `shared`, `hooks`, or `lib`. Follow the current Tailwind utility-class and `src/index.css` styling patterns. No formatter or linter is configured in `package.json`.

## Testing and Verification

There is no test script or test framework configured. For UI changes, run `npm run dev` and inspect the affected page in a browser at desktop and mobile widths. Run `npm run build` to catch JSX, import, and bundling errors before submitting changes.

## Commits and Pull Requests

Recent commits use short imperative subjects such as `Add README for personal developer portfolio` and `Update project list and links in README`. Keep commit subjects concise and action-oriented. Pull requests should summarize the visible change, list verification performed, link related issues when applicable, and include screenshots for visual updates.

## Configuration and Assets

Keep secrets out of source files and committed configuration. Put browser-served static assets in `public/` and reference them by their public path. Update existing route or component behavior in place where practical so navigation and portfolio content remain consistent.
