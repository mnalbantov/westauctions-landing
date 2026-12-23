# westauctions-landing

Public site of AutoHub Pro (React, Vite, Tailwind).

```bash
npm install
npm run dev
```

## Backend

The site calls two endpoints of the backend (`src/site/siteRouter.ts` there). Its address is
`https://api.westauctions.online`, or `VITE_API_BASE_URL` at build time (see `.env.example`).

- `POST /api/site/portal`: customer portal (`/portal`). The customer enters the API key we gave them and gets
  their web catalogue, documentation and limits. `/portal#key=<key>` signs in directly; the key is removed from the
  address at once and kept for that browser tab only.
- `POST /api/site/t`: visitor statistics (`src/lib/analytics.ts`), shown in the admin panel under *Website visitors*.
  Buttons and links are recorded by their text; set `data-track="…"` to give one a fixed name. Form contents are never sent.

Open the site once with `?wa_staff=1` to leave your own browser out of the statistics.
