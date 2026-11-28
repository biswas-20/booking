# 05 — Group outings and interest submissions

## Goal

Publish hiking/travel outings and accept name-and-contact expressions of interest with an "interest only" acknowledgement. Cancelled outings remain readable but stop accepting interest.

## User Flow

1. Staff creates an outing through demo data entry and publishes it; cancelling it sets the cancelled status instead of deleting the record.
2. A visitor opens the outing list and sees published outings with title, destination, and event date or an explicit "to be confirmed".
3. The visitor opens the detail page showing organizer name and contact, description, destination, date, meeting details, and cost description (or "to be confirmed" where absent).
4. The visitor submits their name and one contact method; the acknowledgement says interest does not confirm participation or reserve a place, and staff follow up outside the website.
5. On a cancelled outing, the page shows a cancellation label with the interest form disabled; the server also rejects any direct submission for a cancelled or draft outing.

## Database tables and columns used (from `@supabase/schema.sql`)

- `public.listings`: `id`, `listing_type` (`group_outing`), `title`, `description`, `image_url`, `destination`, `organizer_name`, `organizer_contact`, `event_date`, `meeting_details`, `cost_description`, `status` (`draft`, `published`, `cancelled`), `created_at`.
- `public.submissions`: `id`, `submission_type` (`group_interest`), `listing_id`, `customer_name`, `contact_type` (`phone` or `email`), `contact_value`, `status` (`pending`), `created_at`. Per the schema `CHECK`, `offer_id`, `requested_date`, `participant_count`, and `offer_snapshot` stay `NULL`; `staff_outcome_note` is unused.
- Access boundary: anon `SELECT` only for `listing_type = 'group_outing' AND status = 'published'` plus anon `INSERT` of `group_interest` submissions; no anon read of interest records. Staff review uses the same server-only service-role key as task 04.
