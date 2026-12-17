"use client";

import dynamic from "next/dynamic";

// Transitively imports the Firebase JS SDK (lib/auth, lib/firestore). See
// DrumGridClient.tsx / AuthButton's dynamic wrapper in SiteHeader.tsx for
// details on why this must be excluded from the SSR bundle on Cloudflare
// Workers (protobufjs codegen uses `Function()`, which Workers disallow).
const PublicProfilePageClient = dynamic(
  () => import("@/components/PublicProfilePageClient"),
  { ssr: false }
);

export default PublicProfilePageClient;
