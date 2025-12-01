import type { Metadata } from "next";
import {
  Inter,
  JetBrains_Mono as JetBrainsMono,
  Playfair_Display as PlayfairDisplay,
} from "next/font/google";

import { cn } from "@/lib/utils";

import "./globals.css";

const display = PlayfairDisplay({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

const mono = JetBrainsMono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Chef's Table | AI-native restaurant menus",
  description:
    "Transform static PDFs into immersive, shoppable restaurant experiences powered by Gemini and Replicate.",
  metadataBase: new URL("https://chefs-table.app"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background text-foreground antialiased",
          display.variable,
          body.variable,
          mono.variable
        )}
      >
        {children}
      </body>
    </html>
  );
}
