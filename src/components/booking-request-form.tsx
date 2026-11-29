"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { submitBookingRequest, type BookingFormState } from "@/app/activities/[id]/actions";
import { formatCustomerUnitPrice } from "@/lib/offers/public-offers";
import { calculateBookingTotal } from "@/lib/bookings/booking-request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  listingId: string;
  listingTitle: string;
  offerId: string;
  offerVersion: number;
  currency: string;
  customerUnitPrice: number;
};

const initialState: BookingFormState = { status: "idle" };

export function BookingRequestForm({
  listingId,
  listingTitle,
  offerId,
  offerVersion,
  currency,
  customerUnitPrice,
}: Props) {
  const [state, action, pending] = useActionState(submitBookingRequest, initialState);
  const [participantCount, setParticipantCount] = useState(1);
  const total = useMemo(
    () => calculateBookingTotal(customerUnitPrice, Math.max(1, participantCount || 1)),
    [customerUnitPrice, participantCount],
  );

  useEffect(() => {
    if (state.status === "success") toast.success("Booking request submitted.");
    if (state.status === "error") toast.error(state.error);
  }, [state]);

  if (state.status === "success") {
    return (
      <div className="rounded-lg border bg-muted/30 p-4 text-sm" role="status">
        <p className="font-medium">Request received.</p>
        <p className="text-muted-foreground">
          Reference: <span className="font-mono text-foreground">{state.reference}</span>
        </p>
        <p className="mt-2 text-muted-foreground">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4 rounded-lg border p-4">
      <input type="hidden" name="listingId" value={listingId} />
      <input type="hidden" name="listingTitle" value={listingTitle} />
      <input type="hidden" name="offerId" value={offerId} />
      <input type="hidden" name="offerVersion" value={String(offerVersion)} />

      <div className="space-y-1">
        <p className="text-sm font-medium">Request this offer</p>
        <p className="text-sm text-muted-foreground">
          Total: {formatCustomerUnitPrice(total, currency).replace(" / participant", "")} for{" "}
          {Math.max(1, participantCount || 1)} participant(s)
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span>Name</span>
          <Input name="customerName" required minLength={2} autoComplete="name" />
        </label>
        <label className="space-y-1 text-sm">
          <span>Contact type</span>
          <select
            name="contactType"
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            defaultValue="email"
          >
            <option value="email">Email</option>
            <option value="phone">Phone</option>
          </select>
        </label>
        <label className="space-y-1 text-sm sm:col-span-2">
          <span>Contact value</span>
          <Input name="contactValue" required autoComplete="email" />
        </label>
        <label className="space-y-1 text-sm">
          <span>Requested date</span>
          <Input name="requestedDate" type="date" required />
        </label>
        <label className="space-y-1 text-sm">
          <span>Participants</span>
          <Input
            name="participantCount"
            type="number"
            min={1}
            required
            value={participantCount}
            onChange={(e) => setParticipantCount(Number(e.target.value))}
          />
        </label>
      </div>

      {state.status === "error" ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" disabled={pending}>
        {pending ? "Submitting..." : "Request booking"}
      </Button>
    </form>
  );
}
