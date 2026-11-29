import { describe, expect, it } from "vitest";
import {
  comparePublicOffers,
  formatCustomerUnitPrice,
  getEligiblePublicOffers,
  isEligiblePublicOffer,
  toPublicOffer,
  type PublicOfferRow,
} from "./public-offers";

function makeRow(overrides: Partial<PublicOfferRow> = {}): PublicOfferRow {
  return {
    id: "offer-1",
    listing_id: "listing-1",
    vendor_id: "vendor-1",
    inclusions: ["Guide"],
    exclusions: ["Lunch"],
    customer_unit_price: "1500.00",
    price_basis: "per_participant",
    currency: "NPR",
    available: true,
    version: 1,
    created_at: "2026-01-01T00:00:00Z",
    vendors: { id: "vendor-1", display_name: "Acme Adventures", active: true },
    ...overrides,
  };
}

describe("isEligiblePublicOffer", () => {
  it("accepts a valid public offer", () => {
    expect(
      isEligiblePublicOffer({
        available: true,
        priceBasis: "per_participant",
        currency: "NPR",
        customerUnitPrice: "1500.00",
        vendorActive: true,
        vendorDisplayName: "Acme",
        listingStatus: "published",
        listingType: "activity",
      }),
    ).toBe(true);
  });

  it("rejects ineligible or invalid offers", () => {
    expect(isEligiblePublicOffer({ available: false, priceBasis: "per_participant", currency: "NPR", customerUnitPrice: 1, vendorActive: true, vendorDisplayName: "A" })).toBe(false);
    expect(isEligiblePublicOffer({ available: true, priceBasis: "per_group", currency: "NPR", customerUnitPrice: 1, vendorActive: true, vendorDisplayName: "A" })).toBe(false);
    expect(isEligiblePublicOffer({ available: true, priceBasis: "per_participant", currency: "NP", customerUnitPrice: 1, vendorActive: true, vendorDisplayName: "A" })).toBe(false);
    expect(isEligiblePublicOffer({ available: true, priceBasis: "per_participant", currency: "NPR", customerUnitPrice: -1, vendorActive: true, vendorDisplayName: "A" })).toBe(false);
    expect(isEligiblePublicOffer({ available: true, priceBasis: "per_participant", currency: "NPR", customerUnitPrice: "NaN", vendorActive: true, vendorDisplayName: "A" })).toBe(false);
    expect(isEligiblePublicOffer({ available: true, priceBasis: "per_participant", currency: "NPR", customerUnitPrice: 1, vendorActive: false, vendorDisplayName: "A" })).toBe(false);
    expect(isEligiblePublicOffer({ available: true, priceBasis: "per_participant", currency: "NPR", customerUnitPrice: 1, vendorActive: true, vendorDisplayName: " " })).toBe(false);
  });
});

describe("formatCustomerUnitPrice", () => {
  it("formats plain amounts with up to 2 decimals", () => {
    expect(formatCustomerUnitPrice(1500, "npr")).toBe("NPR 1500 / participant");
    expect(formatCustomerUnitPrice(1500.5, "USD")).toBe("USD 1500.5 / participant");
    expect(formatCustomerUnitPrice(1500.25, "USD")).toBe("USD 1500.25 / participant");
    expect(formatCustomerUnitPrice(1500.009, "USD")).toBe("USD 1500.01 / participant");
  });
});

describe("toPublicOffer", () => {
  it("maps only public fields", () => {
    const offer = toPublicOffer(makeRow({
      vendor_amount: 1200,
      commission_amount: 300,
      commission_model: "added_to_vendor_price",
    } as unknown as PublicOfferRow));
    expect(offer).not.toBeNull();
    expect(offer).toMatchObject({
      id: "offer-1",
      listingId: "listing-1",
      vendorId: "vendor-1",
      vendorDisplayName: "Acme Adventures",
      inclusions: ["Guide"],
      exclusions: ["Lunch"],
      customerUnitPrice: 1500,
      currency: "NPR",
      priceBasis: "per_participant",
      version: 1,
    });
    expect(offer).not.toHaveProperty("vendorAmount");
    expect(offer).not.toHaveProperty("commissionAmount");
    expect(offer).not.toHaveProperty("commissionModel");
  });

  it("drops invalid rows", () => {
    expect(toPublicOffer(makeRow({ currency: "NPRR" }))).toBeNull();
    expect(toPublicOffer(makeRow({ customer_unit_price: -5 }))).toBeNull();
    expect(toPublicOffer(makeRow({ vendors: { id: "v", display_name: "", active: true } }))).toBeNull();
  });
});

describe("ordering and eligibility", () => {
  it("orders deterministically by price, created_at, id", () => {
    const offers = getEligiblePublicOffers([
      makeRow({ id: "b", customer_unit_price: 1000, created_at: "2026-01-02T00:00:00Z" }),
      makeRow({ id: "a", customer_unit_price: 1000, created_at: "2026-01-01T00:00:00Z" }),
      makeRow({ id: "c", customer_unit_price: 900, created_at: "2026-01-03T00:00:00Z" }),
      makeRow({ id: "d", available: false }),
    ]);
    expect(offers.map((o) => o.id)).toEqual(["c", "a", "b"]);
  });

  it("comparePublicOffers uses id as final tiebreaker", () => {
    const a = toPublicOffer(makeRow({ id: "a", customer_unit_price: 100, created_at: "2026-01-01T00:00:00Z" }))!;
    const b = toPublicOffer(makeRow({ id: "b", customer_unit_price: 100, created_at: "2026-01-01T00:00:00Z" }))!;
    expect(comparePublicOffers(a, b)).toBeLessThan(0);
  });
});
