import type { ProfileLink } from "@/data/portfolio";
import { TextLink } from "@/components/TextLink";

interface HeaderProps {
  name: string;
  role: string;
  location?: string;
  summary: string;
  links: ProfileLink[];
}

export function Header({ name, role, location, summary, links }: HeaderProps) {
  return (
    <header>
      <h1 className="text-[1.65rem] font-normal leading-tight tracking-[-0.015em] text-[#141413] sm:text-[2.15rem]">
        {name}
      </h1>
      <p className="mt-1.5 text-[15.5px] italic text-[#4a4945] sm:text-base">
        <span className="block sm:inline">{role}</span>
        {location && (
          <>
            <span aria-hidden="true" className="mx-1.5 hidden sm:inline">
              ·
            </span>
            <span className="mt-0.5 block text-sm not-italic text-[#6b6a65] sm:mt-0 sm:inline sm:text-base sm:italic sm:text-[#4a4945]">
              {location}
            </span>
          </>
        )}
      </p>

      <nav aria-label="Contact and profiles">
        <ul className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[15px] text-[#6b6a65] sm:gap-x-2.5 sm:gap-y-1">
          {links.map((link, index) => (
            <li key={link.label} className="inline-flex items-center">
              <TextLink
                href={link.href}
                external={link.external}
                className="py-0.5"
              >
                {link.label}
              </TextLink>
              {index < links.length - 1 && (
                <span aria-hidden="true" className="ml-3 text-[#b8b6ae] sm:ml-2.5">
                  ·
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-5 text-[15.5px] leading-[1.68] text-[#262624] sm:mt-7 sm:text-[16.5px] sm:leading-[1.72]">
        {summary}
      </p>
    </header>
  );
}
