import Link from "next/link";
import { BRAND } from "@/config/brand";

interface BrandLogoProps {
  inverted?: boolean;
  size?: "sm" | "md";
}

export function BrandLogo({ inverted = false, size = "md" }: BrandLogoProps) {
  const iconSize = size === "sm" ? 28 : 32;
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 group focus:outline-none"
      aria-label={`${BRAND.name} Home`}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={inverted ? "#2563EB" : "#101828"}
        />
        <path
          d="M9.5 22V10H12.7L19.3 18.2V10H22.5V22H19.3L12.7 13.8V22H9.5Z"
          fill="#FFFFFF"
        />
        <circle cx="22.5" cy="10" r="2.2" fill={inverted ? "#FFFFFF" : "#2563EB"} />
      </svg>
      <span
        className={`text-lg font-bold tracking-tight ${
          inverted ? "text-white" : "text-[#101828]"
        }`}
      >
        {BRAND.name}
      </span>
    </Link>
  );
}
