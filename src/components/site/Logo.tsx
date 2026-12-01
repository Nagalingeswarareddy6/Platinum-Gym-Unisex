import type { ReactElement } from "react";
import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/platinum-gym-neon-logo.png.asset.json";

export function Logo({ className = "h-11 w-auto sm:h-12" }: { className?: string }): ReactElement {
  return (
    <Link to="/" aria-label="Platinum Gym home" className="inline-flex shrink-0 items-center">
      <img
        src={logoAsset.url}
        alt="Platinum Gym Unisex"
        className={`${className} max-w-[180px] object-contain sm:max-w-[220px]`}
      />
    </Link>
  );
}
