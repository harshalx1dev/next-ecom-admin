"use client";

import { Heading } from "@/components/ui/heading";
import { OrderColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { ReceiptText } from "lucide-react";

export const OrderClient = ({ orders }: { orders: OrderColumn[] }) => {
  if (!orders) orders = [];

  return (
    <>
      <Heading
        title={`Orders (${orders.length})`}
        description="Manage orders for your store"
      />
      <DataTable
        columns={columns}
        data={orders}
        searchKey="products"
        searchPlaceholder="Search by product"
        emptyIcon={<ReceiptText />}
        emptyTitle="No orders yet"
        emptyDescription="Orders show up here once a customer checks out. Until then, make sure your products are live."
      />
    </>
  );
};
