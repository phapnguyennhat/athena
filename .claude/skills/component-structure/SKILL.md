---
name: component-structure
description: Use when creating, splitting or moving React components in packages/web, writing or editing a page.tsx, adding a data hook, API call or form, or deciding which file and folder something belongs in. Also use when a .tsx file holds more than one component, or a page holds data fetching or layout markup. Not for packages/api (NestJS) or packages/app (Expo).
---

# Component structure

## Core rule

**One component per file. A page (`page.tsx`) only lists its sections. A component lives in `_components/` next to the only page (or layout) that uses it, or in `src/components/` once two or more use it. API calls live in `src/api/`.**

## Where each file goes

All paths are under `packages/web/src/`. Create a folder when its first file needs it. Folders starting with `_` are Next private folders: they never become routes.

| The thing is… | It goes in | Example |
|---|---|---|
| A page | `app/(app)/<route>/page.tsx` | `app/(app)/courses/page.tsx` |
| A component used by **one** page | `_components/` next to that page | `app/(app)/courses/_components/course-list.tsx` |
| A layout | `app/…/layout.tsx` | `app/(app)/layout.tsx` |
| A component used by **one** layout or route group | `_components/` next to it | `app/(app)/_components/app-shell.tsx` |
| A component used by **several** pages in one area | `components/<area>/` | `components/community/course-grid.tsx` |
| A component used across the whole app | `components/` | `components/page-title.tsx` |
| A shadcn primitive | `components/ui/` (from `packages/web`: `pnpm dlx shadcn@latest add <name>`) | `components/ui/button.tsx` |
| An API request function | `api/` | `api/community.ts` |
| A Zod schema and its inferred types | `schemas/` | `schemas/auth.ts` |
| A hook used by one page | `_hooks/` next to that page | `app/(app)/new-path/_hooks/use-new-path.ts` |
| A shared hook or helper | `hooks/` or `lib/` | `hooks/use-load.ts` |
| Server-only code | `lib/server/` | `lib/server/session.ts` |

Moving rule: when a second page starts using a page-local component, move it up to `components/<area>/` in the same change and update both imports.

## One component per file

- File name is the component name in kebab-case: `CourseList` → `course-list.tsx`.
- Each file exports exactly one component, as a named export. Exceptions: files Next names itself (`page.tsx`, `layout.tsx`) use a default export; `components/ui/` stays as shadcn generates it.
- Small pieces get their own file too: a list row, a quiz option, an empty state.
- A constant or type that other files need goes in a `.ts` file next to the component, not as a second export of the `.tsx` file.

## What a page contains

A page returns its sections, in order, as siblings in a fragment. When sections share data, the page calls one hook and passes the result down.

```tsx
// app/(app)/profile/page.tsx
export default function ProfilePage() {
  const { profile, error, reload, setMe } = useProfile()

  return (
    <>
      <PageTitle>Hồ sơ</PageTitle>
      {profile ? <ProfileHeader me={profile.me} onChange={setMe} /> : error ? <Retry onClick={reload} /> : <Loading />}
      <SignOutButton />
    </>
  )
}
```

A page may branch: a loading or error guard when every section needs the same record, or a switch between the steps of one flow (`new-path`). It holds no `useState`, `useEffect`, request or `<div className=…>` wrapper. The outer wrapper and the spacing come from the layout. A page that needs `useSearchParams` is only a `<Suspense>` around one component.

## Splitting a page into sections

One section per visible block, named after what it shows: header, summary, list, form.

- **Data:** data used by one section only: that section calls the hook itself. Data shared by sections: the page calls the hook.
- **States:** the section renders its own loading, empty and error states, so one failing section does not blank the page.
- **Keys:** a page whose state must not survive a route-param change renders its view with `key={id}`.

## Data access

One file per API resource in `api/`, holding plain request functions. Hooks and event handlers call those functions; components never call `fetch`. Every request goes through `apiFetch` in `api/client.ts`, which calls the Next proxy at `/api/*`. The browser never holds a token: do not add one to client code.

Read data with `useLoad(fetcher, key)` from `hooks/use-load.ts`; wait for AI jobs with `watchJob` from `lib/watch-job.ts`. Show a thrown value with `describeError` from `lib/errors.ts`.

## Forms

React Hook Form + `zodResolver`, with the `Field` component from `components/form/field.tsx` (spread `register(name)` into it). The form is its own component; submit calls a function from `api/`, never `fetch`.

The schemas in `schemas/` mirror the DTOs in `packages/api/src/modules/<resource>/dto/`: change both together. The UI is Vietnamese only, so messages and labels are written inline; there is no i18n layer.

## Before writing Next.js code

`packages/web/AGENTS.md` applies: this Next version differs from older ones, so read the guide under `node_modules/next/dist/docs/` first.

## Not in this project

No TanStack Query is installed. Do not add it just to follow this structure; ask first.

## Common mistakes

| Mistake | Fix |
|---|---|
| A component file with helper components below it | Move each to its own file in the same `_components/` folder |
| A page holds a list, a form and `useEffect` | Split into sections; move the logic to a hook |
| `fetch` inside a component or hook | Move it to a function in `api/` |
| `http://localhost:8080` in client code | Go through `api/client.ts` |
| A component used by one page placed in `src/components/` | Move it to that page's `_components/` |
| A page imports from another page's `_components/` | Move the component to `components/<area>/` |
