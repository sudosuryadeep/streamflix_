import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  metadataBase: new URL(
    "https://streamflix.madewith.me"
  ),

  title: {
    default: "Streamflix",
    template: "%s | Streamflix",
  },

  description:
    "Discover movies and TV shows on Streamflix.",

  applicationName: "Streamflix",

  openGraph: {
    title: "Streamflix",
    description:
      "Discover movies and TV shows on Streamflix.",
    url: "https://streamflix.madewith.me",
    siteName: "Streamflix",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Streamflix",
    description:
      "Discover movies and TV shows on Streamflix.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#08080b]">
         <Header />
        {children}
      </body>
    </html>
  );
}