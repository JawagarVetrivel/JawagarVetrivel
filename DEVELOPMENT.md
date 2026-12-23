# Jawagar Vetrivel’s portfolio

This is a static React and TypeScript site built with Vite. It uses a local font and assets. No API keys or database are required to run it.

## Run locally

Use Node.js 22.12 or newer and npm. Run `npm ci` followed by `npm run dev`. The default development port is 3000.

Run `npm run build` to check the TypeScript and build the site into `dist/`. Run `npm run preview` to serve the production build. Vercel can use the Vite preset with the repository root as the application directory.

## Edit the design

- The main page uses the portrait from the approved concept. Open `/?portrait=original` for the same design using the unretouched photo cutout. Both images share the same aspect ratio and framing. Change the default in `components/Hero.tsx` and the preload in `index.html` together.
- `components/Nameplate.tsx` draws the custom lettering. `public/signature.svg` contains the signature.
- `components/glass.ts` handles pointer input, motion preferences, resizing and rendering. The vertex shader moves the top edge of the glass. The fragment shader computes reflections and samples the active portrait for refraction. The WebGL 2 renderer rests when the wave settles or the hero leaves the viewport.
- The `public/prism-*.webp` files provide the glass artwork for browsers without WebGL 2 and for the contact area. The responsive styles are in `index.css`.
- Edit the introduction in `components/Hero.tsx` and the biography and tools in `App.tsx`. Project descriptions, links, case studies and screenshot references are in `components/ProjectsGrid.tsx`. Profile links live in `components/Brand.tsx` and the no-script fallback of `index.html`.

## Release checks

Check both portrait options at phone and desktop sizes. Move the pointer across the glass, then enable reduced motion and confirm that the page remains still. Test the project dialogs with Enter and Escape, including focus return to the triggering project. Check the LinkedIn, GitHub and project links. Update `public/social.jpg` and the social image URL in `index.html` when changing the design or domain.
