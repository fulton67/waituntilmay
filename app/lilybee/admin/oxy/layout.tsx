import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "work in progress for oxy",
  openGraph: { title: "work in progress for oxy", siteName: "Lily Buck", images: [{ url: "https://lilybee.site/lilybee/assets/og-oxy.jpg", width: 2400, height: 1260 }] },
  twitter: { card: "summary_large_image", images: ["https://lilybee.site/lilybee/assets/og-oxy.jpg"] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
