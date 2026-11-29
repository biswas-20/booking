CREATE TABLE public.listings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_type text NOT NULL
        CHECK (listing_type IN ('activity', 'group_outing')),
    title text NOT NULL,
    description text,
    image_url text,
    status text NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'cancelled')),

    -- Group outing fields
    destination text,
    organizer_name text,
    organizer_contact text,
    event_date date,
    meeting_details text,
    cost_description text,

    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.vendors (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    display_name text NOT NULL,
    contact_name text,
    contact_phone text,
    contact_email text,
    active boolean NOT NULL DEFAULT true,

    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.offers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    listing_id uuid NOT NULL
        REFERENCES public.listings(id) ON DELETE RESTRICT,

    vendor_id uuid NOT NULL
        REFERENCES public.vendors(id) ON DELETE RESTRICT,

    inclusions text[] NOT NULL DEFAULT '{}',
    exclusions text[] NOT NULL DEFAULT '{}',

    -- Private commercial fields
    vendor_amount numeric(12, 2) NOT NULL CHECK (vendor_amount >= 0),
    commission_amount numeric(12, 2) NOT NULL CHECK (commission_amount >= 0),
    customer_unit_price numeric(12, 2) NOT NULL CHECK (customer_unit_price >= 0),

    commission_model text NOT NULL
        CHECK (commission_model IN (
            'added_to_vendor_price',
            'deducted_from_selling_price'
        )),

    price_basis text NOT NULL DEFAULT 'per_participant'
        CHECK (price_basis = 'per_participant'),

    currency varchar(3) NOT NULL
        CHECK (char_length(currency) = 3),

    available boolean NOT NULL DEFAULT false,
    version integer NOT NULL DEFAULT 1 CHECK (version > 0),

    created_at timestamptz NOT NULL DEFAULT now(),

    UNIQUE (id, listing_id)
);

CREATE TABLE public.submissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    submission_type text NOT NULL
        CHECK (submission_type IN ('booking_request', 'group_interest')),

    listing_id uuid NOT NULL
        REFERENCES public.listings(id) ON DELETE RESTRICT,

    offer_id uuid,

    customer_name text NOT NULL,

    contact_type text NOT NULL
        CHECK (contact_type IN ('phone', 'email')),

    contact_value text NOT NULL,

    -- Booking-specific fields
    requested_date date,
    participant_count integer CHECK (participant_count > 0),

    status text NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'rejected', 'cancelled')),

    -- Immutable booking terms and price snapshot
    offer_snapshot jsonb,

    staff_outcome_note text,

    created_at timestamptz NOT NULL DEFAULT now(),

    FOREIGN KEY (offer_id, listing_id)
        REFERENCES public.offers(id, listing_id)
        ON DELETE RESTRICT,

    CHECK (
        (
            submission_type = 'booking_request'
            AND offer_id IS NOT NULL
            AND requested_date IS NOT NULL
            AND participant_count IS NOT NULL
            AND offer_snapshot IS NOT NULL
        )
        OR
        (
            submission_type = 'group_interest'
            AND offer_id IS NULL
            AND requested_date IS NULL
            AND participant_count IS NULL
            AND offer_snapshot IS NULL
            AND status = 'pending'
        )
    )
);

GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.listings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.submissions TO anon;

ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.offers FROM anon;
REVOKE ALL ON public.vendors FROM anon;

GRANT SELECT (
    id,
    listing_id,
    vendor_id,
    inclusions,
    exclusions,
    customer_unit_price,
    price_basis,
    currency,
    available,
    version,
    created_at
) ON public.offers TO anon;

GRANT SELECT (id, display_name, active) ON public.vendors TO anon;

CREATE POLICY "anon full access" ON public.listings
FOR ALL TO anon USING (true) WITH CHECK (true);

CREATE POLICY "anon public read active vendors" ON public.vendors
FOR SELECT TO anon
USING (active = true);

CREATE POLICY "anon public read eligible offers" ON public.offers
FOR SELECT TO anon
USING (
    available = true
    AND EXISTS (
        SELECT 1
        FROM public.vendors v
        WHERE v.id = vendor_id
          AND v.active = true
    )
    AND EXISTS (
        SELECT 1
        FROM public.listings l
        WHERE l.id = listing_id
          AND l.listing_type = 'activity'
          AND l.status = 'published'
    )
);

CREATE POLICY "anon full access" ON public.submissions
FOR ALL TO anon USING (true) WITH CHECK (true);
