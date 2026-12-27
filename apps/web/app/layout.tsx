import "./globals.css";
import { Nav } from "./nav";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = { title: "IRL Studio", description: "Your Personal IRL Streaming Command Center", manifest: "/manifest.webmanifest" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#FFFFFF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body><Nav /><div className="pb-20 md:pb-0 md:pl-44">{children}</div></body></html>;
}
