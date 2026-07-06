"use client";

import dynamic from "next/dynamic";

// Verovio bundles a large wasm engine; loading it only on the client keeps
// the server function (Cloudflare Worker) bundle small.
const VerovioViewer = dynamic(() => import("@/components/VerovioViewer"), {
  ssr: false,
});

export default VerovioViewer;
