import type { Metadata, Viewport } from "next";
import { JsonLd } from "@/components/JsonLd";
import { getPortfolioData } from "@/lib/getPortfolioData";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, seo } = await getPortfolioData();

  return {
    title: {
      default: seo.title,
      template: `%s | ${profile.name}`,
    },
    description: seo.description,
    keywords: seo.keywords,
    authors: [{ name: profile.name, url: profile.siteUrl }],
    creator: profile.name,
    publisher: profile.name,
    category: "technology",
    metadataBase: new URL(profile.siteUrl),
    alternates: {
      canonical: "/",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: profile.siteUrl,
      siteName: profile.name,
      locale: "en_IN",
      type: "profile",
      firstName: "Sankalp",
      lastName: "Pimpalkar",
      username: "SankalpPimpalkar",
      ...(profile.imageUrl ? { images: [{ url: profile.imageUrl }] } : {}),
    },
    twitter: {
      card: profile.imageUrl ? "summary_large_image" : "summary",
      creator: seo.twitterHandle,
      title: seo.title,
      description: seo.description,
      ...(profile.imageUrl ? { images: [profile.imageUrl] } : {}),
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#fdfdfc",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#fdfdfc] text-[#141413]">
        <JsonLd />
        {children}
      </body>
    </html>
  );
}
