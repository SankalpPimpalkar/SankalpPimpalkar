import { Fragment } from "react";
import type { ProjectItem } from "@/data/portfolio";
import { Section } from "@/components/Section";
import { TextLink } from "@/components/TextLink";

interface ProjectsSectionProps {
  items: ProjectItem[];
}

export function ProjectsSection({ items }: ProjectsSectionProps) {
  return (
    <Section id="projects-heading" title="Projects">
      <div className="space-y-8">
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
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-[16.5px] font-semibold leading-snug text-[#141413]">
                  {project.name}
                </h3>
                {projectLinks.length > 0 && (
                  <div className="flex shrink-0 items-center gap-2 text-sm text-[#6b6a65]">
                    {projectLinks.map((link, index) => (
                      <Fragment key={link.label}>
                        {index > 0 && (
                          <span aria-hidden="true" className="text-[#b8b6ae]">
                            ·
                          </span>
                        )}
                        <TextLink href={link.href} external>
                          {link.label}
                        </TextLink>
                      </Fragment>
                    ))}
                  </div>
                )}
              </div>
              <p className="mt-0.5 text-[14.5px] italic text-[#5c5b56]">
                {project.stack}
              </p>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-[15.5px] leading-[1.68] text-[#2c2c29] marker:text-[#9c9a92]">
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
