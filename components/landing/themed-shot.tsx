import Image from "next/image";
import { cn } from "@/lib/utils";

export interface ShotSpec {
  name: "overview" | "products" | "variants" | "orders";
  width: number;
  height: number;
  alt: string;
}

interface ThemedShotProps {
  shot: ShotSpec;
  sizes: string;
  priority?: boolean;
  className?: string;
}

/**
 * A real screenshot of the admin in both themes. The one matching the active
 * theme is shown (CSS swap on the .dark class); the other is never displayed,
 * and lazy ones are not downloaded.
 */
export function ThemedShot({ shot, sizes, priority = false, className }: ThemedShotProps) {
  const shared = {
    width: shot.width,
    height: shot.height,
    sizes,
    priority,
    quality: 80,
  };
  return (
    <>
      <Image
        {...shared}
        src={`/landing/${shot.name}-light.webp`}
        alt={shot.alt}
        className={cn("lp-frame-img block h-auto w-full dark:hidden", className)}
      />
      <Image
        {...shared}
        src={`/landing/${shot.name}-dark.webp`}
        alt={shot.alt}
        className={cn("lp-frame-img hidden h-auto w-full dark:block", className)}
      />
    </>
  );
}
