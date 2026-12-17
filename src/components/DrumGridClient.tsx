"use client";

import dynamic from "next/dynamic";

// DrumGrid transitively imports the Firebase JS SDK (via useScoreSave ->
// lib/firestore -> lib/firebase). Firebase's Firestore client picks the
// Node/gRPC target when the `nodejs_compat` flag is active, which relies on
// protobufjs' dynamic `Function()` based codegen. Cloudflare Workers disallow
// runtime code generation, so merely including this module in the server
// bundle causes an "EvalError: Code generation from strings disallowed"
// during SSR. Loading DrumGrid only on the client avoids that entirely.
const DrumGrid = dynamic(() => import("@/components/DrumGrid"), {
  ssr: false,
});

export default DrumGrid;
