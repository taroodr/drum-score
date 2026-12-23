import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SeedWorkoutsLoader from "@/components/SeedWorkoutsLoader";

export const metadata: Metadata = {
  title: "Seed workouts (dev only)",
  robots: { index: false, follow: false },
};

// Developer tool for posting the official sample drills. It only exists on
// the local dev server; production builds return 404.
export default function SeedWorkoutsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <SeedWorkoutsLoader />;
}
