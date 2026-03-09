import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SOP Digital BAZNAS",
  description: "Sistem Operasional Prosedur Digital BAZNAS",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body 
        className="antialiased bg-zinc-50 font-premium"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
