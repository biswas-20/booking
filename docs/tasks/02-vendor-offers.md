# 02 — Vendor offers and customer pricing

## Goal

Display each activity's available offers on its detail page with vendor identity, inclusions, exclusions, price basis, currency, and customer price. Vendor commercial and contact fields stay out of public responses, and the staff-entered `customer_unit_price` is treated as the final unit price (no commission calculation is encoded).

## User Flow

1. A visitor opens a published activity detail page from task 01.
2. The page lists only available offers from active vendors; each shows its own vendor display name, inclusions, exclusions, price basis (`per participant`), currency, and customer unit price.
3. The visitor compares offers on that page; missing details are omitted rather than presented as included.
4. An unavailable offer, an inactive vendor's offer, or an activity with no eligible offer produces the task 01 unavailable state, not a stale bookable offer.
5. Private vendor amounts, commission fields, and vendor contacts are never present in the rendered page or public data response.

## Database tables and columns used (from `@supabase/schema.sql`)

- `public.offers`: `id`, `listing_id`, `vendor_id`, `inclusions`, `exclusions`, `customer_unit_price`, `price_basis`, `currency`, `available`, `version`. An offer is publicly eligible only when `available = true`, `price_basis = 'per_participant'`, and it has a valid 3-character `currency` and non-negative unit price.
- `public.vendors`: `id`, `display_name`, `active` (only active vendors are shown).
- `public.listings`: `id`, `title` for the parent activity context.
- Private, server-side only: `public.offers.vendor_amount`, `commission_amount`, `commission_model`; `public.vendors.contact_name`, `contact_phone`, `contact_email`.
- Access boundary: grant anon column-level `SELECT` only on the public offer and vendor columns above (row-level policies cannot hide columns), scoped to published listings and available offers; do not grant anon access to private columns.
