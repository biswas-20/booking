import { createPublicSupabaseClient, hasPublicSupabaseEnv } from "@/lib/supabase/server";
import { hasEligiblePublicOffers, PUBLIC_OFFER_SELECT, type PublicOfferRow } from "@/lib/offers/public-offers";

export type PublicActivity = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  hasEligibleOffers: boolean;
};

type ListingRow = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  created_at: string;
  offers: PublicOfferRow[] | null;
};

export async function getPublishedActivities(): Promise<PublicActivity[]> {
  if (!hasPublicSupabaseEnv()) return [];
  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("listings")
    .select(`id,title,description,image_url,created_at,offers(${PUBLIC_OFFER_SELECT})`)
    .eq("listing_type", "activity")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as ListingRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    imageUrl: row.image_url,
    hasEligibleOffers: hasEligiblePublicOffers(row.offers ?? []),
  }));
}

export type PublicActivityDetail = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  status: string;
  listingType: string;
};

export async function getPublishedActivityById(id: string): Promise<PublicActivityDetail | null> {
  if (!hasPublicSupabaseEnv()) return null;
  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("listings")
    .select("id,title,description,image_url,status,listing_type")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  if (data.listing_type !== "activity" || data.status !== "published") return null;

  return {
    id: data.id,
    title: data.title,
    description: data.description,
    imageUrl: data.image_url,
    status: data.status,
    listingType: data.listing_type,
  };
}
