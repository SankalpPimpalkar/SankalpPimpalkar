import { TextLink } from "@/components/TextLink";

interface FooterProps {
  name: string;
  email: string;
}

export function Footer({ name, email }: FooterProps) {
  return (
    <footer className="mt-14 flex flex-col gap-2 border-t border-[#e5e4df] pt-6 text-sm text-[#6b6a65] sm:flex-row sm:justify-between">
      <TextLink href={`mailto:${email}`}>{email}</TextLink>
      <p>© 2026 {name}</p>
    </footer>
  );
}
