import type { EducationItem } from "@/data/portfolio";
import { Section } from "@/components/Section";

interface EducationSectionProps {
  items: EducationItem[];
}

export function EducationSection({ items }: EducationSectionProps) {
  return (
    <Section id="education-heading" title="Education">
      <div className="space-y-4 sm:space-y-3">
        {items.map((item) => (
          <div
            key={item.institution}
            className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
          >
            <div className="text-[15.5px] leading-snug text-[#141413] sm:text-[16px]">
              <p className="font-semibold">{item.institution}</p>
              <p className="italic text-[#3d3c38]">{item.degree}</p>
            </div>
            <p className="shrink-0 text-[13.5px] tabular-nums text-[#6b6a65] sm:text-sm">
              {item.year}
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
