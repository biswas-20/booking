# 02 — Vendor offers and customer pricing

## Goal

Display each activity's available offers on its detail page with vendor identity, inclusions, exclusions, price basis, currency, and customer price. Vendor commercial and contact fields stay out of public responses, and the staff-entered `customer_unit_price` is treated as the final unit price (no commission calculation is encoded).

## Scope

- **Owns**: canonical `eligiblePublicOffer` definition/query, public/private field boundary, offer section UI on activity detail page, and server-only data helpers for public offers.
- **Depends on task 01**: activity detail page shell and route; task 01’s “no available offer / unavailable” state must reuse task 02’s canonical eligibility signal/helper (no duplicated eligibility logic).
- **Excludes task 03**: booking form, submission, immutable `offer_snapshot` creation, and stale-submission handling. Task 02 may expose `version` and public offer fields needed by task 03, but must not implement submission.
- **No auth / single-user demo**: no login, signup, or Supabase Auth.

## User Flow

1. A visitor opens a published activity detail page (task 01).
2. The page lists only eligible public offers from active vendors; each shows vendor display name, inclusions, exclusions, price basis (`Per participant`), currency, and customer unit price.
3. The visitor compares offers on that page; missing details are omitted rather than presented as included. Empty `inclusions`/`exclusions` arrays are omitted (no “None”/“Included” inference).
4. If an activity has no eligible public offers, task 01 renders the unavailable state (“Booking requests are unavailable”) using task 02’s eligibility signal; no stale/deactivated/ineligible offer is shown as bookable.
5. Private vendor amounts, commission fields, and vendor contacts are never present in rendered HTML, public data responses, client bundles, or anon-accessible DB columns.

## Canonical eligibility rule

An offer is publicly eligible only when all are true:

- `offers.available = true`
- `offers.price_basis = 'per_participant'`
- `offers.currency` is a valid 3-character value
- `offers.customer_unit_price` is finite and `>= 0`
- parent listing is `listing_type = 'activity'` and `status = 'published'`
- related vendor is `active = true` and has a non-empty `display_name`

Enforcement is defense-in-depth:
- **DB/query scope**: RLS/policies/grants and explicit query filters limit rows/columns.
- **Pure TS guard/mapper**: validates/maps rows, rejects invalid data, and is unit-tested. Both layers implement the same rule.

## Database / schema changes (`supabase/schema.sql` first)

Update `supabase/schema.sql` before writing Supabase queries/types. Scope schema changes in this task to `public.offers` and `public.vendors` only; `public.listings` and `public.submissions` hardening is owned by task 01/task 03.

Required SQL shape for offers/vendors:

```sql
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.offers FROM anon;
REVOKE ALL ON public.vendors FROM anon;

GRANT SELECT (
  id, listing_id, vendor_id, inclusions, exclusions,
  customer_unit_price, price_basis, currency, available, version, created_at
) ON public.offers TO anon;

GRANT SELECT (id, display_name, active) ON public.vendors TO anon;

-- Replace existing "anon full access" policies on these tables.
CREATE POLICY "anon public read active vendors" ON public.vendors
FOR SELECT TO anon
USING (active = true);

CREATE POLICY "anon public read eligible offers" ON public.offers
FOR SELECT TO anon
USING (
  available = true
  AND EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_id AND v.active = true
  )
  AND EXISTS (
    SELECT 1 FROM public.listings l
    WHERE l.id = listing_id AND l.listing_type = 'activity' AND l.status = 'published'
  )
);
```

Never grant anon access to `offers.vendor_amount`, `offers.commission_amount`, `offers.commission_model`, or vendor contact fields. After editing schema, tell the user to run the SQL in Supabase.

## Data access and types

- **Server-only Supabase helpers** in `src/lib/supabase/server.ts`:
  - `createPublicSupabaseClient()` uses `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
  - `createAdminSupabaseClient()` uses `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (gitignored env, never client-exposed). Task 02 uses only the public client; service-role path is reserved for future admin/private server operations.
- **Public offers module** in `src/lib/offers/public-offers.ts`:
  - Explicit column selects only; never `select('*')`.
  - Canonical eligibility guard/predicate and deterministic ordering: `customer_unit_price ASC, created_at ASC, id ASC`.
  - Narrow `PublicOffer` type containing only public fields: `id`, `listingId`, `vendorId`, `vendorDisplayName`, `inclusions`, `exclusions`, `customerUnitPrice`, `currency`, `priceBasis`, `version`, `createdAt`, and display/formatted price output.
  - Private fields (`vendor_amount`, `commission_amount`, `commission_model`, vendor contacts) must not appear in public selects, types, mappers, or component props.
- Invalid/non-finite/negative price, invalid/missing 3-char currency, unsupported `price_basis`, or missing vendor display name makes an offer ineligible.

## UI

- **Server Component** `src/components/activity-offers.tsx` takes `listingId` (or equivalent) and renders the eligible offer section. It uses shadcn/ui primitives, Tailwind tokens, semantic HTML, and mobile-first layout.
- Each offer shows vendor display name, price as `<CURRENCY> <amount> / participant` with plain formatting (whole amounts no decimals; otherwise up to 2 decimals, trim trailing zeros; no locale/grouping), and `Per participant`.
- Inclusions/exclusions render only when their arrays contain items.
- Component returns/exports enough information for task 01 to render “Booking requests are unavailable” when no eligible offers exist (no duplicated eligibility logic).
- Data-driven states: loading handled by route/Suspense boundary where used; empty/unavailable handled via task 01 signal; errors rendered as a clear error state.

## Testing / verification

- Add Vitest unit tests for pure logic in `src/lib/offers/public-offers.test.ts`: eligibility predicate, invalid-data rejection, price formatting, deterministic ordering, and public mapping shape (no private fields).
- `npm test` is currently blocked in this repo by `vitest` missing `vite` dependency; add/fix tests and note blocker if execution fails for that reason. No Playwright/Cypress.
- Required verification after implementation: `npm run lint` and `npm run build`.

## Acceptance criteria

- [ ] `supabase/schema.sql` updated first with offers/vendors RLS enablement, revoked anon grants, safe-column anon SELECT grants, and public read policies as specified.
- [ ] No private commercial/contact fields in any anon grant, public select, type, mapper, or rendered response.
- [ ] Canonical eligible-offer rule is shared and reused; task 01 unavailable state uses it.
- [ ] Offer section shows vendor name, plain formatted price, `Per participant`, and only non-empty inclusions/exclusions; deterministic ordering applied.
- [ ] Zero eligible offers produces task 01-compatible unavailable signal; no stale/ineligible offer shown as bookable.
- [ ] Pure-logic Vitest tests added; lint/build pass; no booking form/submission/snapshot work included.
