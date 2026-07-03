import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { SelectionWatcher } from "@/components/SelectionWatcher";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Selection Translator",
  description: "Select any text on the page to translate it instantly.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        {/*
          Mounted once at the root so text-selection translation works on
          every route in the app, not just this demo page.
        */}
        <SelectionWatcher />
      </body>
    </html>
  );
}
