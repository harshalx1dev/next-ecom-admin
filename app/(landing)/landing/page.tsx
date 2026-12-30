import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Check,
  Command,
  CreditCard,
  ExternalLink,
  Globe,
  Layers,
  LayoutGrid,
  Braces,
  ReceiptText,
  Smartphone,
  Store,
  SunMoon,
} from "lucide-react";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { LandingEffects } from "@/components/landing/landing-effects";
import { LandingHeader } from "@/components/landing/landing-header";
import { ThemedShot, type ShotSpec } from "@/components/landing/themed-shot";
import { buttonVariants } from "@/components/ui/button";
import { StatusChip } from "@/components/ui/status-chip";
import { BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";
import "./landing.css";

const LIVE_STORE_URL = "https://drape.harshalx1.dev";

const title = "Run every store from one place";
const description =
  "Manage the catalog, stock and orders of every store you run. Each store gets a public storefront and a REST API, with Stripe checkout.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: BRAND_NAME,
    title: `${title} | ${BRAND_NAME}`,
    description,
    url: "/",
    images: [
      {
        url: "/landing/og.png",
        width: 1200,
        height: 630,
        alt: `The ${BRAND_NAME} overview screen with a sample store's revenue chart`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | ${BRAND_NAME}`,
    description,
    images: ["/landing/og.png"],
  },
};

const SHOTS = {
  overview: {
    name: "overview",
    width: 1600,
    height: 1180,
    alt: "The Weavery overview screen for a sample store: a headline with total revenue and sales, a monthly revenue chart, top products, products in stock and orders paid versus awaiting payment. Sample data.",
  },
  products: {
    name: "products",
    width: 1600,
    height: 1000,
    alt: "The Products screen: a searchable table of twelve sample products with status, featured flag, price, category, size, color and stock, and a side panel with counts by status and category.",
  },
  variants: {
    name: "variants",
    width: 1600,
    height: 1180,
    alt: "The product editor with a Variants and stock section: four rows, each with a size, a color and a stock number, and an Add variant button. Sample data.",
  },
  orders: {
    name: "orders",
    width: 1600,
    height: 1000,
    alt: "The Orders screen: a table of sample orders with products including size and color, phone, address, total and a Paid or Awaiting payment status, and a side panel with paid and unpaid totals.",
  },
} satisfies Record<string, ShotSpec>;

/** Scroll-reveal wrapper. Content is visible without JavaScript. */
function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div data-reveal style={{ "--d": delay } as React.CSSProperties} className={className}>
      {children}
    </div>
  );
}

function Frame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "border-line bg-card overflow-hidden rounded-2xl border p-1.5 shadow-[0_30px_60px_-38px_rgba(15,18,16,0.45)] md:rounded-3xl md:p-2 dark:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]",
        className
      )}
    >
      <div className="overflow-hidden rounded-[10px] md:rounded-[16px]">{children}</div>
    </div>
  );
}

function SectionHeading({
  id,
  title,
  children,
  className,
}: {
  id?: string;
  title: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("max-w-[44rem]", className)}>
      <h2
        id={id}
        className="font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance"
      >
        {title}
      </h2>
      {children && (
        <p className="text-muted-foreground mt-4 max-w-[56ch] text-base text-pretty md:text-lg">{children}</p>
      )}
    </div>
  );
}

const iconTile =
  "lp-icon bg-secondary text-chart border-line grid size-11 shrink-0 place-items-center rounded-xl border";

function FeatureCard({
  icon: Icon,
  title,
  className,
  children,
  visual,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number; "aria-hidden"?: boolean }>;
  title: string;
  className?: string;
  children: React.ReactNode;
  visual?: React.ReactNode;
}) {
  return (
    <Reveal className={className}>
      <article className="lp-card bg-card border-line flex h-full flex-col gap-6 rounded-3xl border p-6 md:p-7">
        <div className={iconTile}>
          <Icon className="size-5" strokeWidth={1.7} aria-hidden />
        </div>
        {visual}
        <div className={visual ? "mt-auto" : undefined}>
          <h3 className="font-display text-xl font-semibold tracking-[-0.02em]">{title}</h3>
          <p className="text-muted-foreground mt-2 max-w-[46ch] text-[15px] leading-relaxed">{children}</p>
        </div>
      </article>
    </Reveal>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-surface-2 border-line inline-flex h-8 items-center rounded-full border px-3 text-[13px] font-medium">
      {children}
    </span>
  );
}

function VariantRow({
  size,
  color,
  swatch,
  stock,
}: {
  size: string;
  color: string;
  swatch: string;
  stock: number;
}) {
  return (
    <li className="lp-row bg-surface-2 border-line flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5">
      <span className="flex min-w-0 items-center gap-2.5 text-sm">
        <span aria-hidden="true" className="border-line size-3.5 shrink-0 rounded-full border" style={{ background: swatch }} />
        <span className="truncate">
          {size}, {color}
        </span>
      </span>
      {stock > 0 ? (
        <span className="num text-[13px]">
          {stock}
          <span className="text-muted-foreground"> in stock</span>
        </span>
      ) : (
        <StatusChip tone="pending">Sold out</StatusChip>
      )}
    </li>
  );
}

function StoreRow({ initial, name, current = false }: { initial: string; name: string; current?: boolean }) {
  return (
    <li
      className={cn(
        "lp-row bg-surface-2 border-line flex items-center gap-3 rounded-full border py-1.5 pr-4 pl-1.5 text-sm font-medium",
        current && "border-muted-foreground"
      )}
    >
      <span className="bg-primary text-primary-foreground grid size-7 place-items-center rounded-full text-xs font-bold">
        {initial}
      </span>
      {name}
    </li>
  );
}

function OrderRow({ item, paid = false }: { item: string; paid?: boolean }) {
  return (
    <li className="lp-row bg-surface-2 border-line flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm">
      <span className="min-w-0 truncate">{item}</span>
      <StatusChip tone={paid ? "paid" : "pending"} className="max-sm:hidden">
        {paid ? "Paid" : "Awaiting payment"}
      </StatusChip>
    </li>
  );
}

const walkthrough = [
  {
    id: "catalog",
    icon: LayoutGrid,
    title: "Set up the catalog",
    body: "Start with categories, sizes and colors. Then add products with images, a price and a category. Search the list, feature what you want shoppers to see first, and archive what you stop selling.",
    points: [
      "One list with status, price, category and stock",
      "Low stock is flagged right in the list",
      "Featured and archived switches on every product",
    ],
    shot: SHOTS.products,
  },
  {
    id: "variants",
    icon: Layers,
    title: "Add variants and stock",
    body: "Give a product size and color variants and set the stock for each one. Shoppers pick a size and a color, and they can't buy more than you have. A product with no variants sells as a single item.",
    points: ["One stock count per size and color", "Sold-out combinations can't be ordered"],
    shot: SHOTS.variants,
  },
  {
    id: "orders",
    icon: ReceiptText,
    title: "Take orders and read the numbers",
    body: "Shoppers pay on a checkout page hosted by Stripe. Each order shows up in your admin as paid or awaiting payment, with the phone, the address and the exact size and color.",
    points: [
      "Revenue counts paid orders only",
      "Monthly revenue and top products on the overview",
    ],
    shot: SHOTS.orders,
  },
] as const;

const apiRoutes = [
  { method: "GET", access: "Public", path: "/api/{storeId}/products" },
  { method: "GET", access: "Public", path: "/api/{storeId}/products/{productId}" },
  { method: "POST", access: "Admin", path: "/api/{storeId}/products" },
  { method: "PATCH", access: "Admin", path: "/api/{storeId}/products/{productId}" },
  { method: "DELETE", access: "Admin", path: "/api/{storeId}/products/{productId}" },
] as const;

export default function LandingPage() {
  const year = new Date().getFullYear();

  return (
    <div className="lp-root bg-background text-foreground min-h-screen overflow-x-clip">
      <a
        href="#main"
        className="bg-primary text-primary-foreground sr-only z-[70] rounded-xl px-4 py-2.5 text-sm font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <LandingHeader />

      <main id="main">
        {/* Hero */}
        <section aria-labelledby="hero-title" className="relative">
          <div
            aria-hidden="true"
            className="lp-grid pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-60 md:h-[720px]"
          />
          <div className="relative mx-auto max-w-[1200px] px-5 pt-12 text-center md:px-8 md:pt-20">
            <h1
              id="hero-title"
              className="lp-rise font-display mx-auto max-w-[18ch] text-[clamp(2.5rem,7vw,5.4rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance"
            >
              Run all your stores from one calm place.
            </h1>
            <p
              className="lp-rise text-muted-foreground mx-auto mt-6 max-w-[52ch] text-base text-pretty md:text-lg"
              style={{ "--i": 1 } as React.CSSProperties}
            >
              Manage the catalog, stock and orders of every store you run. Each one gets a public storefront and an API.
            </p>
            <div
              className="lp-rise mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
              style={{ "--i": 2 } as React.CSSProperties}
            >
              <Link href="/sign-up" className={cn(buttonVariants({ size: "lg" }), "h-12 px-7 text-base")}>
                Create an account
                <ArrowRight className="lp-arrow" aria-hidden="true" />
              </Link>
              <Link
                href="/sign-in"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 px-7 text-base")}
              >
                Sign in
              </Link>
            </div>
            <p className="lp-rise mt-5 text-sm" style={{ "--i": 3 } as React.CSSProperties}>
              <a
                href={LIVE_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1.5 underline decoration-[var(--border)] underline-offset-4 transition-colors duration-200 hover:decoration-current"
              >
                See a live store
                <span className="num text-[13px]">drape.harshalx1.dev</span>
                <ExternalLink className="lp-arrow-up lp-arrow size-3.5" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </p>

            <figure className="lp-rise mt-10 md:mt-14" style={{ "--i": 4 } as React.CSSProperties}>
              <div className="lp-hero-shot mx-auto max-w-[1120px]">
                <Frame>
                  <ThemedShot shot={SHOTS.overview} sizes="(min-width: 1200px) 1100px, 94vw" priority />
                </Frame>
              </div>
              <figcaption className="text-muted-foreground mt-4 text-sm">
                The overview screen, with sample data.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          aria-labelledby="features-title"
          className="mx-auto max-w-[1200px] scroll-mt-0 px-5 pt-24 md:scroll-mt-[-3rem] md:px-8 md:pt-36"
        >
          <Reveal>
            <SectionHeading id="features-title" title="Built around how a store actually runs">
              Set a store up once, then keep it running from your desk or your phone.
            </SectionHeading>
          </Reveal>

          <div className="mt-10 grid gap-4 md:mt-14 md:grid-cols-6 lg:grid-cols-12">
            <FeatureCard
              icon={Store}
              title="Several stores, one account"
              className="md:col-span-3 lg:col-span-5"
              visual={
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-2" aria-hidden="true">
                  <StoreRow initial="H" name="Harbor & Pine" current />
                  <StoreRow initial="N" name="Northfield Goods" />
                </ul>
              }
            >
              Create more than one store and switch between them from the top bar. Each store keeps its own catalog,
              orders and API.
            </FeatureCard>

            <FeatureCard
              icon={Boxes}
              title="A catalog with structure"
              className="md:col-span-3 lg:col-span-7"
              visual={
                <div className="flex flex-wrap gap-2" aria-hidden="true">
                  <Pill>Categories</Pill>
                  <Pill>Billboards</Pill>
                  <Pill>Sizes</Pill>
                  <Pill>Colors</Pill>
                  <Pill>Products with images</Pill>
                </div>
              }
            >
              Categories, billboards, sizes and colors, then products with images. Feature the products you want on the
              home page and archive the rest.
            </FeatureCard>

            <FeatureCard
              icon={Layers}
              title="Variants with stock"
              className="md:col-span-3 lg:col-span-7"
              visual={
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:max-w-md" aria-hidden="true">
                  <VariantRow size="Small" color="Black" swatch="#111111" stock={6} />
                  <VariantRow size="Medium" color="Black" swatch="#111111" stock={3} />
                  <VariantRow size="Medium" color="Navy" swatch="#1f2a44" stock={0} />
                </ul>
              }
            >
              Sell a product in size and color combinations and set the stock for each one. Shoppers can&apos;t buy more
              than you have.
            </FeatureCard>

            <FeatureCard
              icon={ReceiptText}
              title="Orders and revenue"
              className="md:col-span-3 lg:col-span-5"
              visual={
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-2" aria-hidden="true">
                  <OrderRow item="Man Plaid Shirt (Small, Tan)" paid />
                  <OrderRow item="Puma Future Rider Trainers (Medium, Black)" />
                  <OrderRow item="Blue Women's Handbag (One size, Navy)" paid />
                </ul>
              }
            >
              Every order is paid or awaiting payment. The overview shows revenue by month, your top products and what is
              in stock.
            </FeatureCard>

            <FeatureCard icon={CreditCard} title="Stripe checkout" className="md:col-span-3 lg:col-span-4">
              Shoppers pay by card on a page hosted by Stripe.
            </FeatureCard>

            <FeatureCard icon={Globe} title="A public storefront" className="md:col-span-3 lg:col-span-4">
              Every store gets its own storefront at <span className="num text-foreground text-[13px] whitespace-nowrap">/{"{store-slug}"}</span>, ready to
              share.
            </FeatureCard>

            <FeatureCard
              icon={Braces}
              title="A REST API per store"
              className="md:col-span-6 lg:col-span-4"
            >
              Read your catalog from anywhere with public GET routes. The admin lists every route with a copy button.
            </FeatureCard>

            <Reveal className="md:col-span-6 lg:col-span-12">
              <ul className="bg-card border-line grid divide-y rounded-3xl border md:grid-cols-3 md:divide-x md:divide-y-0">
                {[
                  {
                    icon: SunMoon,
                    title: "Light and dark",
                    text: "Follows your system theme, with a switch when you want the other one.",
                  },
                  {
                    icon: Command,
                    title: "Command palette",
                    text: "Press Ctrl K to jump to a page, add a product, switch store or change the theme.",
                  },
                  {
                    icon: Smartphone,
                    title: "Works on phones",
                    text: "The whole admin fits a phone screen, from the product list to orders.",
                  },
                ].map((item) => (
                  <li key={item.title} className="flex items-start gap-4 p-6 md:p-7">
                    <div className={iconTile}>
                      <item.icon className="size-5" strokeWidth={1.7} aria-hidden />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold tracking-[-0.02em]">{item.title}</h3>
                      <p className="text-muted-foreground mt-1.5 max-w-[34ch] text-[15px] leading-relaxed">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* From catalog to checkout */}
        <section
          id="how-it-works"
          aria-labelledby="how-title"
          className="mx-auto max-w-[1200px] scroll-mt-0 px-5 pt-24 md:scroll-mt-[-3rem] md:px-8 md:pt-36"
        >
          <Reveal>
            <SectionHeading id="how-title" title="From catalog to checkout">
              Three screens cover most of a day running a store. These are the real screens, filled with sample data.
            </SectionHeading>
          </Reveal>

          <div className="mt-12 space-y-24 md:mt-16 md:space-y-36">
            {walkthrough.map((step) => (
              <div key={step.id}>
                <div className="grid gap-6 lg:grid-cols-12 lg:gap-14">
                  <Reveal className="lg:col-span-5">
                    <div className={iconTile}>
                      <step.icon className="size-5" strokeWidth={1.7} aria-hidden />
                    </div>
                    <h3 className="font-display mt-6 max-w-[16ch] text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-balance">
                      {step.title}
                    </h3>
                  </Reveal>
                  <Reveal className="lg:col-span-7 lg:pt-[4.25rem]" delay={1}>
                    <p className="text-muted-foreground max-w-[56ch] text-base leading-relaxed text-pretty md:text-lg">
                      {step.body}
                    </p>
                    <ul className="mt-6 space-y-3">
                      {step.points.map((point) => (
                        <li key={point} className="flex items-start gap-3 text-[15px]">
                          <Check className="text-chart mt-0.5 size-[18px] shrink-0" strokeWidth={2} aria-hidden />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                </div>
                <Reveal className="mt-10 md:mt-14">
                  <div className="lp-frame mx-auto max-w-[1100px] rounded-2xl md:rounded-3xl">
                    <Frame>
                      <ThemedShot shot={step.shot} sizes="(min-width: 1200px) 1100px, 94vw" />
                    </Frame>
                  </div>
                </Reveal>
              </div>
            ))}
          </div>
        </section>

        {/* Storefront and API */}
        <section
          id="storefront-and-api"
          aria-labelledby="share-title"
          className="mx-auto max-w-[1200px] scroll-mt-0 px-5 pt-24 md:scroll-mt-[-3rem] md:px-8 md:pt-36"
        >
          <Reveal>
            <SectionHeading id="share-title" title="A storefront and an API for every store">
              Every store you create comes with a public front door and a way for other tools to read it.
            </SectionHeading>
          </Reveal>

          <div className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-2">
            <Reveal>
              <article className="lp-card bg-card border-line flex h-full flex-col gap-6 rounded-3xl border p-6 md:p-8">
                <div className={iconTile}>
                  <Globe className="size-5" strokeWidth={1.7} aria-hidden />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.025em]">Public storefront</h3>
                  <p className="text-muted-foreground mt-3 max-w-[48ch] text-base leading-relaxed">
                    Your store is open to shoppers at its own address. Shoppers check out as guests, so there are no
                    customer accounts to manage.
                  </p>
                  <ul className="mt-5 space-y-3">
                    {[
                      "Browse and filter by category, size and color",
                      "A bag that stays on the shopper's device",
                      "Pay by card with Stripe",
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-3 text-[15px]">
                        <Check className="text-chart mt-0.5 size-[18px] shrink-0" strokeWidth={2} aria-hidden />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-surface-2 border-line num rounded-xl border px-4 py-3 text-[13px] break-all">
                  <span className="text-muted-foreground">your-domain</span>/{"{store-slug}"}
                </div>
                <a
                  href={LIVE_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-auto h-12 self-start")}
                >
                  See a live store
                  <ExternalLink className="lp-arrow-up lp-arrow" aria-hidden="true" />
                  <span className="sr-only">(opens drape.harshalx1.dev in a new tab)</span>
                </a>
              </article>
            </Reveal>

            <Reveal delay={1}>
              <article className="lp-card bg-card border-line flex h-full flex-col gap-6 rounded-3xl border p-6 md:p-8">
                <div className={iconTile}>
                  <Braces className="size-5" strokeWidth={1.7} aria-hidden />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.025em]">REST API</h3>
                  <p className="text-muted-foreground mt-3 max-w-[48ch] text-base leading-relaxed">
                    Reading is public, writing needs an admin sign-in. Products, categories, sizes, colors and billboards
                    all follow the same pattern, and the admin shows each route with a copy button.
                  </p>
                </div>
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
                  {apiRoutes.map((route) => (
                    <li
                      key={`${route.method}${route.path}`}
                      className="lp-row bg-surface-2 border-line flex min-w-0 items-center gap-3 rounded-xl border px-3.5 py-2.5"
                    >
                      <span className="num w-[3.6rem] shrink-0 text-[12.5px] font-medium">{route.method}</span>
                      <code className="num min-w-0 flex-1 overflow-x-auto text-[12.5px] whitespace-nowrap">
                        {route.path}
                      </code>
                      <StatusChip tone={route.access === "Public" ? "neutral" : "pending"} className="max-sm:hidden">
                        {route.access}
                      </StatusChip>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          </div>
        </section>

        {/* Final call to action */}
        <section aria-labelledby="cta-title" className="mx-auto max-w-[1200px] px-5 pt-24 pb-24 md:px-8 md:pt-36 md:pb-32">
          <Reveal>
            <div className="bg-primary text-primary-foreground relative overflow-hidden rounded-3xl px-6 py-14 text-center md:px-12 md:py-20">
              <h2
                id="cta-title"
                className="font-display relative mx-auto max-w-[18ch] text-[clamp(2.1rem,5vw,4rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance"
              >
                Open your first store.
              </h2>
              <p className="relative mx-auto mt-4 max-w-[46ch] text-base text-pretty opacity-80 md:text-lg">
                Create an account, add a store and a few products, then share the link to its storefront.
              </p>
              <div className="relative mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/sign-up"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-12 bg-[#14180a] px-7 text-base text-[#f2f3f0] hover:bg-[#14180a] hover:brightness-125 focus-visible:outline-[#14180a] dark:hover:brightness-125"
                  )}
                >
                  Create an account
                  <ArrowRight className="lp-arrow" aria-hidden="true" />
                </Link>
                <Link
                  href="/sign-in"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-12 border border-[#14180a]/40 bg-transparent px-7 text-base text-[#14180a] hover:border-[#14180a] hover:bg-[#14180a]/10 focus-visible:outline-[#14180a]"
                  )}
                >
                  Sign in
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-line border-t">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-8">
          <div>
            <div className="font-display flex items-center gap-2.5 text-lg font-bold tracking-[-0.02em]">
              <BrandMark className="size-7" />
              <BrandWordmark />
            </div>
            <p className="text-muted-foreground mt-2 text-sm">
              &copy; {year} {BRAND_NAME}. Screens on this page show sample data.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm">
            <Link
              href="/sign-in"
              className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-11 items-center rounded-xl px-3.5 font-medium transition-colors duration-200"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-11 items-center rounded-xl px-3.5 font-medium transition-colors duration-200"
            >
              Create an account
            </Link>
            <a
              href={LIVE_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-11 items-center gap-1.5 rounded-xl px-3.5 font-medium transition-colors duration-200"
            >
              See a live store
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </nav>
        </div>
      </footer>

      <LandingEffects />
    </div>
  );
}
