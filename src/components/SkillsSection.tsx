import type { SkillGroup } from "@/data/portfolio";
import { Section } from "@/components/Section";

interface SkillsSectionProps {
  groups: SkillGroup[];
}

export function SkillsSection({ groups }: SkillsSectionProps) {
  return (
    <Section id="skills-heading" title="Technical Skills">
      <dl className="space-y-2.5 text-[15.5px] leading-[1.68]">
        {groups.map((group) => (
          <div key={group.category}>
            <dt className="inline font-semibold text-[#141413]">
              {group.category}:{" "}
            </dt>
            <dd className="inline text-[#2c2c29]">{group.items}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
