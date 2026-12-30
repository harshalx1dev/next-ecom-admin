"use client";

import { Button } from "@/components/ui/button";
import { Heading, SectionHeading } from "@/components/ui/heading";
import { GalleryHorizontalEnd, Plus } from "lucide-react";
import { useParams } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { BillboardColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { ApiList } from "@/components/ui/api-list";
import { deleteAction } from "@/components/ui/bulk-actions";

export const BillboardClient = ({
  billboards,
}: {
  billboards: BillboardColumn[];
}) => {
  const router = useRouter();
  const params = useParams();

  if (!billboards) billboards = [];

  const addNew = () => router.push(`/${params.storeId}/billboards/new`);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          title={`Billboards (${billboards.length})`}
          description="Manage billboards for your store"
        />
        <Button onClick={addNew}>
          <Plus />
          Add new
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={billboards}
        searchKey="label"
        itemName={{ one: "billboard", many: "billboards" }}
        rowLabel={(row) => row.label}
        bulkActions={[deleteAction<BillboardColumn>(`/api/${params.storeId}/billboards`)]}
        searchPlaceholder="Search billboards"
        emptyIcon={<GalleryHorizontalEnd />}
        emptyTitle="No billboards yet"
        emptyDescription="Billboards are the large banners at the top of your storefront. Add one, then attach it to a category."
        emptyAction={
          <Button onClick={addNew}>
            <Plus />
            Add billboard
          </Button>
        }
      />
      <section className="space-y-4 pt-6">
        <SectionHeading title="APIs" description="API routes for Billboards" />
        <ApiList entityName="billboards" entityNameId="billboardId" />
      </section>
    </>
  );
};
