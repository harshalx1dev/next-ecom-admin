import { BrandMark } from "@/components/brand-mark";
import { BRAND_NAME } from "@/lib/brand";
import { Package, ReceiptText, TrendingUp } from "lucide-react";

const points = [
  { icon: Package, text: "Products, categories, sizes and colors in one catalog" },
  { icon: ReceiptText, text: "Every order with its status and total" },
  { icon: TrendingUp, text: "Revenue and sales by month" },
];

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="grid min-h-screen min-[980px]:grid-cols-[1.05fr_1fr]">
      <aside className="bg-card border-line relative hidden flex-col justify-between overflow-hidden border-r p-12 min-[980px]:flex">
        <div className="font-display flex items-center gap-3 text-xl font-bold tracking-[-0.02em]">
          <BrandMark className="size-9" />
          {BRAND_NAME}
        </div>

        <div className="relative z-10 pb-36">
          <p className="rise font-display max-w-[14ch] text-[clamp(2.2rem,3.8vw,3.6rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
            Run your store from one calm place.
          </p>
          <ul className="mt-8 space-y-3.5">
            {points.map((point, i) => (
              <li
                key={point.text}
                className="rise text-muted-foreground flex max-w-[34ch] items-start gap-3 text-[15px]"
                style={{ "--i": i + 2 } as React.CSSProperties}
              >
                <point.icon className="text-chart mt-0.5 size-[18px] shrink-0" strokeWidth={1.7} aria-hidden="true" />
                {point.text}
              </li>
            ))}
          </ul>
        </div>

        <svg
          viewBox="0 0 600 220"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full"
        >
          <path
            d="M0,190 C60,180 100,120 170,130 C240,140 270,70 340,80 C410,90 440,150 500,100 C540,66 570,40 600,30 L600,220 L0,220 Z"
            fill="var(--chart)"
            fillOpacity="0.08"
            style={{ animation: "fade-in 1.2s 0.6s both" }}
          />
          <path
            d="M0,190 C60,180 100,120 170,130 C240,140 270,70 340,80 C410,90 440,150 500,100 C540,66 570,40 600,30"
            fill="none"
            stroke="var(--chart)"
            strokeWidth="2.5"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            vectorEffect="non-scaling-stroke"
            style={{ animation: "draw-line 2s var(--ease-out-expo) 0.3s both" }}
          />
        </svg>
      </aside>

      <main className="flex flex-col items-center justify-center px-5 py-10">
        <div className="font-display mb-8 flex items-center gap-3 text-xl font-bold tracking-[-0.02em] min-[980px]:hidden">
          <BrandMark className="size-9" />
          {BRAND_NAME}
        </div>
        {children}
      </main>
    </div>
  );
};

export default AuthLayout;
