"use server";

import { buildOfferSnapshot, validateBookingRequest } from "@/lib/bookings/booking-request";
import { isEligiblePublicOffer, parsePrice } from "@/lib/offers/public-offers";
import { createAdminSupabaseClient, hasAdminSupabaseEnv } from "@/lib/supabase/server";

export type BookingFormState =
  | { status: "idle" }
  | { status: "success"; reference: string; message: string }
  | { status: "error"; error: string };

export async function submitBookingRequest(
  _prev: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const input = {
    customerName: formData.get("customerName"),
    contactType: formData.get("contactType"),
    contactValue: formData.get("contactValue"),
    requestedDate: formData.get("requestedDate"),
    participantCount: formData.get("participantCount"),
  };
  const validation = validateBookingRequest(input);
  if (!validation.ok) return { status: "error", error: validation.error };

  const listingId = String(formData.get("listingId") ?? "");
  const offerId = String(formData.get("offerId") ?? "");
  const offerVersion = Number(formData.get("offerVersion") ?? "");
  if (!listingId || !offerId || !Number.isInteger(offerVersion) || offerVersion < 1) {
    return { status: "error", error: "Invalid booking request." };
  }

  try {
    if (!hasAdminSupabaseEnv()) {
      return {
        status: "error",
        error: "Booking is not configured. Missing SUPABASE_SERVICE_ROLE_KEY.",
      };
    }
    const supabase = createAdminSupabaseClient();
    const { data: offer, error: offerError } = await supabase
      .from("offers")
      .select(
        "id,listing_id,vendor_id,inclusions,exclusions,customer_unit_price,price_basis,currency,available,version,vendor_amount,commission_amount,commission_model,vendors!inner(display_name,active),listings!inner(title,status,listing_type)",
      )
      .eq("id", offerId)
      .eq("listing_id", listingId)
      .maybeSingle();

    if (offerError) throw offerError;
    if (!offer) {
      return { status: "error", error: "This offer is no longer available. Please review updated offers." };
    }

    const vendor = Array.isArray(offer.vendors) ? offer.vendors[0] : offer.vendors;
    const listing = Array.isArray(offer.listings) ? offer.listings[0] : offer.listings;
    const vendorDisplayName = typeof vendor?.display_name === "string" ? vendor.display_name : "";
    const vendorActive = vendor?.active === true;
    const listingTitle = typeof listing?.title === "string" ? listing.title : "";
    const listingStatus = listing?.status;
    const listingType = listing?.listing_type;

    const eligible = isEligiblePublicOffer({
      available: offer.available,
      priceBasis: offer.price_basis,
      currency: offer.currency,
      customerUnitPrice: offer.customer_unit_price,
      vendorActive,
      vendorDisplayName,
      listingStatus,
      listingType,
    });

    if (!eligible || offer.version !== offerVersion) {
      return {
        status: "error",
        error: "This offer changed or is unavailable. Please review the updated terms before requesting.",
      };
    }

    const customerUnitPrice = parsePrice(offer.customer_unit_price);
    const vendorAmount = parsePrice(offer.vendor_amount);
    const commissionAmount = parsePrice(offer.commission_amount);
    if (customerUnitPrice === null || vendorAmount === null || commissionAmount === null) {
      return { status: "error", error: "Offer pricing is incomplete. Please review updated offers." };
    }

    const snapshot = buildOfferSnapshot({
      offerId: offer.id,
      listingId: offer.listing_id,
      listingTitle,
      vendorDisplayName,
      inclusions: Array.isArray(offer.inclusions) ? offer.inclusions.filter((v): v is string => typeof v === "string") : [],
      exclusions: Array.isArray(offer.exclusions) ? offer.exclusions.filter((v): v is string => typeof v === "string") : [],
      priceBasis: "per_participant",
      currency: String(offer.currency).toUpperCase(),
      vendorAmount,
      commissionAmount,
      customerUnitPrice,
      version: offer.version,
      participantCount: validation.value.participantCount,
    });

    const { data: submission, error: insertError } = await supabase
      .from("submissions")
      .insert({
        submission_type: "booking_request",
        listing_id: listingId,
        offer_id: offerId,
        customer_name: validation.value.customerName,
        contact_type: validation.value.contactType,
        contact_value: validation.value.contactValue,
        requested_date: validation.value.requestedDate,
        participant_count: validation.value.participantCount,
        status: "pending",
        offer_snapshot: snapshot,
      })
      .select("id")
      .single();

    if (insertError || !submission) throw insertError ?? new Error("Could not save request.");

    return {
      status: "success",
      reference: submission.id,
      message:
        "Request received. Confirmation is pending. This request does not reserve capacity or guarantee a booking.",
    };
  } catch {
    return { status: "error", error: "Unable to submit booking request. Please try again." };
  }
}
