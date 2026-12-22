import type { SkillGroup } from "@/data/portfolio";
import { Section } from "@/components/Section";

interface SkillsSectionProps {
  groups: SkillGroup[];
}

export function SkillsSection({ groups }: SkillsSectionProps) {
  return (
    <Section id="skills-heading" title="Technical Skills">
      <dl className="space-y-3.5 text-[14.75px] leading-[1.65] sm:space-y-2.5 sm:text-[15.5px] sm:leading-[1.68]">
        {groups.map((group) => (
          <div key={group.category}>
            <dt className="block font-semibold text-[#141413] sm:inline">
              {group.category}
              <span className="hidden sm:inline">: </span>
            </dt>
            <dd className="mt-0.5 block text-[#2c2c29] sm:mt-0 sm:inline">
              {group.items}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
