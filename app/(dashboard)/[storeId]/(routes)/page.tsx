import Link from "next/link";
import { format } from "date-fns";
import { ArrowRight, Package, Plus, ReceiptText } from "lucide-react";
import { getGraphRevenue } from "@/actions/get-graph-revenue";
import { getOrders } from "@/actions/get-orders";
import { getProducts } from "@/actions/get-products";
import { getSalesCount } from "@/actions/get-sales-count";
import { getSetupProgress } from "@/actions/get-setup-progress";
import { getTotalRevenue } from "@/actions/get-total-revenue";
import { SetupGuide } from "@/components/onboarding/setup-guide";
import { CountUp } from "@/components/overview/count-up";
import { RevenueChart } from "@/components/overview/revenue-chart";
import { BarRow, Tile } from "@/components/overview/tile";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusChip } from "@/components/ui/status-chip";
import { ResponseBody, Store } from "@/lib/types";
import { fetchAxios, priceFormatter } from "@/lib/utils";

interface DashboardPageProps {
  params: Promise<{ storeId: string }>;
}

const getStore = async (storeId: string) => {
  try {
    const { data } = await fetchAxios<ResponseBody<Store>>('get', `/api/stores/${storeId}`);
    if (data.data) return data.data;
  } catch (error) {
    console.error('[ERROR] [DASHBOARD_PAGE_STORE]', error);
  }
  return null;
};

const percent = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0);

