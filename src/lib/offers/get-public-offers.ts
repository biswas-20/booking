import { createPublicSupabaseClient, hasPublicSupabaseEnv } from "@/lib/supabase/server";
import {
  getEligiblePublicOffers,
  PUBLIC_OFFER_SELECT,
  type PublicOffer,
  type PublicOfferRow,
} from "./public-offers";

export async function getPublicOffersForListing(listingId: string): Promise<PublicOffer[]> {
  if (!hasPublicSupabaseEnv()) return [];
  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("offers")
    .select(PUBLIC_OFFER_SELECT)
    .eq("listing_id", listingId)
    .eq("available", true);

  if (error) throw new Error(error.message);
  return getEligiblePublicOffers((data ?? []) as unknown as PublicOfferRow[]);
}
