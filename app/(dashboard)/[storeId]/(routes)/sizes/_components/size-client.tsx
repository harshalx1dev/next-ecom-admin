"use client";

import { Button } from "@/components/ui/button";
import { Heading, SectionHeading } from "@/components/ui/heading";
import { Ruler, Plus } from "lucide-react";
import { useParams } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { SizeColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { ApiList } from "@/components/ui/api-list";
import { deleteAction } from "@/components/ui/bulk-actions";

export const SizeClient = ({
  sizes,
}: {
  sizes: SizeColumn[];
}) => {
  const router = useRouter();
  const params = useParams();

  if (!sizes) sizes = [];

  const addNew = () => router.push(`/${params.storeId}/sizes/new`);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          title={`Sizes (${sizes.length})`}
          description="Manage sizes for your store"
        />
        <Button onClick={addNew}>
          <Plus />
          Add new
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={sizes}
        searchKey="name"
        itemName={{ one: "size", many: "sizes" }}
        rowLabel={(row) => row.name}
        bulkActions={[deleteAction<SizeColumn>(`/api/${params.storeId}/sizes`)]}
        searchPlaceholder="Search sizes"
        emptyIcon={<Ruler />}
        emptyTitle="No sizes yet"
        emptyDescription="Add the sizes your products come in, such as S, M and L."
        emptyAction={
          <Button onClick={addNew}>
            <Plus />
            Add size
          </Button>
        }
      />
      <section className="space-y-4 pt-6">
        <SectionHeading title="APIs" description="API routes for Sizes" />
        <ApiList entityName="sizes" entityNameId="sizeId" />
      </section>
    </>
  );
};
