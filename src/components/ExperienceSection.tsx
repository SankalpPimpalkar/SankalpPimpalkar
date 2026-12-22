import type { ExperienceItem } from "@/data/portfolio";
import { Section } from "@/components/Section";

interface ExperienceSectionProps {
  items: ExperienceItem[];
}

export function ExperienceSection({ items }: ExperienceSectionProps) {
  return (
    <Section id="experience-heading" title="Experience">
      <div className="space-y-7 sm:space-y-8">
        {items.map((item) => (
          <article key={`${item.company}-${item.period}`}>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <h3 className="text-[16px] leading-snug text-[#141413] sm:text-[16.5px]">
                <span className="block font-semibold sm:inline">
                  {item.company}
                </span>
                <span
                  aria-hidden="true"
                  className="mx-1.5 hidden text-[#8a8880] sm:inline"
                >
                  |
                </span>
                <span className="block font-normal italic text-[#3d3c38] sm:inline">
                  {item.role}
                </span>
              </h3>
              <p className="shrink-0 text-[13.5px] tabular-nums text-[#6b6a65] sm:text-sm">
                {item.period}
              </p>
            </div>
            <ul className="mt-2.5 list-disc space-y-2 pl-4 text-[14.75px] leading-[1.65] text-[#2c2c29] marker:text-[#9c9a92] sm:space-y-1.5 sm:pl-5 sm:text-[15.5px] sm:leading-[1.68]">
              {item.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Section>
  );
}
