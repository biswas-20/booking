import { getPublicOffersForListing } from "@/lib/offers/get-public-offers";
import { formatCustomerUnitPrice } from "@/lib/offers/public-offers";
import { BookingRequestForm } from "@/components/booking-request-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  listingId: string;
  listingTitle: string;
};

export async function ActivityOffers({ listingId, listingTitle }: Props) {
  let offers;
  try {
    offers = await getPublicOffersForListing(listingId);
  } catch {
    return (
      <Card role="alert">
        <CardHeader>
          <CardTitle>Offers unavailable</CardTitle>
          <CardDescription>We could not load offers right now. Please try again.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (offers.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Offers</CardTitle>
          <CardDescription>Booking requests are unavailable.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <section aria-labelledby="offers-heading" className="space-y-4">
      <div className="space-y-1">
        <h2 id="offers-heading" className="text-xl font-semibold tracking-tight">
          Compare offers
        </h2>
        <p className="text-sm text-muted-foreground">
          Review inclusions, exclusions, and pricing before requesting a booking.
        </p>
      </div>
      <div className="grid gap-4">
        {offers.map((offer) => (
          <Card key={offer.id}>
            <CardHeader className="gap-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle>{offer.vendorDisplayName}</CardTitle>
                  <CardDescription>Per participant</CardDescription>
                </div>
                <Badge variant="secondary">
                  {formatCustomerUnitPrice(offer.customerUnitPrice, offer.currency)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {offer.inclusions.length > 0 ? (
                <div className="space-y-1">
                  <p className="text-sm font-medium">Inclusions</p>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground">
                    {offer.inclusions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {offer.exclusions.length > 0 ? (
                <div className="space-y-1">
                  <p className="text-sm font-medium">Exclusions</p>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground">
                    {offer.exclusions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <BookingRequestForm
                listingId={listingId}
                listingTitle={listingTitle}
                offerId={offer.id}
                offerVersion={offer.version}
                currency={offer.currency}
                customerUnitPrice={offer.customerUnitPrice}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
