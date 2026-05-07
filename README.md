# Timesheet Calculator

A clean, minimal monthly timesheet web application for tracking working hours and calculating earnings. Built with React, TypeScript, Vite and Tailwind CSS.

## Features

- Auto-generated monthly tables for any month/year
- Serbian localization (day names, DD.MM.YYYY format)
- Hourly rate input with automatic earnings calculation (RSD)
- Weekend rows highlighted
- Per-month persistence via `localStorage`
- History of all saved months with delete support
- Reset month and Save month actions
- Responsive, mobile-friendly UI

## Tech Stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS v3
- shadcn/ui (Radix primitives)
- Lucide icons
- Sonner (toasts)

## Getting Started

### Prerequisites

- Node.js 18+
- npm, pnpm, bun, or yarn

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:8080 in your browser.

### Build

```bash
npm run build
```

The production-ready output is written to `dist/`.

### Preview production build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

## Deployment

The app is a static SPA and can be deployed to any static host.

### Vercel

1. Import the repository.
2. Framework preset: **Vite**.
3. Build command: `npm run build` — output: `dist`.

### Netlify

1. Build command: `npm run build`
2. Publish directory: `dist`
3. Add a SPA redirect (`/* /index.html 200`) if using client-side routing.

### Manual

Upload the contents of `dist/` to any static file host (Nginx, S3, Cloudflare Pages, GitHub Pages, etc.).

## Project Structure

```
src/
  assets/           Images and static assets
  components/       UI components
    ui/             shadcn/ui primitives
  hooks/            Custom React hooks
  lib/              Utilities
  pages/            Route-level views
  index.css         Global styles & design tokens
  main.tsx          App entry
```

## License

MIT
