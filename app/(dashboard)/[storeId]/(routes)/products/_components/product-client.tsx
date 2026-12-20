"use client";

import { Button } from "@/components/ui/button";
import { Heading, SectionHeading } from "@/components/ui/heading";
import { Package, Plus } from "lucide-react";
import { useParams } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { ProductColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { ApiList } from "@/components/ui/api-list";

export const ProductClient = ({
  products,
}: {
  products: ProductColumn[];
}) => {
  const router = useRouter();
  const params = useParams();

  if (!products) products = [];

  const addNew = () => router.push(`/${params.storeId}/products/new`);

  return (
    <>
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
    </>
  );
};
