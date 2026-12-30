# TruvaLens · Web Client

TruvaLens is the Next.js 16 user interface for an AI-generated image detection graduation project. It enables image uploads, analysis status tracking, and access to previously generated analysis reports. The web client communicates with the independently hosted ASP.NET Core API and Python analysis worker.

## Analysis workflow

```mermaid
flowchart LR
    A[Select image] --> B[Upload]
    B --> C[Track analysis]
    C -->|Completed| D[Open report]
    C -->|Failed| E[Retry]
    E --> B
```

## Application screenshot

The actual home screen of the Next.js application running locally. An isolated test API returns an empty analysis history; this screenshot does not verify model inference or connectivity to the live API.

[![TruvaLens image upload and analysis history](docs/screenshots/analysis-home.jpg)](docs/screenshots/analysis-home.jpg)

## Technology stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + CSS Custom Properties |
| Animation | Framer Motion |
| Icons | Lucide React |
| Notifications | Sonner |
| Image upload | react-dropzone |
| HTTP | Axios |

## Local development

Use Node.js 22.12 or later and npm. The [ASP.NET Core API](https://github.com/alikorogluts/truvalens-api) and [Python analysis worker](https://github.com/alikorogluts/truvalens-worker) run separately.

Add the development API URL and the client identifier matching the API's `JWT_CLIENT_TOKEN` to the `.env.local` file at the project root.

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_CLIENT_TOKEN=replace-with-local-client-id
```

Values prefixed with `NEXT_PUBLIC_` are readable by the browser. Do not expose the JWT signing key or Supabase server key in this client-side file. Ensure the API's `ALLOWED_ORIGINS` configuration permits the development URL.

```sh
npm ci
npm run dev
```

[Open the application](http://localhost:3000). Upload a sample image and revisit the details of the same analysis from the history list. Run `npm run lint` and `npm run build` to validate the production build.

## Project structure

- The [home page](app/page.tsx) composes the upload and history components.
- [Hooks](hooks) manage uploads, retries, and result polling.
- The [Axios configuration](lib/axios.ts) defines the request URL, cookies, and client headers.
- [Types](types/analysis.types.ts) describe the fields returned by analysis responses.

## Design token system

All colors, spacing, and shadows are managed through CSS custom properties in `globals.css`. Light and dark mode follow `@media (prefers-color-scheme)` automatically, without requiring JavaScript.

### Color tokens

```css
/* Background layers */
--bg-page      /* Page background */
--bg-card      /* Card surface */
--bg-raised    /* Raised area inside cards */
--bg-sunken    /* Recessed area */

/* Borders */
--border-dim     /* Very subtle divider */
--border-base    /* Standard card border */
--border-bold    /* Emphasized border */
--border-accent  /* Green accent border */

/* Text */
--t1   /* Heading / emphasis */
--t2   /* Body / secondary */
--t3   /* Hint / disabled */

/* Semantic colors */
--green / --green-soft
--red   / --red-soft
--yellow / --yellow-soft
--blue  / --blue-soft
```

### Radius tokens

```css
--r1: 6px    /* Element inside a button */
--r2: 10px   /* Small card / pill */
--r3: 16px   /* Medium card */
--r4: 22px   /* Main card */
--r5: 30px   /* Upload area */
```

## Architectural principles

### Single Responsibility

Each component has one focused responsibility.

| Component | Responsibility |
| --- | --- |
| `ImageUpload` | File selection and upload |
| `StatusPanel` | Status presentation |
| `GaugeChart` | Radial gauge rendering only |
| `ScoreBar` | Bar rendering only |
| `Lightbox` | Full-screen image presentation only |
| `page.tsx` | State composition and layout |

### Atomic Design

```text
atoms       → GaugeChart, ScoreBar, SectionTitle, Lightbox
molecules   → ConfidenceCard, ExifCard, ImageLayersGrid, StatusPanel
organisms   → AnalysisHistory, ImageUpload
templates   → DetailHeader + layout composition
pages       → page.tsx (state + composition only)
```

### CSS token layer

Components do not use hard-coded colors. All colors are resolved through `var(--token)`. This enables automatic light and dark themes and allows theme changes to be managed centrally in one file.

## Pages

### `/` — Home page

The main interface where users upload images and view the history of their analyses.

**Workflow:**

1. The user selects or drags an image.
2. `ImageUpload` → `useImageUpload` hook → `AnalysisService.upload()`.
3. When the upload completes, `onUploadSuccess(id)` is triggered.
4. `StatusPanel` polls the analysis status.
5. Once the status reaches `Completed`, `AnalysisHistory` refreshes.

### `/analysis/[id]` — Analysis details

A report page showing all findings for a specific analysis.

**Composition:**

- `DetailHeader` — breadcrumb and final verdict.
- `ConfidenceCard` — model score, ELA, and FFT.
- `ExifCard` — metadata findings.
- `ImageLayersGrid` — four analysis layer images.

## API integration

The [authentication service](services/auth.service.ts) manages the session through `/api/v1/auth`. The [analysis service](services/analysis.service.ts) supports the following operations.

| Method | Request |
| --- | --- |
| `upload` | `POST /api/v1/analyses` |
| `getResult` | `GET /api/v1/analyses/{id}` |
| `getHistoryPage`, `getHistory` | `GET /api/v1/analyses` |

The current layer stored in `gradcamImagePath` is a simple image overlay. It does not demonstrate which regions the model focuses on, and should not be described as model attribution.

## Light / dark mode

System preferences are detected automatically through `prefers-color-scheme`, so no manual toggle is required.

| Mode | Background | Card | Text |
| --- | --- | --- | --- |
| Dark | `#0a0a0a` | `#111111` | `#ededed` |
| Light | `#eef0f5` | `#ffffff` | `#0e1117` |

## Contributing

1. Create a new branch from `main`: `git checkout -b feat/feature-name`.
2. Implement the proposed changes.
3. Run `npm run build` to check for errors.
4. Open a pull request and explain the purpose of the changes.

## Related repositories

- [TruvaLens API](https://github.com/alikorogluts/truvalens-api) — asynchronous analysis orchestration and result storage.
- [TruvaLens Worker](https://github.com/alikorogluts/truvalens-worker) — Python-based analysis processing.

### Display checks

Run `node --experimental-strip-types --test tests/analysis-display.test.mjs` with Node 22.12+ to check the neutral labels, percentage conversion and verification notice. These checks do not use a live model.
