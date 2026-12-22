import { cacheLife, cacheTag } from "next/cache";
import { getPortfolioData } from "@/lib/getPortfolioData";

export async function JsonLd() {
  "use cache";
  cacheLife("hours");
  cacheTag("portfolio");

  const { profile, projects, skills, education, seo } =
    await getPortfolioData();

  const knowsAbout = Array.from(
    new Set(
      skills.flatMap((group) =>
        group.items.split(",").map((skill) => skill.trim()),
      ),
    ),
  );

  const sameAs = profile.links
    .filter((link) => link.external && link.href.startsWith("https://"))
    .map((link) => link.href);

  const projectSchemas = projects
    .map((project) => {
      const githubUrl = project.githubUrl?.trim();
      const liveUrl = project.liveUrl?.trim();
      const primaryUrl = liveUrl || githubUrl;

      if (!primaryUrl) {
        return null;
      }

      return {
        "@type": "SoftwareSourceCode",
        name: project.name,
        description: project.highlights[0],
        programmingLanguage: project.stack,
        author: { "@id": `${profile.siteUrl}/#person` },
        url: primaryUrl,
        ...(githubUrl ? { codeRepository: githubUrl } : {}),
      };
    })
    .filter((entry) => entry !== null);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${profile.siteUrl}/#profilepage`,
        url: profile.siteUrl,
        name: seo.title,
        description: seo.description,
        inLanguage: "en",
        mainEntity: { "@id": `${profile.siteUrl}/#person` },
        ...(projectSchemas.length > 0 ? { hasPart: projectSchemas } : {}),
      },
      {
        "@type": "Person",
        "@id": `${profile.siteUrl}/#person`,
        name: profile.name,
        jobTitle: profile.role,
        description: profile.summary,
        url: profile.siteUrl,
        email: `mailto:${profile.email}`,
        ...(profile.imageUrl ? { image: profile.imageUrl } : {}),
        address: {
          "@type": "PostalAddress",
          addressLocality: "Navi Mumbai",
          addressRegion: "Maharashtra",
          addressCountry: "IN",
        },
        ...(education[0]
          ? {
              alumniOf: {
                "@type": "CollegeOrUniversity",
                name: education[0].institution,
              },
            }
          : {}),
        knowsAbout,
        sameAs,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
