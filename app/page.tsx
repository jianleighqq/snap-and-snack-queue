import React from "react";
import type { Metadata } from "next";
import QueueAttractScreen from "@/components/guest/QueueAttractScreen";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Live Queue",
};

export default async function HomePage() {
  const activeEvent = await db.getActiveEvent().catch(() => null);
  const registrationFormUrl = process.env.NEXT_PUBLIC_REGISTRATION_FORM_URL || "";

  return (
    <QueueAttractScreen
      initialEventName={activeEvent?.name ?? null}
      registrationFormUrl={registrationFormUrl}
    />
  );
}
