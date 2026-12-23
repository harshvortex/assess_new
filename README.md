# CNAPP Dashboard

React + Vite + TypeScript + Redux Toolkit + Tailwind CSS dashboard driven by `src/data/dashboard.json`.

## What it does

- Loads categories, tabs, and widgets from `src/data/dashboard.json` (with versioned `localStorage` persistence).
- Add new text widgets or toggle existing widgets per category from the **Add Widget** drawer.
- Changes in the drawer stay as a draft until you click **Confirm**. **Cancel**, **×**, **Escape**, or clicking outside discards them.
- Click `×` on any widget card to remove it from the dashboard (it stays unchecked in the drawer so you can add it back).
- Search widgets across categories by name from the top bar.

## Run locally

```bash
npm install
npm run dev
```

Other scripts:

- `npm test` — run unit tests (Vitest)
- `npm run build` — type-check and build for production
- `npm run preview` — serve the production build

## Folder structure

```text
src/
├── app/
│   ├── store.ts
│   └── hooks.ts
├── data/
│   └── dashboard.json
├── features/dashboard/
│   ├── types.ts
│   ├── storage.ts
│   ├── dashboardSlice.ts
│   └── dashboardSlice.test.ts
├── components/
│   ├── TopBar.tsx
│   ├── DashboardHeader.tsx
│   ├── CategorySection.tsx
│   ├── WidgetCard.tsx
│   ├── AddWidgetDrawer.tsx
│   └── charts/
│       ├── DonutChart.tsx
│       └── StackedBarChart.tsx
├── App.tsx
├── main.tsx
└── index.css
```
