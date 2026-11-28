# 01 — Public activity catalogue

## Goal

Publish a public activity catalogue and detail pages from staff-entered listing text and optional images. Only published activities are visible, and an activity with no available offer clearly states that booking requests are unavailable.

## User Flow

1. A visitor opens the home page and sees a list of published activities with title, description, and optional image.
2. The visitor selects an activity and opens its detail page with the full description and image.
3. If the activity has no available offer, the detail page shows "Booking requests are unavailable" instead of a booking form.
4. Draft and cancelled activities are absent from the list; direct navigation to them does not show a bookable activity.
5. Loading, empty (no published activities), and error states are handled on both pages.

## Database tables and columns used (from `@supabase/schema.sql`)

- `public.listings`: `id`, `listing_type` (filtered to `activity`), `title`, `description`, `image_url`, `status` (filtered to `published`), `created_at`.
- `public.offers`: `id`, `listing_id`, `available` — used only to decide whether the unavailable message is shown; no pricing fields are rendered by this task.
- Access boundary: replace the `anon full access` policy on `public.listings` with a published-only public `SELECT` (`listing_type = 'activity' AND status = 'published'`), and revoke anon `INSERT`/`UPDATE`/`DELETE`. Update `supabase/schema.sql` first; the anon policies must not be built on unchanged.
