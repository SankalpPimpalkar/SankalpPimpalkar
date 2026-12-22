import type { ExperienceItem } from "@/data/portfolio";
import { Section } from "@/components/Section";

interface ExperienceSectionProps {
  items: ExperienceItem[];
}

export function ExperienceSection({ items }: ExperienceSectionProps) {
  return (
    <Section id="experience-heading" title="Experience">
      <div className="space-y-8">
        {items.map((item) => (
          <article key={`${item.company}-${item.period}`}>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="text-[16.5px] leading-snug text-[#141413]">
                <span className="font-semibold">{item.company}</span>
                <span aria-hidden="true" className="mx-1.5 text-[#8a8880]">
                  |
                </span>
                <span className="font-normal italic text-[#3d3c38]">
                  {item.role}
                </span>
              </h3>
              <p className="shrink-0 text-sm tabular-nums text-[#6b6a65]">
                {item.period}
              </p>
            </div>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-[15.5px] leading-[1.68] text-[#2c2c29] marker:text-[#9c9a92]">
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
