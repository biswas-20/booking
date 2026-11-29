import { parsePrice } from "@/lib/offers/public-offers";

export type BookingContactType = "phone" | "email";

export type BookingRequestInput = {
  customerName: unknown;
  contactType: unknown;
  contactValue: unknown;
  requestedDate: unknown;
  participantCount: unknown;
};

export type BookingRequestValidation =
  | {
      ok: true;
      value: {
        customerName: string;
        contactType: BookingContactType;
        contactValue: string;
        requestedDate: string;
        participantCount: number;
      };
    }
  | { ok: false; error: string };

export type OfferSnapshotInput = {
  offerId: string;
  listingId: string;
  listingTitle: string;
  vendorDisplayName: string;
  inclusions: string[];
  exclusions: string[];
  priceBasis: "per_participant";
  currency: string;
  vendorAmount: number;
  commissionAmount: number;
  customerUnitPrice: number;
  version: number;
  participantCount: number;
};

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function calculateBookingTotal(customerUnitPrice: number, participantCount: number): number {
  return Math.round((customerUnitPrice * participantCount + Number.EPSILON) * 100) / 100;
}

export function validateBookingRequest(input: BookingRequestInput): BookingRequestValidation {
  const customerName = typeof input.customerName === "string" ? input.customerName.trim() : "";
  if (customerName.length < 2) return { ok: false, error: "Name must be at least 2 characters." };

  const contactType = input.contactType;
  if (contactType !== "phone" && contactType !== "email") {
    return { ok: false, error: "Contact type must be phone or email." };
  }

  const contactValue = typeof input.contactValue === "string" ? input.contactValue.trim() : "";
  if (contactType === "email") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue)) {
      return { ok: false, error: "Enter a valid email address." };
    }
  } else if (contactValue.replace(/\D/g, "").length < 7) {
    return { ok: false, error: "Enter a valid phone number." };
  }

  const requestedDate = typeof input.requestedDate === "string" ? input.requestedDate.trim() : "";
  if (!isIsoDate(requestedDate)) return { ok: false, error: "Requested date must be a valid date." };

  const participantCountRaw = parsePrice(input.participantCount);
  if (
    participantCountRaw === null ||
    !Number.isInteger(participantCountRaw) ||
    participantCountRaw < 1
  ) {
    return { ok: false, error: "Participant count must be at least 1." };
  }

  return {
    ok: true,
    value: { customerName, contactType, contactValue, requestedDate, participantCount: participantCountRaw },
  };
}

export function buildOfferSnapshot(input: OfferSnapshotInput) {
  return {
    offer_id: input.offerId,
    listing_id: input.listingId,
    activity_title: input.listingTitle,
    vendor_display_name: input.vendorDisplayName,
    inclusions: input.inclusions,
    exclusions: input.exclusions,
    price_basis: input.priceBasis,
    currency: input.currency,
    vendor_amount: input.vendorAmount,
    commission_amount: input.commissionAmount,
    customer_unit_price: input.customerUnitPrice,
    participant_count: input.participantCount,
    total: calculateBookingTotal(input.customerUnitPrice, input.participantCount),
    offer_version: input.version,
  };
}
