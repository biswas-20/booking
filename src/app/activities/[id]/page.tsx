import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityOffers } from "@/components/activity-offers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublishedActivityById } from "@/lib/listings/public-listings";

export default function ActivityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
        Back to activities
      </Link>
      <Suspense fallback={<ActivityDetailLoading />}>
        <ActivityDetail params={params} />
      </Suspense>
    </main>
  );
}

async function ActivityDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let activity;
  try {
    activity = await getPublishedActivityById(id);
  } catch {
    return (
      <Card role="alert">
        <CardHeader>
          <CardTitle>Unable to load activity</CardTitle>
          <CardDescription>Please try again later.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!activity) notFound();

  return (
    <>
      <Card>
        {activity.imageUrl ? (
          <div className="relative h-64 w-full">
            <Image
              src={activity.imageUrl}
              alt={activity.title}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 1024px"
            />
          </div>
        ) : null}
        <CardHeader>
          <CardTitle className="text-2xl sm:text-3xl">{activity.title}</CardTitle>
          {activity.description ? (
            <CardDescription className="text-base leading-7">
              {activity.description}
            </CardDescription>
          ) : null}
        </CardHeader>
      </Card>
      <Suspense fallback={<OffersLoading />}>
        <ActivityOffers listingId={activity.id} listingTitle={activity.title} />
      </Suspense>
    </>
  );
}

function ActivityDetailLoading() {
  return (
    <Card aria-hidden="true">
      <div className="h-64 w-full animate-pulse bg-muted" />
      <CardHeader className="space-y-3">
        <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
      </CardHeader>
    </Card>
  );
}

function OffersLoading() {
  return (
    <Card aria-hidden="true">
      <CardHeader className="space-y-2">
        <div className="h-6 w-40 animate-pulse rounded bg-muted" />
        <div className="h-4 w-64 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent>
        <div className="h-24 animate-pulse rounded-lg bg-muted" />
      </CardContent>
    </Card>
  );
}
