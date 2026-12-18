# MadeRoot — Made by hand. Rooted in stories.

MadeRoot is an artisan and handicraft marketplace built with React, TypeScript, Tailwind CSS, Vite, and Supabase. It connects independent craftspeople with customers through editorial product discovery, **Craft Passports**, platform-protected enquiries, custom-order workflows, and dedicated dashboards for Customers (**My Roots**), Artisans (**Artisan Studio**), and Administrators.

---

## 1. Implemented Features

### Public Marketplace & Storytelling
- **Homepage** (`/`): Dismissible announcement strip, editorial hero, search bar, category explorer, featured handmade creations, Meet the Makers preview, Craft Passport spotlight, and "How MadeRoot Works" + Artisan Studio callout.
- **Explore Crafts** (`/explore`): Search by product name, description, category, material, artisan, or region; combine filters (category, min/max INR price, material, region, availability); sort (Featured, Newest, Price Low–High, Price High–Low, Name A–Z); URL-synced pagination; responsive mobile filter drawer.
- **Product Details** (`/products/:slug`): Image gallery, INR pricing, dimensions/weight/care instructions, availability & customisation badges, Save to My Roots, native share / copy-link fallback, product enquiry modal, customisation request modal, content reporting, and unavailable-item safeguards.
- **Craft Passport** (`/products/:slug/craft-passport`): Dedicated storytelling page showing materials, making process steps, origin (only when provided), inspiration, maker biography, care guidance, and a scannable QR code pointing to the public Craft Passport URL.
- **Artisan Directory & Profiles** (`/artisans`, `/artisans/:id`): Searchable, filterable directory with real published product counts and platform-only contact protection (no private emails or phone numbers exposed).
- **Information & Legal Pages**: Our Story (`/our-story`), Custom Order Requests (`/custom-orders`), Help & Contact (`/help`), Privacy Policy (`/privacy`), Terms of Use (`/terms`), and 404 page.

### Authentication & Role Dashboards
- **Authentication** (`/sign-in`, `/create-account`): Email/password login, Customer or Artisan registration (public signup never accepts `admin`), session persistence, and password reset flow.
- **Customer Dashboard — My Roots** (`/my-roots/*`): Real calculated overview counts, saved favourites, enquiry tracker with detail modal and permitted withdrawal, custom order tracker with quote acceptance/decline and cancellation, profile editor, in-app notifications, and account deletion request flow.
- **Artisan Studio** (`/studio/*`): Real studio statistics & recent activity, product management (draft/publish/unpublish/availability toggle/delete with confirmation), full Add/Edit Product form with Zod validation and Supabase Storage image upload (JPEG/PNG/WebP ≤ 5 MB, progress & alt text), enquiry management (`New -> In Review -> Responded -> Closed` with mandatory saved reply), custom-order management with INR quoting, Craft Passport completeness checker, live-preview public profile editor, and separated private account settings.
- **Administrator Dashboard** (`/admin/*`): Protected by role guard and database RLS; real overview metrics, artisan approval/rejection/suspension with mandatory audit reasons, product moderation, safe category management (activate/deactivate without breaking existing products), content reports queue, and audit log viewer.

---

## 2. Database & Application Architecture

### Frontend Structure
- `src/types/domain.ts`: Core TypeScript domain entities.
- `src/lib/supabase.ts`: Supabase client singleton & configuration detector (`isSupabaseConfigured`).
- `src/lib/validation.ts`: Zod validation schemas shared across forms.
- `src/services/api.ts`: Unified service layer routing to Supabase Auth/Postgres/Storage when configured, or an explicitly labelled browser **Demonstration Preview Mode** (`src/services/demoStore.ts` + `src/data/demoSeed.ts`) when Supabase environment variables are absent.
- `src/context/`: `AuthContext` (session + live favourites state) and `ToastContext`.
- `src/components/`: Reusable design-system primitives (`ui/`), layouts (`layout/`), and marketplace modals/cards (`marketplace/`).
- `src/pages/`: Public pages, `customer/` (My Roots), `artisan/` (Artisan Studio), and `admin/` (Administration).

