# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (localhost:3000)
npm run build        # Production build (includes type checking)
npm run lint         # ESLint
```

No test framework is configured yet.

## Architecture

Single-page NextJS 14 App Router application. All UI is client-side rendered (`"use client"`) with tab-based navigation (Dashboard / Expenses / Add New) in `src/app/page.tsx`.

### Data Flow

- **Persistence**: localStorage via `src/lib/storage.ts` — no backend/API routes
- **State**: `useExpenses` hook (`src/hooks/useExpenses.ts`) owns the expense array, syncs to localStorage on every change
- **Filtering/Stats**: `useFilteredExpenses` and `useExpenseStats` are derived hooks (memoized) consuming the expense array

### Key Types

All types live in `src/types/expense.ts`. The `Category` type is a union literal — adding a new category requires updating `CATEGORIES`, `CATEGORY_COLORS`, and `CATEGORY_ICONS` in the same file.

### Components

- `Dashboard` — summary stat cards + chart container
- `SpendingChart` — recharts bar/pie (monthly trend + category breakdown)
- `ExpenseForm` — validated add/edit form with category picker
- `ExpenseList` — filterable/sortable list with inline edit and delete confirmation

### Libraries

- `recharts` for charts (bar + pie)
- `date-fns` installed but formatting uses native `Intl` APIs in `src/lib/format.ts`
- `uuid` for expense ID generation
