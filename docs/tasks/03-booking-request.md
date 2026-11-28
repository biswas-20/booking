# 03 — Booking requests with immutable price snapshot

## Goal

Collect booking requests from an available offer with server-side validation, persist the agreed terms as an immutable snapshot, and show a reference with an acknowledgement that explicitly does not reserve capacity.

## User Flow

1. A visitor selects an available offer on an activity detail page and enters their name, one contact method (`phone` or `email`) and value, a requested date, and a participant count.
2. The form shows the total (`customer_unit_price` × participant count) before submission.
3. The server rechecks the selected offer's availability, `version`, and parent listing; if the offer changed or was deactivated, submission stops and the visitor sees the updated terms and price for review, with no silent substitution.
4. On success, the request is saved with its reference and a snapshot of the accepted terms; the acknowledgement reads: "Request received. Confirmation is pending. This request does not reserve capacity or guarantee a booking."
5. Later edits to the offer do not alter the saved snapshot.

## Database tables and columns used (from `@supabase/schema.sql`)

- `public.submissions`: `id` (reference), `submission_type` (`booking_request`), `listing_id`, `offer_id`, `customer_name`, `contact_type`, `contact_value`, `requested_date`, `participant_count`, `status` (`pending`), `offer_snapshot`, `staff_outcome_note` (left empty at submission), `created_at`.
- `public.offers`: `id`, `listing_id`, `vendor_id`, `inclusions`, `exclusions`, `customer_unit_price`, `price_basis`, `currency`, `available`, `version`; `vendor_amount`, `commission_amount`, and `commission_model` are read server-side for the snapshot only and are never returned publicly.
- `public.listings.title` and `public.vendors.display_name` for names stored in the snapshot; snapshot contents follow `@supabase/schema.sql` and `@docs/PRD.md`: activity/vendor names, inclusions, exclusions, price basis, currency, vendor amount, commission, customer unit price, and total.
- Access boundary: anon `INSERT` only on `public.submissions`, with a policy enforcing the `booking_request` branch of the schema `CHECK`; no anon `SELECT`, `UPDATE`, or `DELETE`. Unit-test the pure total calculation, snapshot construction, and stale-offer check with Vitest.
