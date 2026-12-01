import heroAsset from "@/assets/gym-page-background.png.asset.json";
import type { ReactElement } from "react";

/**
 * Renders the dimmed gym image behind the home page.
 * @returns Decorative background media.
 */
export function PageBackground(): ReactElement {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <img src={heroAsset.url} alt="" className="size-full object-cover object-center opacity-35" />
      <div className="page-wash absolute inset-0" />
    </div>
  );
}
