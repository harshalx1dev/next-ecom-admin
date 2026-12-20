"use client";

import { Button } from "@/components/ui/button";
import { Heading, SectionHeading } from "@/components/ui/heading";
import { Package, Plus } from "lucide-react";
import { useParams } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { ProductColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { ApiList } from "@/components/ui/api-list";
import { BarRow, PageWithAside, ShortcutLink, SideCard, StatRow } from "@/components/ui/side-panel";

export const ProductClient = ({
  products,
}: {
  products: ProductColumn[];
}) => {
  const router = useRouter();
  const params = useParams();

  if (!products) products = [];

  const addNew = () => router.push(`/${params.storeId}/products/new`);

  const archived = products.filter((p) => p.isArchived).length;
  const outOfStock = products.filter((p) => p.totalStock === 0).length;
  const featured = products.filter((p) => p.isFeatured).length;
  const byCategory = Object.entries(
    products.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] ?? 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);
  const maxCount = byCategory[0]?.[1] ?? 0;
  const base = `/${params.storeId}`;

  const aside = (
    <>
      <SideCard title="At a glance">
        <dl>
          <StatRow label="Active" value={products.length - archived} tone="paid" />
          <StatRow label="Archived" value={archived} />
          <StatRow label="Featured" value={featured} />
          <StatRow label="Out of stock" value={outOfStock} tone="pending" />
        </dl>
      </SideCard>
      {byCategory.length > 0 && (
        <SideCard title="By category">
          <ul>
            {byCategory.map(([name, count]) => (
              <BarRow key={name} label={name} count={count} max={maxCount} />
            ))}
          </ul>
        </SideCard>
      )}
      <SideCard title="Shortcuts" className="px-3">
        <nav aria-label="Catalog shortcuts" className="-mx-0.5">
          <ShortcutLink href={`${base}/categories`} label="Categories" />
          <ShortcutLink href={`${base}/sizes`} label="Sizes" />
          <ShortcutLink href={`${base}/colors`} label="Colors" />
          <ShortcutLink href={`${base}/billboards`} label="Billboards" />
        </nav>
      </SideCard>
    </>
  );

  return (
    <PageWithAside aside={aside}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          title={`Products (${products.length})`}
          description="Manage products for your store"
        />
        <Button onClick={addNew}>
          <Plus />
          Add new
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={products}
        searchKey="name"
        searchPlaceholder="Search products"
        emptyIcon={<Package />}
        emptyTitle="No products yet"
        emptyDescription="Add your first product to start selling. You need a category, a size and a color first."
        emptyAction={
          <Button onClick={addNew}>
            <Plus />
            Add product
          </Button>
        }
      />
      <section className="space-y-4 pt-6">
        <SectionHeading title="APIs" description="API routes for Products" />
        <ApiList entityName="products" entityNameId="productId" />
      </section>
    </PageWithAside>
  );
};
