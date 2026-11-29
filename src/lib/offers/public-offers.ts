export const PUBLIC_OFFER_SELECT = [
  "id",
  "listing_id",
  "vendor_id",
  "inclusions",
  "exclusions",
  "customer_unit_price",
  "price_basis",
  "currency",
  "available",
  "version",
  "created_at",
  "vendors!inner(id,display_name,active)",
].join(",");

export type PublicOfferRow = {
  id: string;
  listing_id: string;
  vendor_id: string;
  inclusions: unknown;
  exclusions: unknown;
  customer_unit_price: unknown;
  price_basis: unknown;
  currency: unknown;
  available: unknown;
  version: unknown;
  created_at: unknown;
  vendors:
    | { id: unknown; display_name: unknown; active: unknown }
    | { id: unknown; display_name: unknown; active: unknown }[]
    | null;
};

export type PublicOffer = {
  id: string;
  listingId: string;
  vendorId: string;
  vendorDisplayName: string;
  inclusions: string[];
  exclusions: string[];
  customerUnitPrice: number;
  currency: string;
  priceBasis: "per_participant";
  version: number;
  createdAt: string;
};

export type OfferEligibilityInput = {
  available: unknown;
  priceBasis: unknown;
  currency: unknown;
  customerUnitPrice: unknown;
  vendorActive: unknown;
  vendorDisplayName: unknown;
  listingStatus?: unknown;
  listingType?: unknown;
};

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function normalizeVendor(
  vendor: PublicOfferRow["vendors"],
): { id: string; displayName: string; active: boolean } | null {
  const value = Array.isArray(vendor) ? vendor[0] : vendor;
  if (!value || typeof value !== "object") return null;
  const id = typeof value.id === "string" ? value.id : "";
  const displayName = typeof value.display_name === "string" ? value.display_name.trim() : "";
  const active = value.active === true;
  if (!id || !displayName) return null;
  return { id, displayName, active };
}

export function parsePrice(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function formatCustomerUnitPrice(amount: number, currency: string): string {
  const normalizedCurrency = currency.trim().toUpperCase();
  const rounded = Math.round((amount + Number.EPSILON) * 100) / 100;
  const fixed = rounded.toFixed(2);
  const trimmed = fixed.replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
  return `${normalizedCurrency} ${trimmed} / participant`;
}

export function isEligiblePublicOffer(input: OfferEligibilityInput): boolean {
  const price = parsePrice(input.customerUnitPrice);
  const currency = typeof input.currency === "string" ? input.currency.trim() : "";
  const vendorDisplayName =
    typeof input.vendorDisplayName === "string" ? input.vendorDisplayName.trim() : "";

  if (input.available !== true) return false;
  if (input.priceBasis !== "per_participant") return false;
  if (!/^[A-Za-z]{3}$/.test(currency)) return false;
  if (price === null || price < 0) return false;
  if (input.vendorActive !== true) return false;
  if (vendorDisplayName.length === 0) return false;
  if (input.listingStatus !== undefined && input.listingStatus !== "published") return false;
  if (input.listingType !== undefined && input.listingType !== "activity") return false;
  return true;
}

export function toPublicOffer(row: PublicOfferRow): PublicOffer | null {
  const vendor = normalizeVendor(row.vendors);
  if (!vendor) return null;
  if (
    !isEligiblePublicOffer({
      available: row.available,
      priceBasis: row.price_basis,
      currency: row.currency,
      customerUnitPrice: row.customer_unit_price,
      vendorActive: vendor.active,
      vendorDisplayName: vendor.displayName,
    })
  ) {
    return null;
  }
  const price = parsePrice(row.customer_unit_price);
  const currency = typeof row.currency === "string" ? row.currency.trim().toUpperCase() : "";
  const version = typeof row.version === "number" && Number.isInteger(row.version) ? row.version : null;
  const createdAt = typeof row.created_at === "string" ? row.created_at : "";
  if (price === null || version === null || !createdAt) return null;
  if (typeof row.id !== "string" || typeof row.listing_id !== "string") return null;

  return {
    id: row.id,
    listingId: row.listing_id,
    vendorId: vendor.id,
    vendorDisplayName: vendor.displayName,
    inclusions: asStringArray(row.inclusions),
    exclusions: asStringArray(row.exclusions),
    customerUnitPrice: price,
    currency,
    priceBasis: "per_participant",
    version,
    createdAt,
  };
}

export function comparePublicOffers(a: PublicOffer, b: PublicOffer): number {
  if (a.customerUnitPrice !== b.customerUnitPrice) return a.customerUnitPrice - b.customerUnitPrice;
  const created = a.createdAt.localeCompare(b.createdAt);
  if (created !== 0) return created;
  return a.id.localeCompare(b.id);
}

export function getEligiblePublicOffers(rows: PublicOfferRow[]): PublicOffer[] {
  return rows
    .map(toPublicOffer)
    .filter((offer): offer is PublicOffer => offer !== null)
    .sort(comparePublicOffers);
}

export function hasEligiblePublicOffers(rows: PublicOfferRow[]): boolean {
  return getEligiblePublicOffers(rows).length > 0;
}
