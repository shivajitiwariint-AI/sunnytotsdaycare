"use client";

import Image from "next/image";
import { useLanguage } from "@/lib/i18n";

type SunLogoProps = {
  variant?: "color" | "light";
  className?: string;
};

/** Official Sunrise Day Care artwork on a transparent background. */
export default function SunLogo({ variant = "color", className = "" }: SunLogoProps) {
  const { t } = useLanguage();
  const light = variant === "light";

  return (
    <span
      className={`inline-flex shrink-0 select-none items-center ${className}`}
      aria-label={t.logo.aria}
      role="img"
    >
      <Image
        src="/images/sunrise-logo.png"
        alt=""
        width={1370}
        height={969}
        priority={!light}
        sizes={light ? "(max-width: 640px) 180px, 260px" : "(max-width: 640px) 120px, 180px"}
        className={`h-auto w-[120px] object-contain sm:w-[180px] ${light ? "w-[180px] sm:w-[260px]" : ""}`}
      />
    </span>
  );
}
