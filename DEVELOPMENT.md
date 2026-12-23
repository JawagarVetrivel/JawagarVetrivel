# Portfolio development

The portfolio is a Vite app built with React and TypeScript. Use Node.js 22.12+ and npm. There are no API keys to configure.

- Run `npm ci` to install the locked dependencies.
- Run `npm run dev` for local development.
- Run `npm run build` to check types and generate the static site in `dist/`.
- Run `npm run preview` to serve that build locally.

## Updating content

- The introduction is in `components/Hero.tsx`. The biography and tech stack are in `App.tsx`.
- Edit the project list and case studies in `components/ProjectsGrid.tsx`. The screenshots in `public/` have a 1360 × 900 aspect ratio.
- Update GitHub and LinkedIn in `components/Brand.tsx` and check the fallback links in `index.html`.
- The full-colour portrait and twilight landscape are in `public/jawagar.webp` and `public/horizon.webp`. Update the social card when changing the portrait.
- `components/stars.ts` draws the 3D particles, meteors and pointer trail. `components/NightSky.tsx` handles playback, still mode and the portrait.

## Before publishing

Verify the mobile menu, opening and closing both project dialogs by keyboard, restoring focus on Escape, the live and source links, and switching reduced motion on while viewing the portrait. The social image URL in `index.html` uses the current Vercel domain.
