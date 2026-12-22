import type { ProjectItem } from "@/data/portfolio";
import { Section } from "@/components/Section";
import { TextLink } from "@/components/TextLink";

interface ProjectsSectionProps {
  items: ProjectItem[];
}

export function ProjectsSection({ items }: ProjectsSectionProps) {
  return (
    <Section id="projects-heading" title="Projects">
      <div className="space-y-7 sm:space-y-8">
        {items.map((project) => {
          const liveUrl = project.liveUrl?.trim();
          const githubUrl = project.githubUrl?.trim();
          const projectLinks = [
            liveUrl ? { label: "Live", href: liveUrl } : null,
            githubUrl ? { label: "GitHub", href: githubUrl } : null,
          ].filter(
            (link): link is { label: string; href: string } => link !== null,
          );

          return (
            <article key={project.name}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="text-[16px] font-semibold leading-snug text-[#141413] sm:text-[16.5px]">
                  {project.name}
                </h3>
                {projectLinks.length > 0 && (
                  <ul className="flex shrink-0 items-center gap-2 text-sm text-[#6b6a65]">
                    {projectLinks.map((link, index) => (
                      <li key={link.label} className="inline-flex items-center">
                        <TextLink href={link.href} external className="py-0.5">
                          {link.label}
                        </TextLink>
                        {index < projectLinks.length - 1 && (
                          <span aria-hidden="true" className="ml-2 text-[#b8b6ae]">
                            ·
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <p className="mt-0.5 text-[14px] italic text-[#5c5b56] sm:text-[14.5px]">
                {project.stack}
              </p>
              <ul className="mt-2.5 list-disc space-y-2 pl-4 text-[14.75px] leading-[1.65] text-[#2c2c29] marker:text-[#9c9a92] sm:space-y-1.5 sm:pl-5 sm:text-[15.5px] sm:leading-[1.68]">
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
