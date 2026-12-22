import { Fragment } from "react";
import type { ProfileLink } from "@/data/portfolio";
import { TextLink } from "@/components/TextLink";

interface HeaderProps {
  name: string;
  role: string;
  summary: string;
  links: ProfileLink[];
}

export function Header({ name, role, summary, links }: HeaderProps) {
  return (
    <header>
      <h1 className="text-3xl font-normal leading-tight tracking-[-0.015em] text-[#141413] sm:text-[2.15rem]">
        {name}
      </h1>
      <p className="mt-1.5 text-base italic text-[#4a4945]">
        {role} · Navi Mumbai, India
      </p>

      <nav
        aria-label="Contact and profiles"
        className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] text-[#6b6a65]"
      >
        {links.map((link, index) => (
          <Fragment key={link.label}>
            {index > 0 && (
              <span aria-hidden="true" className="text-[#b8b6ae]">
                ·
              </span>
            )}
            <TextLink href={link.href} external={link.external}>
              {link.label}
            </TextLink>
          </Fragment>
        ))}
      </nav>

      <p className="mt-7 text-[16.5px] leading-[1.72] text-[#262624]">
        {summary}
      </p>
    </header>
  );
}
