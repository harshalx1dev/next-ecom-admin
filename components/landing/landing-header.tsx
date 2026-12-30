"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { ThemeButton } from "@/components/shell/theme-button";
import { buttonVariants } from "@/components/ui/button";
import { BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

const links = [
  { href: "#features", label: "Features", className: "" },
  { href: "#how-it-works", label: "How it works", className: "" },
  { href: "#storefront-and-api", label: "Storefront and API", className: "max-lg:hidden" },
];

export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const iconButton =
    "text-muted-foreground hover:text-foreground hover:bg-accent grid size-11 cursor-pointer place-items-center rounded-xl transition-colors duration-200";

  return (
    <header
      className="lp-header sticky top-0 z-50"
      data-scrolled={scrolled || open ? "true" : "false"}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8">
        <Link
          href="/"
          className="font-display flex min-h-11 items-center gap-2.5 rounded-lg text-xl font-bold tracking-[-0.02em]"
          aria-label={`${BRAND_NAME} home`}
        >
          <BrandMark className="size-8" />
          <BrandWordmark />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-11 items-center rounded-xl px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-200",
                link.className
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeButton className={iconButton} showLabel={false} />
          <Link
            href="/sign-in"
            className={cn(buttonVariants({ variant: "ghost" }), "hidden md:inline-flex")}
          >
            Sign in
          </Link>
          <Link href="/sign-up" className={cn(buttonVariants(), "hidden md:inline-flex")}>
            Create an account
          </Link>
          <button
            type="button"
            className={cn(iconButton, "md:hidden")}
            aria-expanded={open}
            aria-controls="landing-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="landing-menu" className="mx-auto max-w-[1200px] px-5 pb-5 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="hover:bg-accent flex h-12 items-center rounded-xl px-3 text-base font-medium"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid gap-2.5">
            <Link href="/sign-up" className={cn(buttonVariants({ size: "lg" }), "h-12")}>
              Create an account
            </Link>
            <Link href="/sign-in" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12")}>
              Sign in
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
