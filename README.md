# friend-countdown ✦

A personal countdown to when my best friend arrives in India — June 18, 2026.

---

## Run locally

```bash
npm install
npm start
# → http://localhost:3000
```

Or for auto-reload during development:
```bash
npm run dev
```

---

## Add photos

Drop two images into `public/images/`:

| File | What it should be |
|---|---|
| `photo1.jpg` | One photo (left side) |
| `photo2.jpg` | Another photo (right side) |

Any JPEG, PNG, or WebP works. Square crops look best — they're displayed as circles.

Hover over the day number to reveal them.

---

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
3. Leave all defaults → **Deploy**

Vercel auto-detects the Node.js server. No config needed beyond the included `vercel.json`.

---

## How the countdown works

The day count is calculated entirely in the browser on every page load — no backend needed for the number itself. The Express server just serves the static files.

If you open it on or after June 18, it shows a celebration state instead of a number.
