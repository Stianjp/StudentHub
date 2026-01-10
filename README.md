# Student Hub 2026

Administrasjonsportal for karrieredagen. Frontend i Next.js 14 (App Router), Tailwind og shadcn-lignende komponenter. Supabase håndterer autentisering, database, storage og realtime.

## Kom i gang

```bash
pnpm install # eller npm/yarn
pnpm dev
```

> Node 18.18+ kreves. Legg inn Supabase-nøkler i `.env` basert på `.env.example`.

## Struktur

- `src/app` – App Router med landingsside (`/`), bedriftsdashboard (`/company`) og admin (`/admin`).
- `src/components` – Delte UI-komponenter (button, card, tabs osv.), FloorPlan-visualisering og tabeller.
- `src/lib` – Supabase-klienter og helper-funksjoner for pakker, selskaper og desebatter.j

### Viktige konsepter

- **Autentisering**: Supabase Auth med magic link for bedrifter og domenefilter for admin. `@supabase/auth-helpers-nextjs` + server actions klar for bruk.
- **RLS**: Alle fetches går via `createSupabaseServerClient()` slik at policies håndheves på radenivå.
- **Demodata**: Sett `NEXT_PUBLIC_DEMO_COMPANY_SLUG` i `.env` for å vise bedriftssidens data uten innlogging. All informasjon hentes nå direkte fra Supabase-tabellene.
- **Plantegning**: `FloorPlan`-komponenten mottar stands (fra SVG-parser senere) og viser status/bedrift og detaljpanelet. Tomt datasett viser et nøytralt tomt-state.

## Neste steg

1. Implementer Supabase Auth (magic link) og middleware-guard for `/company` og `/admin`.
2. Fullfør upload-flyt med `@supabase/storage-js` og server actions.
3. Legg til TanStack Table-søk/filtering mot Supabase (infinite scroll) og realtime synk på debattdata.
4. Importer faktisk hall-SVG og map ID-er til stand-objekter i `FloorPlan`.
