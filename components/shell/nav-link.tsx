"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useLoader } from "@/contexts/loader-context";

type NavLinkProps = Omit<React.ComponentProps<typeof NextLink>, "href"> & { href: string };

// Like components/ui/link, but never starts the route loader for the page you are already on
// (the loader only stops after a path change, so it would otherwise hang).
export const NavLink = ({ href, onClick, ...props }: NavLinkProps) => {
  const pathname = usePathname();
  const { setLoading } = useLoader();

  return (
    <NextLink
      href={href}
      onClick={(event) => {
        onClick?.(event);
        const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
        if (!modified && href !== pathname) setLoading(true);
      }}
      {...props}
    />
  );
};