const DashboardPage = async ({ params }: DashboardPageProps) => {
  const { storeId } = await params;

  const [store, totalRevenue, salesCount, graphRevenue, orders, products, setup] =
    await Promise.all([
      getStore(storeId),
      getTotalRevenue(storeId),
      getSalesCount(storeId),
      getGraphRevenue(storeId),
      getOrders(storeId),
      getProducts(storeId),
      getSetupProgress(storeId),
    ]);
  const storeName = store?.name ?? "Your store";

  const sales = Number(salesCount ?? 0);
  const year = new Date().getFullYear();
  const hasSales = sales > 0 || totalRevenue > 0;

  // Orders
  const orderTotal = (order: (typeof orders)[number]) =>
    order.orderItems.reduce(
      (sum, item) => sum + Number(item.unitPrice ?? item.product?.price ?? 0) * Number(item.quantity),
      0
    );
  const paidOrders = orders.filter((order) => order.isPaid);
  const awaitingCount = orders.length - paidOrders.length;

  const recentOrders = orders.slice(0, 5).map((order) => ({
    id: order.id,
    shortId: `#${order.id.slice(-6).toUpperCase()}`,
    items:
      order.orderItems
        .map((item) =>
          Number(item.quantity) > 1
            ? `${item.product?.name ?? "Product"} x${Number(item.quantity)}`
            : (item.product?.name ?? "Product")
        )
        .join(", ") || "No items",
    date: format(new Date(order.createdAt), "MMM d"),
    isPaid: order.isPaid,
    total: orderTotal(order),
  }));

  // Top products by paid revenue (from the same orders data)
  const revenueByProduct = new Map<string, { name: string; revenue: number }>();
  for (const order of paidOrders) {
    for (const item of order.orderItems) {
      if (!item.product) continue;
      const entry = revenueByProduct.get(item.productId) ?? { name: item.product.name, revenue: 0 };
      entry.revenue += Number(item.unitPrice ?? item.product.price) * Number(item.quantity);
      revenueByProduct.set(item.productId, entry);
    }
  }
  const topProducts = [...revenueByProduct.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 4);
  const topRevenue = topProducts[0]?.revenue ?? 0;

  // Stock tile. A product with variants is in stock while any variant has some; without variants stock is not tracked.
  const activeProducts = products.filter((product) => !product.isArchived);
  const inStock = activeProducts.filter(
    (product) => !product.variants?.length || product.variants.some((variant) => variant.stock > 0)
  );
  const outOfStockCount = activeProducts.length - inStock.length;
  const featuredCount = inStock.filter((product) => product.isFeatured).length;
  const byCategory = new Map<string, number>();
  for (const product of inStock) {
    const name = product.category?.name ?? "Uncategorised";
    byCategory.set(name, (byCategory.get(name) ?? 0) + 1);
  }
  const categoryRows = [...byCategory.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const maxCategory = categoryRows[0]?.[1] ?? 0;

  return (
    <div className="pt-2">
      {setup && (
        <SetupGuide storeId={storeId} storeSlug={store?.slug} done={{ ...setup, product: products.length > 0 }} />
      )}
      <h1
        className="rise font-display max-w-[20ch] text-[clamp(2rem,4.6vw,3.9rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-balance"
        style={{ "--i": 0 } as React.CSSProperties}
      >
        {hasSales ? (
          <>
            {storeName} has made{" "}
            <CountUp value={totalRevenue} format="currency" className="text-chart tnum" />
            {" "}from <CountUp value={sales} className="text-chart tnum" /> {sales === 1 ? "sale" : "sales"}.
          </>
        ) : (
          <>{storeName} has not made a sale yet.</>
        )}
      </h1>
      <p
        className="rise text-muted-foreground mt-2 max-w-[60ch]"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        {hasSales
          ? "Paid orders only. Revenue counts price times quantity."
          : "Paid orders show up here as soon as a customer checks out."}
      </p>

      <div className="rise" style={{ "--i": 2 } as React.CSSProperties}>
        <RevenueChart data={graphRevenue} year={year} />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 min-[1100px]:grid-cols-[1.1fr_1fr_1fr]">
        <Tile title="Top products" index={3} className="md:col-span-2 min-[1100px]:col-span-1">
          {topProducts.length ? (
            topProducts.map((product, i) => (
              <BarRow
                key={product.name}
                label={product.name}
                value={priceFormatter.format(product.revenue)}
                percent={percent(product.revenue, topRevenue)}
                index={i}
              />
            ))
          ) : (
            <p className="text-muted-foreground text-sm">
              Your best sellers rank here once paid orders come in.
            </p>
          )}
        </Tile>

        <Tile title="Products in stock" index={4}>
          <div className="flex items-baseline gap-2.5">
            <b className="font-display tnum text-[44px] leading-none font-semibold tracking-[-0.04em]">{inStock.length}</b>
            {featuredCount > 0 && <StatusChip tone="neutral">{featuredCount} featured</StatusChip>}
          </div>
          <p className="text-muted-foreground mt-1.5 mb-[18px] text-sm">
            {outOfStockCount > 0 ? `${outOfStockCount} out of stock` : "None out of stock"}
          </p>
          {activeProducts.length ? (
            categoryRows.map(([name, count], i) => (
              <BarRow
                key={name}
                label={name}
                value={String(count)}
                percent={percent(count, maxCategory)}
                index={i}
              />
            ))
          ) : (
            <Button asChild variant="outline" size="sm">
              <Link href={`/${storeId}/products/new`}>
                <Plus />
                Add your first product
              </Link>
            </Button>
          )}
        </Tile>

        <Tile title="Orders" index={5}>
          <div className="flex items-baseline gap-2.5">
            <b className="font-display tnum text-[44px] leading-none font-semibold tracking-[-0.04em]">{orders.length}</b>
            {paidOrders.length > 0 && <StatusChip tone="paid">{paidOrders.length} paid</StatusChip>}
          </div>
          <p className="text-muted-foreground mt-1.5 mb-[18px] text-sm">
            {awaitingCount} awaiting payment
          </p>
          {orders.length > 0 ? (
            <>
              <BarRow
                label="Paid"
                value={`${Math.round(percent(paidOrders.length, orders.length))}%`}
                percent={percent(paidOrders.length, orders.length)}
                index={0}
              />
              <BarRow
                label="Awaiting payment"
                value={`${Math.round(percent(awaitingCount, orders.length))}%`}
                percent={percent(awaitingCount, orders.length)}
                index={1}
                tone="warn"
              />
            </>
          ) : (
            <p className="text-muted-foreground text-sm">No orders yet.</p>
          )}
        </Tile>
      </div>

      <section
        className="rise bg-card border-line mt-4 rounded-3xl border p-2"
        style={{ "--i": 6 } as React.CSSProperties}
      >
        <div className="flex items-center justify-between px-[18px] pt-4 pb-2">
          <h2 className="font-display text-[17px] font-semibold tracking-[-0.01em]">Recent orders</h2>
          <Button asChild variant="outline" size="sm" className="rounded-full">
            <Link href={`/${storeId}/orders`}>
              View all
              <ArrowRight />
            </Link>
          </Button>
        </div>
        {recentOrders.length ? (
          <ul>
            {recentOrders.map((order) => (
              <li
                key={order.id}
                className="hover:bg-surface-2 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 rounded-2xl px-[18px] py-3.5 transition-[background-color,transform] duration-[400ms] ease-out-expo hover:translate-x-1 sm:grid-cols-[96px_1fr_auto_104px] sm:gap-y-0"
              >
                <span className="num order-1 text-[13px]">{order.shortId}</span>
                <span className="num order-2 text-right text-[13px] sm:order-4">
                  {priceFormatter.format(order.total)}
                </span>
                <span className="order-3 col-span-2 min-w-0 truncate sm:order-2 sm:col-span-1">
                  {order.items}
                  <span className="num text-muted-foreground ml-2 text-xs">{order.date}</span>
                </span>
                <span className="order-4 justify-self-start sm:order-3">
                  <StatusChip tone={order.isPaid ? "paid" : "pending"}>
                    {order.isPaid ? "Paid" : "Awaiting payment"}
                  </StatusChip>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<ReceiptText />}
            title="No orders yet"
            description="Orders appear here as soon as a customer checks out. Make sure your products are live."
            action={
              <Button asChild variant="outline">
                <Link href={`/${storeId}/products`}>
                  <Package />
                  Review products
                </Link>
              </Button>
            }
            className="py-12"
          />
        )}
      </section>
    </div>
  );
};

export default DashboardPage;
