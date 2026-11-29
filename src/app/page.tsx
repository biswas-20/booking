import { Suspense } from "react";
import {
  ArrowDownToLine,
  BadgeCheck,
  Compass,
  LayoutGrid,
  MapPin,
  Mountain,
  Sailboat,
  Search,
  Sparkles,
  Wind,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  getPublishedActivities,
  type PublishedActivity,
} from "@/lib/supabase";

const categories = [
  { label: "All Activities", icon: LayoutGrid },
  { label: "Paragliding", icon: Wind },
  { label: "Bungee", icon: ArrowDownToLine },
  { label: "Zip-line", icon: Zap },
  { label: "Boating", icon: Sailboat },
  { label: "Trekking", icon: Mountain },
];

const stats = [
  { label: "Activities", value: "Published only" },
  { label: "Operators", value: "Verified locals" },
  { label: "Requests", value: "Pending by default" },
];

function SiteHeader() {
  return (
    <header className="border-b border-border/70 bg-card/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Compass aria-hidden="true" className="size-5" />
          </span>
          <div>
            <p className="font-heading text-base leading-tight font-semibold">
              Pokhara Adventures
            </p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin aria-hidden="true" className="size-3" />
              Pokhara, Nepal
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="h-auto gap-1.5 px-3 py-1.5">
          <MapPin aria-hidden="true" className="size-3" />
          All Pokhara Locations
        </Badge>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="border-b border-border/70 bg-linear-to-b from-secondary/80 via-background to-background">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_auto] lg:items-center lg:px-8">
        <div className="max-w-2xl space-y-5">
          <Badge
            variant="default"
            className="h-auto gap-2 px-3 py-1.5 text-[0.7rem] tracking-wide uppercase"
          >
            <Sparkles aria-hidden="true" className="size-3" />
            Live availability in Pokhara
          </Badge>
          <h1 className="font-heading text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            Explore Himalayan Adventures
          </h1>
          <p className="text-base leading-7 text-muted-foreground sm:text-lg">
            Discover activities from verified local operators with clear details
            and simple booking requests.
          </p>
        </div>
        <dl className="grid w-full max-w-md grid-cols-3 gap-4 rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm backdrop-blur">
          {stats.map(({ label, value }) => (
            <div key={label} className="space-y-1">
              <dt className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                {label}
              </dt>
              <dd className="font-heading text-sm font-semibold sm:text-base">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function ActivityCard({ activity }: { activity: PublishedActivity }) {
  return (
    <Card className="h-full gap-0 pt-0 ring-foreground/10 transition-shadow hover:shadow-md">
      <div
        aria-hidden="true"
        className="relative flex aspect-3/2 items-center justify-center bg-linear-to-br from-primary/25 via-secondary to-accent/40"
      >
        <Badge
          variant="secondary"
          className="absolute top-3 left-3 h-auto gap-1.5 px-2.5 py-1"
        >
          <BadgeCheck aria-hidden="true" className="size-3" />
          Published
        </Badge>
        <Mountain className="size-14 text-primary/50" />
      </div>
      <CardHeader className="flex flex-1 gap-2 pb-5">
        <p className="text-[0.7rem] font-semibold tracking-wider text-muted-foreground uppercase">
          Activity • Pokhara
        </p>
        <CardTitle className="text-lg leading-snug sm:text-xl">
          {activity.title}
        </CardTitle>
        {activity.description ? (
          <CardDescription className="line-clamp-2 leading-6">
            {activity.description}
          </CardDescription>
        ) : null}
      </CardHeader>
    </Card>
  );
}

function CatalogSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map(({ label }) => (
            <span
              key={label}
              className="h-9 w-24 rounded-4xl bg-muted sm:w-28"
            />
          ))}
        </div>
        <div className="flex w-full max-w-sm gap-2">
          <span className="h-10 flex-1 rounded-lg bg-muted" />
          <span className="h-10 w-20 rounded-lg bg-muted" />
        </div>
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <span className="h-4 w-32 rounded bg-muted" />
        <span className="h-4 w-48 rounded bg-muted" />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex h-96 flex-col overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10"
          >
            <div className="aspect-3/2 w-full bg-muted" />
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div className="h-3 w-24 rounded bg-muted" />
              <div className="h-5 w-4/5 rounded bg-muted" />
              <div className="h-4 w-full rounded bg-muted" />
              <div className="h-4 w-2/3 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function matchesQuery(activity: PublishedActivity, query: string) {
  if (!query) return true;
  const needle = query.toLowerCase();
  return [activity.title, activity.description].some((value) =>
    Boolean(value?.toLowerCase().includes(needle))
  );
}

async function ActivityCatalog({ query }: { query: string }) {
  const { activities, error } = await getPublishedActivities();
  const visibleActivities = activities.filter((activity) =>
    matchesQuery(activity, query)
  );

  return (
    <>
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" aria-label="Activity categories">
          {categories.map(({ label, icon: Icon }, index) => (
            <Badge
              key={label}
              variant={index === 0 ? "default" : "outline"}
              className="h-auto gap-1.5 px-3.5 py-2 text-sm"
            >
              <Icon aria-hidden="true" className="size-3.5" />
              {label}
            </Badge>
          ))}
        </div>
        <form
          action="/"
          method="get"
          role="search"
          className="flex w-full max-w-sm items-center gap-2"
        >
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              name="q"
              defaultValue={query}
              placeholder="Search adventures"
              aria-label="Search adventures"
              className="h-10 pl-9"
            />
          </div>
          <Button type="submit" size="lg">
            Search
          </Button>
        </form>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {error
            ? "Activities unavailable"
            : `Showing ${visibleActivities.length} ${visibleActivities.length === 1 ? "adventure" : "adventures"}`}
        </p>
        <p className="text-xs text-muted-foreground">
          Requests stay pending until confirmed.
        </p>
      </div>

      {error ? (
        <Card className="ring-foreground/10">
          <CardHeader>
            <CardTitle>Activities are unavailable</CardTitle>
            <CardDescription>
              We could not load activities right now. Please try again later.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : visibleActivities.length === 0 ? (
        <Card className="ring-foreground/10">
          <CardHeader>
            <CardTitle>
              {query ? "No adventures match your search" : "No published activities yet"}
            </CardTitle>
            <CardDescription>
              {query
                ? "Try a different activity name or description."
                : "Published adventures will appear here once they are available."}
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleActivities.map((activity) => (
            <li key={activity.id} className="h-full">
              <ActivityCard activity={activity} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

async function CatalogSection({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const params = await searchParams;
  const rawQuery = params.q;
  const query = (Array.isArray(rawQuery) ? rawQuery[0] : rawQuery)?.trim() ?? "";

  return <ActivityCatalog query={query} />;
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="flex min-h-full flex-col bg-background text-foreground">
      <SiteHeader />
      <Hero />
      <section
        aria-label="Published activities"
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogSection searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
