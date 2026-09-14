# Portfolio

Interactive 3D personal site. A live solar system sits behind glass UI panels, and each section of the site maps to a planet you fly toward as you navigate.

## Features

- Six routes: Home, About, Projects, Skills, Education, and Contact
- Three.js solar system via React Three Fiber, with camera lerp, scroll-to-zoom, and bloom on the starfield
- Glass-style panels and Framer Motion project cards
- Projects page with expandable cards and a modal linking to live Odin Project builds
- Contact page with email copy, GitHub, LinkedIn, and resume download

## Tech stack

- React 19, Vite, React Router
- Tailwind CSS
- Three.js, React Three Fiber, Drei, postprocessing
- Framer Motion, Lucide, React Icons

## Getting started

```bash
cd Portfolio
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Demo

- https://dionmachado-portfolio.vercel.app/
