import Link from "next/link";
import { EmptyState } from "@/components/ui";

export default function PaymentCancelPage() {
  return (
    <div className="wrap max-w-2xl py-16">
      <EmptyState
        title="You did not pay yet"
        hint="Nothing was charged. We hold your hour for 15 minutes from when you booked it, and you can still pay in My bookings."
        action={
          <Link href="/dashboard/bookings" className="btn-main">
            See my bookings
          </Link>
        }
      />
    </div>
  );
}
