import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { TopLoadingBar } from "@/components/top-loading-bar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Qsouce",
    template: "%s | Qsouce",
  },
  description:
    "A compact social study community for Bangladeshi students.",
  applicationName: "Qsouce",
  metadataBase: new URL("https://qsouce.local"),
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Qsouce",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full bg-bg text-text">
        <Providers>
          <TopLoadingBar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
