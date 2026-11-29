import { createClient } from "@supabase/supabase-js";

export type PublishedActivity = {
  id: string;
  title: string;
  description: string | null;
};

export type PublishedActivitiesResult = {
  activities: PublishedActivity[];
  error: string | null;
};

export async function getPublishedActivities(): Promise<PublishedActivitiesResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return { activities: [], error: "Supabase is not configured." };
  }

  const supabase = createClient(url, key);
  const { data, error } = await supabase
    .from("listings")
    .select("id, title, description")
    .eq("listing_type", "activity")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    return { activities: [], error: error.message };
  }

  return { activities: (data ?? []) as PublishedActivity[], error: null };
}
