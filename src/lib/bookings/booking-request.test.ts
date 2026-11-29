import { describe, expect, it } from "vitest";
import {
  buildOfferSnapshot,
  calculateBookingTotal,
  validateBookingRequest,
} from "./booking-request";

describe("calculateBookingTotal", () => {
  it("calculates plain totals", () => {
    expect(calculateBookingTotal(1500, 2)).toBe(3000);
    expect(calculateBookingTotal(99.99, 3)).toBe(299.97);
  });
});

describe("validateBookingRequest", () => {
  it("accepts a valid booking request", () => {
    const result = validateBookingRequest({
      customerName: "Ada Lovelace",
      contactType: "email",
      contactValue: "ada@example.com",
      requestedDate: "2026-12-01",
      participantCount: "2",
    });
    expect(result).toEqual({
      ok: true,
      value: {
        customerName: "Ada Lovelace",
        contactType: "email",
        contactValue: "ada@example.com",
        requestedDate: "2026-12-01",
        participantCount: 2,
      },
    });
  });

  it("rejects invalid input", () => {
    expect(validateBookingRequest({ customerName: "A", contactType: "email", contactValue: "a@b.com", requestedDate: "2026-12-01", participantCount: 1 }).ok).toBe(false);
    expect(validateBookingRequest({ customerName: "Ada", contactType: "sms", contactValue: "123", requestedDate: "2026-12-01", participantCount: 1 }).ok).toBe(false);
    expect(validateBookingRequest({ customerName: "Ada", contactType: "email", contactValue: "bad", requestedDate: "2026-12-01", participantCount: 1 }).ok).toBe(false);
    expect(validateBookingRequest({ customerName: "Ada", contactType: "phone", contactValue: "12", requestedDate: "2026-12-01", participantCount: 1 }).ok).toBe(false);
    expect(validateBookingRequest({ customerName: "Ada", contactType: "email", contactValue: "a@b.com", requestedDate: "2026-2-30", participantCount: 1 }).ok).toBe(false);
    expect(validateBookingRequest({ customerName: "Ada", contactType: "email", contactValue: "a@b.com", requestedDate: "2026-12-01", participantCount: 0 }).ok).toBe(false);
  });
});

describe("buildOfferSnapshot", () => {
  it("captures immutable booking terms and total", () => {
    const snapshot = buildOfferSnapshot({
      offerId: "offer-1",
      listingId: "listing-1",
      listingTitle: "Paragliding",
      vendorDisplayName: "Acme",
      inclusions: ["Guide"],
      exclusions: ["Lunch"],
      priceBasis: "per_participant",
      currency: "NPR",
      vendorAmount: 1000,
      commissionAmount: 500,
      customerUnitPrice: 1500,
      version: 3,
      participantCount: 2,
    });

    expect(snapshot).toEqual({
      offer_id: "offer-1",
      listing_id: "listing-1",
      activity_title: "Paragliding",
      vendor_display_name: "Acme",
      inclusions: ["Guide"],
      exclusions: ["Lunch"],
      price_basis: "per_participant",
      currency: "NPR",
      vendor_amount: 1000,
      commission_amount: 500,
      customer_unit_price: 1500,
      participant_count: 2,
      total: 3000,
      offer_version: 3,
    });
  });
});
