import type { Metadata } from "next";
import DragonFavicon from "./DragonFavicon";

export const metadata: Metadata = {
  title: { default: "Lily Buck", template: "%s · Lily Buck" },
  icons: { icon: "/lilybee/assets/favicon.png", apple: "/lilybee/assets/apple-touch-icon.png" },
};

export default function LilybeeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DragonFavicon />
      {children}
    </>
  );
}
