import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

export function Section({ id, title, children }: SectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="mt-12 border-t border-[#e5e4df] pt-8"
    >
      <h2
        id={id}
        className="mb-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#5c5b56]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
