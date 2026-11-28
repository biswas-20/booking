# 04 — Demo staff booking review

## Goal

Provide demo-only staff screens to review submitted booking requests and record manual outcomes while preserving each request's immutable offer snapshot. Per the no-auth guardrail, this is a demo screen with no login and no real permission tiers.

## User Flow

1. Staff opens the demo review screen and sees booking requests grouped by status, with pending requests first.
2. Staff opens a pending request to see the reference, customer contact details, requested date, participant count, and stored offer snapshot.
3. Staff contacts the vendor and customer through an agreed external channel, then sets the status to `confirmed`, `rejected`, or `cancelled`; rejection and cancellation require a short outcome note.
4. The list and status update; customer-entered fields and the snapshot remain unchanged, so later offer edits cannot rewrite past requests.
5. Public visitors have no route to this screen and cannot read or change any submission.

## Database tables and columns used (from `@supabase/schema.sql`)

- `public.submissions`: `id` (reference), `submission_type`, `listing_id`, `offer_id`, `customer_name`, `contact_type`, `contact_value`, `requested_date`, `participant_count`, `status` (`pending`, `confirmed`, `rejected`, `cancelled`), `offer_snapshot`, `staff_outcome_note`, `created_at`.
- `public.offers`: `id`, `listing_id`, `version`, `available` for read-only context; staff outcome changes never modify this table.
- `public.listings.id`/`title` and `public.vendors.id`/`display_name` for labels in the review screen.
- Access boundary: reads and status/note updates use a server-only Supabase service-role key from a new gitignored server env var; anon has no `SELECT` or `UPDATE` on `public.submissions`. The key must never be exposed to the browser.
