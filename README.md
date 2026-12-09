# Harshvardhan Bhusari — portfolio

Personal site of an electronics engineer (B.Tech ECE, VIT Vellore) who also writes software and photographs. One page, two halves: the engineering bench and the darkroom.

## What's on the page

| Section | What it does |
| --- | --- |
| Intro | A loader that tracks real loading, then a dot field that ripples open into the site. Plays on each load; Skip or Esc jumps straight in. The clip is a pre-recorded video (see below). |
| Hero | Name over a particle field that swirls around the cursor. |
| Spec sheet | Skills drawn as the pinout of a chip. Hover a pin. |
| Selected work | Live sites in browser windows; hover a window to scroll its capture. |
| Orbit | Every deployed site on a 3D ring you can drag. |
| Project index | All projects, filterable, with previews. |
| Ship log | Every public repo, placed in the month it started, coloured by language. |
| Sensor to screen | Technical skills as a signal chain (sense, process, learn, serve, show), each linked to the projects that use it. |
| Bench | A working oscilloscope and function generator with sound (Web Audio). |
| Signal path | Education timeline. |
| Darkroom | Photographs flying at you in 3D as you scroll. |
| Field journal | A flip-through travel journal. |
| Exposure log | Aperture, shutter and ISO from each photo's EXIF; pick a range to light up the frames shot at it. |
| Contact | Links over a smoke shader. |

Extras: ⌘K / Ctrl K opens a command menu, a phosphor cursor trail, and a hidden chaos mode (↑↑↓↓←→←→BA).

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui on Base UI · framer-motion · Lenis · three.js with @react-three/fiber · raw WebGL for the background and smoke shaders.

The animated background is the **Waves** flow shader from the [21st.dev](https://21st.dev) Shader Builder, in a "Forest" palette, drawn in plain WebGL1 (`components/ui/waves-shader.tsx`).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
npm run render:intro   # re-record public/intro/*.mp4 from the Remotion composition in video/
```

## Editing content

Almost everything lives in [`lib/data.ts`](lib/data.ts):

- `site`: name, links (email and LinkedIn are blank until filled in).
- `projects`: name, tagline, stack, repo, live URL, screenshot. The skills section counts are computed from each project's `stack`.
- `shipLog`: public repos and the date each started.
- `photos`: slug, size, caption, EXIF line and date. Each photo has three files in `public/photos/`: `slug.webp` (1800px), `slug-md.webp` (1024px) and `slug-sm.webp` (640px).

Colours are CSS variables at the top of [`app/globals.css`](app/globals.css); the shader palette is the `COLORS` array in `components/ui/waves-shader.tsx`.

## Accessibility and performance

- Respects `prefers-reduced-motion`: the intro is skipped and animations hold still.
- Interactive pieces (chip pins, knobs, skill chips, photo filters) work from the keyboard.
- Canvas and WebGL loops pause when off screen or when the tab is hidden; the background shader renders at one pixel per CSS pixel.
