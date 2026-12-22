# Sankalp Pimpalkar | Portfolio

Single-page, text-based, light-theme editorial serif portfolio built with Next.js (App Router, Cache Components ISR), TypeScript, Tailwind CSS, and Supabase (Postgres + Auth + Storage) with static fallback data.

## Structure

```text
├── public/
│   ├── Sankalp_Pimpalkar_Resume.pdf     # Fallback local resume PDF
│   └── googlea5594b47e56355cd.html
├── supabase/
│   ├── schema.sql                       # Tables, RLS (public read + admin write), Storage bucket
│   └── seed.sql                         # Seed matching src/data/portfolio.ts
└── src/
    ├── proxy.ts                         # Rewrites secret ADMIN_PATH & refreshes Auth cookies
    ├── app/
    │   ├── api/revalidate/route.ts      # On-demand ISR webhook (POST)
    │   ├── auth/
    │   │   ├── callback/route.ts        # Google OAuth PKCE callback
    │   │   └── signout/route.ts         # Sign out handler (POST)
    │   ├── internal-studio/             # Hidden admin route (404 if hit directly)
    │   │   ├── actions.ts               # Authenticated Server Actions + updateTag()
    │   │   ├── page.tsx
    │   │   └── types.ts
    │   ├── globals.css                  # Light-only paper theme and serif stack
    │   ├── icon.svg                     # Minimal typographic favicon
    │   ├── layout.tsx                   # Cached generateMetadata() & JsonLd
    │   ├── not-found.tsx                # Minimal 404 page
    │   ├── page.tsx                     # ISR single-page portfolio entry
    │   ├── robots.ts                    # Generated /robots.txt
    │   └── sitemap.ts                   # Cached same-origin /sitemap.xml
    ├── components/
    │   ├── admin/                       # Light-theme editorial Studio editors
    │   └── ...                          # Public portfolio Server Components
    ├── data/
    │   └── portfolio.ts                 # Typed fallback data source
    └── lib/
        ├── adminConfig.ts               # ADMIN_PATH & admin email guard
        ├── getPortfolioData.ts          # Cached Supabase fetch + fallback
        ├── supabase.ts                  # Public server client + Storage URL helper
        └── supabase/
            ├── client.ts                # @supabase/ssr browser client
            └── server.ts                # @supabase/ssr server client
```

## Environment Variables

Copy `.env.example` to `.env`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=portfolio
REVALIDATE_SECRET=your-random-secret
ADMIN_PATH=/sp-studio
```

## Hidden Admin Studio & Google OAuth Setup

The admin dashboard is only accessible at the path configured in `ADMIN_PATH` (default `/sp-studio`). Requests directly to `/internal-studio` return `404`, and admin/auth responses include `X-Robots-Tag: noindex, nofollow, noarchive`.

Authorization is enforced in **two places** for `sankalp.pimpalkar.dev@gmail.com` via Google OAuth:
1. Next.js OAuth callback + Server Actions (`requireAdmin()`).
2. Postgres & Storage RLS via `public.is_portfolio_admin()`.

### One-time Supabase Dashboard setup for Google login
1. Go to **Authentication -> Sign In / Providers -> Google**, enable Google, and paste your Google OAuth Client ID and Client Secret from Google Cloud Console.
2. In Google Cloud Console, add the Supabase callback URL shown on that screen to **Authorized redirect URIs**.
3. In Supabase **Authentication -> URL Configuration**, add these Redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://shanky.in/auth/callback`
4. Visit `http://localhost:3000/sp-studio` (or your custom `ADMIN_PATH`) and sign in with `sankalp.pimpalkar.dev@gmail.com`.

## ISR & On-Demand Revalidation

- **Automatic ISR**: `getPortfolioData()`, `page.tsx`, `generateMetadata()`, and `JsonLd` use `"use cache"` with `cacheLife("hours")` and `cacheTag("portfolio")`. `sitemap.ts` revalidates daily (`cacheLife("days")`).
- **Studio Saves**: Every Server Action calls `updateTag("portfolio")` so edits appear immediately on the live site.
- **Webhook**: Send a `POST` request to `/api/revalidate` with `Authorization: Bearer <REVALIDATE_SECRET>` (or `x-revalidate-secret: <REVALIDATE_SECRET>`) to call `revalidateTag("portfolio", "max")`.

## Commands

```bash
npm run dev    # Start local development server
npm run lint   # Run ESLint
npm run build  # Build production bundle
npm run start  # Serve production build
```