### PostgreSQL / Supabase Schema (`supabase/migrations/`)
- `001_initial_schema.sql`: Defines `profiles`, `artisan_profiles`, `categories`, `products`, `product_images`, `favourites`, `enquiries`, `enquiry_messages`, `custom_order_requests`, `notifications`, `content_reports`, and `audit_logs`, plus security triggers and Row Level Security (RLS) policies.
- `002_storage_setup.sql`: Creates `product-images` (5 MB limit) and `artisan-avatars` (3 MB limit) buckets with user-scoped upload/delete policies.
- `003_catalog_enhancements.sql`: Adds `tags`, `variants`, `stock_count`, `prep_time_note`, `tradition_context`, `craft_traditions`, `source_reference`, `slug` on `artisan_profiles`, nullable `artisan_profiles.user_id` for showcase seeding, and GIN indexes on tags/materials.
- `seed.sql`: Idempotent seed script for all **15 craft categories**.
- `seed_catalog.sql`: Repeatable starter catalogue seed for **54 sample artisans** and **216 distinct products** with deterministic UUIDs (`ON CONFLICT DO NOTHING` so user edits/creations are preserved).
- `bootstrap_admin.sql`: Trusted SQL Editor script to promote a verified account to `admin` outside public registration.

See `docs/CRAFT_SOURCES.md` for full documentation distinguishing fictional demo artisan records from researched regional craft tradition references.

---

## 3. Local Development Setup

### Prerequisites
- Node.js 20+ (tested on Node v26.15.0) and npm

### Installation
```bash
npm install
```

### Environment Variables
Copy `.env.example` to `.env`:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```
> **Important:** Never expose a Supabase `service_role` key in `.env` or any `VITE_` variable.

### Running Locally
- **Demonstration Preview Mode** (no `.env` values needed): Run `npm run dev`. The announcement banner clearly indicates local browser persistence with fictional sample artisans and products.
  - Sample Customer: `ananya.demo@maderoot.example` / `Customer@123`
  - Sample Artisan: `meera.pottery@maderoot.example` / `Artisan@123`
  - Demo Moderator: `admin.demo@maderoot.example` / `Admin@Demo123`
- **Live Supabase Mode**: Populate `.env` with your project URL and anon/publishable key, apply the SQL migrations below, and restart `npm run dev`.

---

## 4. Supabase Configuration & Migrations

1. Create a new Supabase project.
2. In **SQL Editor**, run:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_storage_setup.sql`
   - `supabase/migrations/003_catalog_enhancements.sql`
   - `supabase/seed.sql`
   - `supabase/seed_catalog.sql`
3. In **Authentication -> Providers -> Email**, configure email confirmation and set **Site URL** and **Redirect URLs** to your local and production origins (`http://localhost:5173`, `https://your-domain.com`).
4. **Bootstrap First Administrator**:
   - Register a normal account through `/create-account`.
   - Open `supabase/bootstrap_admin.sql`, replace `'admin@yourdomain.com'` with that user's email, and run it in the Supabase SQL Editor.

---

## 5. Testing

Run TypeScript verification, production build, and the automated Vitest + React Testing Library suite:
```bash
npm run lint
npm run build
npm test
```

### What Requires External Credentials / Manual Verification
- Live Supabase Auth email verification, password-reset email delivery, live PostgreSQL RLS enforcement against remote Supabase APIs, and remote Supabase Storage uploads require an active Supabase project (credentials were not provided in this workspace, so automated tests verify the service layer, validation, access rules, and workflows against the local Demo Store).
- Hosting deployment requires your Vercel / Netlify / Cloudflare Pages account.

---

## 6. Deployment Preparation

SPA routing fallbacks are already included:
- `vercel.json` for Vercel
- `public/_redirects` for Netlify / Cloudflare Pages

### Production Readiness Checklist
1. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your hosting provider's environment settings (HTTPS enabled).
2. Confirm `001_initial_schema.sql`, `002_storage_setup.sql`, and `seed.sql` have been applied to the production Supabase project.
3. Confirm Supabase Auth **Site URL** and **Redirect URLs** match your HTTPS production domain.
4. Bootstrap at least one administrator via `supabase/bootstrap_admin.sql`.
5. Run `npm run lint && npm run build && npm test` and smoke-test sign-in, product publishing, image upload, and `/admin` access control in the deployed environment.
