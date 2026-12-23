"use client";

import type { AnchorHTMLAttributes } from "react";
import { track } from "@/lib/analytics";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  event: string;
  eventParams?: Record<string, string | number | boolean>;
};

// Plain <a> that sends a GA4 event when clicked. Usable from server components.
export default function TrackedLink({ event, eventParams, onClick, ...rest }: Props) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        track(event, eventParams);
        onClick?.(e);
      }}
    />
  );
}
