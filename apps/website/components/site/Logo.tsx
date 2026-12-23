import Image from "next/image"
import Link from "next/link"

export const Logo = ({ href = "/" }: { href?: string }) => (
  <Link href={href} className="flex shrink-0 items-center gap-2 font-bold">
    <Image
      src="/icon.png"
      alt=""
      width={28}
      height={28}
      className="rounded-lg"
    />
    <span>bot.ts</span>
  </Link>
)
