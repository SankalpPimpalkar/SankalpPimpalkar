import type { ReactNode } from "react";

interface TextLinkProps {
  href: string;
  external?: boolean;
  className?: string;
  children: ReactNode;
}

const baseLinkClassName =
  "text-[#141413] underline decoration-[#b8b6ae] underline-offset-[3px] transition-colors hover:decoration-[#141413]";

export function TextLink({
  href,
  external = false,
  className,
  children,
}: TextLinkProps) {
  return (
    <a
      href={href}
      className={className ? `${baseLinkClassName} ${className}` : baseLinkClassName}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
