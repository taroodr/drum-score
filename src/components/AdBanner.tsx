"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    adsbygoogle: object[];
  }
}

type AdBannerProps = {
  slot: string;
  format?: "auto" | "rectangle" | "horizontal";
  className?: string;
};

export default function AdBanner({ slot, format = "auto", className }: AdBannerProps) {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad already initialized
    }
  }, []);

  return (
    <div className={`ad-banner${className ? ` ${className}` : ""}`}>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-1785368984015044"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
