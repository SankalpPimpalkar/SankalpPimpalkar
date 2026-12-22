import type { EducationItem } from "@/data/portfolio";
import { Section } from "@/components/Section";

interface EducationSectionProps {
  items: EducationItem[];
}

export function EducationSection({ items }: EducationSectionProps) {
  return (
    <Section id="education-heading" title="Education">
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.institution}
            className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between"
          >
            <div className="text-[16px] leading-snug text-[#141413]">
              <p className="font-semibold">{item.institution}</p>
              <p className="italic text-[#3d3c38]">{item.degree}</p>
            </div>
            <p className="shrink-0 text-sm tabular-nums text-[#6b6a65]">
              {item.year}
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
