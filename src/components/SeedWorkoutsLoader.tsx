"use client";

import dynamic from "next/dynamic";

const SeedWorkouts = dynamic(() => import("@/components/SeedWorkouts"), {
  ssr: false,
});

export default SeedWorkouts;
