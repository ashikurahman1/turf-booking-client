"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { EmptyState, Loading } from "@/components/ui";
import GoalScene from "@/components/GoalScene";

export default function PaymentSuccessPage() {
  return (
    <div className="wrap max-w-2xl py-16">
      <Suspense fallback={<Loading />}>
        <Result />
      </Suspense>
    </div>
  );
}

function Result() {
  const bookingId = useSearchParams().get("bookingId");
  const [state, setState] = useState<"checking" | "paid" | "failed">("checking");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    // The server asks Stripe whether this was really paid before confirming.
    api("/payments/verify", { method: "POST", body: { bookingId } })
      .then(() => setState("paid"))
      .catch((e) => {
        setProblem((e as Error).message);
        setState("failed");
      });
  }, [bookingId]);

  if (state === "checking") return <Loading label="Checking your payment with Stripe" />;

  return (
    <EmptyState
      art={state === "paid" && <GoalScene />}
      title={state === "paid" ? "You are booked" : "We could not confirm this payment"}
      hint={
        state === "paid"
          ? "Your payment went through. The owner will confirm the game next."
          : `${problem}. If you were charged, open My bookings and check the status there.`
      }
      action={
        <Link href="/dashboard/bookings" className="btn-main">
          See my bookings
        </Link>
      }
    />
  );
}
