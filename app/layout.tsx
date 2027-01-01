import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "transferbase — your own booking site for tourism transfers",
  description:
    "Your own booking site for tourism transfers. Your brand, your Stripe account, ready for any phone. Book 2x more trips with half the support and operation work.",
  openGraph: {
    title: "transferbase — book 2x more trips with half the support work",
    description:
      "Your own booking site for tourism transfers. Your brand, your Stripe account, ready for any phone.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
