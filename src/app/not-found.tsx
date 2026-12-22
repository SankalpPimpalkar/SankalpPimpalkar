import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[50rem] px-5 py-16 sm:px-8 sm:py-24">
      <h1 className="text-2xl font-normal tracking-[-0.015em] text-[#141413]">
        Page not found
      </h1>
      <p className="mt-3 text-[16px] leading-[1.7] text-[#4a4945]">
        The page you requested does not exist on this site.
      </p>
      <p className="mt-6 text-[15px]">
        <Link
          href="/"
          className="text-[#141413] underline decoration-[#b8b6ae] underline-offset-[3px] transition-colors hover:decoration-[#141413]"
        >
          Return to portfolio
        </Link>
      </p>
    </main>
  );
}
