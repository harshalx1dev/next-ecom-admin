"use client";

import { Button } from "@/components/ui/button";
import { Heading, SectionHeading } from "@/components/ui/heading";
import { Archive, ArchiveRestore, Package, Plus, Star, StarOff } from "lucide-react";
import { useParams } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { ProductColumn, columns, stockOptions } from "./columns";
import { DataTable, TableFilter } from "@/components/ui/data-table";
import { BulkAction, deleteAction, sendItemRequest } from "@/components/ui/bulk-actions";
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

  const filters: TableFilter[] = [
    {
      columnId: "category",
      label: "Category",
      allLabel: "All categories",
      options: byCategory
        .map(([name]) => ({ value: name, label: name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    },
    ...(archived > 0
      ? [
          {
            columnId: "isArchived",
            label: "Status",
            allLabel: "Any status",
            options: [
              { value: "false", label: "Active" },
              { value: "true", label: "Archived" },
            ],
          },
        ]
      : []),
    {
      columnId: "isFeatured",
      label: "Featured",
      allLabel: "Featured or not",
      options: [
        { value: "true", label: "Featured" },
        { value: "false", label: "Not featured" },
      ],
    },
    { columnId: "totalStock", label: "Stock", allLabel: "Any stock", options: stockOptions },
  ];

  const productsUrl = `/api/${params.storeId}/products`;
  // PATCH changes only the fields it is sent, so images and variants stay as they are.
  const setFeatured = (row: ProductColumn, isFeatured: boolean) =>
    sendItemRequest("patch", `${productsUrl}/${row.id}`, { isFeatured });
  const setArchived = (row: ProductColumn, isArchived: boolean) =>
    sendItemRequest("patch", `${productsUrl}/${row.id}`, { isArchived });
  const bulkActions: BulkAction<ProductColumn>[] = [
    {
      id: "feature",
      label: "Feature",
      icon: <Star />,
      doing: "Featuring",
      done: "featured",
      appliesTo: (row) => !row.isFeatured,
      run: (row) => setFeatured(row, true),
    },
    {
      id: "unfeature",
      label: "Unfeature",
      icon: <StarOff />,
      doing: "Unfeaturing",
      done: "unfeatured",
      appliesTo: (row) => row.isFeatured,
      run: (row) => setFeatured(row, false),
    },
    {
      id: "archive",
      label: "Archive",
      icon: <Archive />,
      doing: "Archiving",
      done: "archived",
      appliesTo: (row) => !row.isArchived,
      run: (row) => setArchived(row, true),
    },
    {
      id: "unarchive",
      label: "Unarchive",
      icon: <ArchiveRestore />,
      doing: "Unarchiving",
      done: "unarchived",
      appliesTo: (row) => row.isArchived,
      run: (row) => setArchived(row, false),
    },
    deleteAction<ProductColumn>(productsUrl),
  ];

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
        filters={filters}
        initialSorting={[{ id: "createdAt", desc: true }]}
        bulkActions={bulkActions}
        itemName={{ one: "product", many: "products" }}
        rowLabel={(row) => row.name}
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
