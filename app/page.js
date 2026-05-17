"use client";

import dynamic from "next/dynamic";

// Dynamic import with no SSR — the calculator uses localStorage and
// browser APIs that are not available during server-side rendering.
const NailStudioCalculator = dynamic(
  () => import("../components/NailStudioCalculator"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#faf7f4",
          fontFamily: "'Jost', sans-serif",
          color: "#c9a96e",
          fontSize: 14,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
        }}
      >
        ✦ Loading...
      </div>
    ),
  }
);

export default function Home() {
  return <NailStudioCalculator />;
}
