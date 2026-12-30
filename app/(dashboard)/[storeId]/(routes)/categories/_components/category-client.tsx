"use client";

import { Button } from "@/components/ui/button";
import { Heading, SectionHeading } from "@/components/ui/heading";
import { Shapes, Plus } from "lucide-react";
import { useParams } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { CategoryColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { ApiList } from "@/components/ui/api-list";
import { deleteAction } from "@/components/ui/bulk-actions";

export const CategoryClient = ({
  categories,
}: {
  categories: CategoryColumn[];
}) => {
  const router = useRouter();
  const params = useParams();

  if (!categories) categories = [];

  const addNew = () => router.push(`/${params.storeId}/categories/new`);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          title={`Categories (${categories.length})`}
          description="Manage categories for your store"
        />
        <Button onClick={addNew}>
          <Plus />
          Add new
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={categories}
        searchKey="name"
        itemName={{ one: "category", many: "categories" }}
        rowLabel={(row) => row.name}
        bulkActions={[deleteAction<CategoryColumn>(`/api/${params.storeId}/categories`)]}
        searchPlaceholder="Search categories"
        emptyIcon={<Shapes />}
        emptyTitle="No categories yet"
        emptyDescription="Categories group your products so shoppers can browse them. Each one uses a billboard."
        emptyAction={
          <Button onClick={addNew}>
            <Plus />
            Add category
          </Button>
        }
      />
      <section className="space-y-4 pt-6">
        <SectionHeading title="APIs" description="API routes for Categories" />
        <ApiList entityName="categories" entityNameId="categoryId" />
      </section>
    </>
  );
};
