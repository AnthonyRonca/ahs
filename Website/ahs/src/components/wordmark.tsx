import Image from "next/image";
import Link from "next/link";

export function CompactLogo({ homeLink = false }: { homeLink?: boolean }) {
  return (
    <Image
      src="/brand/milkshake/AHS-Compact-Transparent.svg"
      width={1402}
      height={1122}
      alt={
        homeLink ? "Affordable Handy Service home" : "Affordable Handy Service, established 2010"
      }
      loading="eager"
    />
  );
}

export function Wordmark({
  onClick,
  className = "brand",
}: {
  onClick?: () => void;
  className?: string;
}) {
  return (
    <Link
      className={className}
      href="/"
      aria-label="Affordable Handy Service home"
      onClick={onClick}
    >
      <Image
        src="/brand/milkshake/AHS-Two-Line-Transparent.svg"
        alt="Affordable Handy Service"
        width={2172}
        height={780}
        loading="eager"
      />
    </Link>
  );
}
