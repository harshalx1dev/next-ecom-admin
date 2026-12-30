"use client";

import { Button } from "@/components/ui/button";
import { Heading, SectionHeading } from "@/components/ui/heading";
import { Palette, Plus } from "lucide-react";
import { useParams } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { ColorColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { ApiList } from "@/components/ui/api-list";
import { deleteAction } from "@/components/ui/bulk-actions";

export const ColorClient = ({
  colors,
}: {
  colors: ColorColumn[];
}) => {
  const router = useRouter();
  const params = useParams();

  if (!colors) colors = [];

  const addNew = () => router.push(`/${params.storeId}/colors/new`);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          title={`Colors (${colors.length})`}
          description="Manage colors for your store"
        />
        <Button onClick={addNew}>
          <Plus />
          Add new
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={colors}
        searchKey="name"
        itemName={{ one: "color", many: "colors" }}
        rowLabel={(row) => row.name}
        bulkActions={[deleteAction<ColorColumn>(`/api/${params.storeId}/colors`)]}
        searchPlaceholder="Search colors"
        emptyIcon={<Palette />}
        emptyTitle="No colors yet"
        emptyDescription="Add the colors your products come in. Each one has a name and a hex value."
        emptyAction={
          <Button onClick={addNew}>
            <Plus />
            Add color
          </Button>
        }
      />
      <section className="space-y-4 pt-6">
        <SectionHeading title="APIs" description="API routes for Colors" />
        <ApiList entityName="colors" entityNameId="colorId" />
      </section>
    </>
  );
};
