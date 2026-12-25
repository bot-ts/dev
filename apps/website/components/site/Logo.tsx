import Link from "next/link"

export const LogoMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
    <rect width="64" height="64" rx="15" fill="#2563eb" />
    <g fill="#fff">
      <circle cx="17.5" cy="14" r="4.5" />
      <path d="M14 21.5h7v5h17a14 14 0 0 1 0 28H20a6 6 0 0 1-6-6z" />
    </g>
    <g fill="#2563eb">
      <rect x="25" y="34.5" width="5.5" height="12" rx="2.75" />
      <rect x="37" y="34.5" width="5.5" height="12" rx="2.75" />
    </g>
  </svg>
)

export const Logo = ({ href = "/" }: { href?: string }) => (
  <Link href={href} className="flex shrink-0 items-center gap-2 font-bold">
    <LogoMark className="size-7" />
    <span>bot.ts</span>
  </Link>
)
