import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { getPublishedActivities } from "./supabase";

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(),
}));

const createClientMock = vi.mocked(createClient);

const url = "https://example.supabase.co";
const key = "anon-key";

type QueryResult = {
  data: unknown;
  error: { message: string } | null;
};

function stubQuery(result: QueryResult) {
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockResolvedValue(result),
  };
  const from = vi.fn().mockReturnValue(query);

  createClientMock.mockReturnValue({
    from,
  } as unknown as ReturnType<typeof createClient>);

  return { query, from };
}

describe("getPublishedActivities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", key);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reports missing configuration without creating a client when the URL is empty", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    await expect(getPublishedActivities()).resolves.toEqual({
      activities: [],
      error: "Supabase is not configured.",
    });
    expect(createClientMock).not.toHaveBeenCalled();
  });

  it("reports missing configuration without creating a client when the anon key is empty", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");

    await expect(getPublishedActivities()).resolves.toEqual({
      activities: [],
      error: "Supabase is not configured.",
    });
    expect(createClientMock).not.toHaveBeenCalled();
  });

  it("requests only public fields of published activities, newest first", async () => {
    const activity = {
      id: "11111111-1111-1111-1111-111111111111",
      title: "Paragliding",
      description: "Sunset flight over Phewa Lake",
    };
    const { query, from } = stubQuery({ data: [activity], error: null });

    await expect(getPublishedActivities()).resolves.toEqual({
      activities: [activity],
      error: null,
    });

    expect(createClientMock).toHaveBeenCalledWith(url, key);
    expect(from).toHaveBeenCalledWith("listings");
    expect(query.select).toHaveBeenCalledWith("id, title, description");
    expect(query.eq).toHaveBeenNthCalledWith(1, "listing_type", "activity");
    expect(query.eq).toHaveBeenNthCalledWith(2, "status", "published");
    expect(query.order).toHaveBeenCalledWith("created_at", {
      ascending: false,
    });
  });

  it("normalizes a null data response to an empty list", async () => {
    stubQuery({ data: null, error: null });

    await expect(getPublishedActivities()).resolves.toEqual({
      activities: [],
      error: null,
    });
  });

  it("returns a database error message and no activities", async () => {
    stubQuery({ data: null, error: { message: "permission denied" } });

    await expect(getPublishedActivities()).resolves.toEqual({
      activities: [],
      error: "permission denied",
    });
  });
});
