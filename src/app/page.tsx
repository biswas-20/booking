import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublishedActivities } from "@/lib/listings/public-listings";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Pokhara Booking</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Adventure activities</h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Browse published activities, compare vendor offers, and request a booking.
        </p>
      </div>
      <Suspense fallback={<ActivitiesLoading />}>
        <ActivitiesSection />
      </Suspense>
    </main>
  );
}

async function ActivitiesSection() {
  let activities;
  try {
    activities = await getPublishedActivities();
  } catch {
    return (
      <Card role="alert">
        <CardHeader>
          <CardTitle>Unable to load activities</CardTitle>
          <CardDescription>Please check your connection and try again.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (activities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No activities available</CardTitle>
          <CardDescription>Published activities will appear here when they are ready.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <section aria-label="Activities" className="grid gap-4 sm:grid-cols-2">
      {activities.map((activity) => (
        <Link
          key={activity.id}
          href={`/activities/${activity.id}`}
          className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Card className="h-full transition-colors group-hover:bg-muted/20">
            {activity.imageUrl ? (
              <div className="relative h-48 w-full">
                <Image
                  src={activity.imageUrl}
                  alt={activity.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 50vw"
                />
              </div>
            ) : null}
            <CardHeader className="gap-2">
              <div className="flex items-start justify-between gap-3">
                <CardTitle className="text-lg">{activity.title}</CardTitle>
                <Badge variant={activity.hasEligibleOffers ? "secondary" : "outline"}>
                  {activity.hasEligibleOffers ? "Offers available" : "Unavailable"}
                </Badge>
              </div>
              {activity.description ? (
                <CardDescription className="line-clamp-3">{activity.description}</CardDescription>
              ) : null}
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium text-primary">View details</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </section>
  );
}

function ActivitiesLoading() {
  return (
    <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
      {[0, 1].map((item) => (
        <Card key={item}>
          <div className="h-48 w-full animate-pulse bg-muted" />
          <CardHeader className="space-y-2">
            <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
