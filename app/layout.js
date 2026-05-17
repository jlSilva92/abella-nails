import "./globals.css";

// ── Metadata (SEO, Open Graph, PWA) ──────────────────────────────────────────
export const metadata = {
  title: "Ale Abella Nails — Price Calculator",
  description:
    "Professional nail service price calculator. Instant transparent pricing for Natural Overlay, Refill, and New Set services.",
  keywords: "nail studio, nail prices, manicure, nail extensions, price calculator",
  authors: [{ name: "Ale Abella Nails" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Abella Nails",
  },
  icons: {
    apple: [
      { url: "/icons/icon-152x152.png", sizes: "152x152", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    other: [
      { rel: "icon", url: "/icons/icon-32x32.png", sizes: "32x32" },
      { rel: "icon", url: "/icons/icon-192x192.png", sizes: "192x192" },
    ],
  },
  openGraph: {
    title: "Ale Abella Nails — Price Calculator",
    description: "Get an instant quote for your nail service",
    type: "website",
  },
};

// ── Viewport export (required to be separate in Next.js 14+) ─────────────────
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#2a1f16",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Abella Nails" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png" />
        <link rel="apple-touch-startup-image" href="/icons/icon-512x512.png" />
        <meta name="msapplication-TileImage" content="/icons/icon-144x144.png" />
        <meta name="msapplication-TileColor" content="#2a1f16" />
      </head>
      <body style={{ margin: 0, padding: 0, background: "#faf7f4" }}>
        {children}
      </body>
    </html>
  );
}
