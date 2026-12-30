"use client";

import { Heading } from "@/components/ui/heading";
import { OrderColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { ReceiptText } from "lucide-react";
import { PageWithAside, SideCard, StatRow } from "@/components/ui/side-panel";
import { priceFormatter } from "@/lib/utils";

export const OrderClient = ({ orders }: { orders: OrderColumn[] }) => {
  if (!orders) orders = [];

  const paid = orders.filter((o) => o.isPaid);
  const awaiting = orders.filter((o) => !o.isPaid);
  const sum = (list: OrderColumn[]) => list.reduce((total, o) => total + o.total, 0);

  const aside = (
    <>
      <SideCard title="Orders">
        <dl>
          <StatRow label="Paid" value={paid.length} tone="paid" />
          <StatRow label="Awaiting payment" value={awaiting.length} tone="pending" />
          <StatRow label="Total" value={orders.length} />
        </dl>
      </SideCard>
      <SideCard title="Value">
        <dl>
          <StatRow label="Paid" value={priceFormatter.format(sum(paid))} tone="paid" />
          <StatRow label="Awaiting" value={priceFormatter.format(sum(awaiting))} tone="pending" />
        </dl>
      </SideCard>
    </>
  );

  return (
    <PageWithAside aside={aside}>
      <Heading
        title={`Orders (${orders.length})`}
        description="Manage orders for your store"
      />
      <DataTable
        columns={columns}
        data={orders}
        searchKey="products"
        searchPlaceholder="Search by product"
        // The API returns orders unsorted.
        initialSorting={[{ id: "createdAt", desc: true }]}
        filters={[
          {
            columnId: "isPaid",
            label: "Payment",
            allLabel: "All payments",
            options: [
              { value: "true", label: "Paid" },
              { value: "false", label: "Unpaid" },
            ],
          },
        ]}
        emptyIcon={<ReceiptText />}
        emptyTitle="No orders yet"
        emptyDescription="Orders show up here once a customer checks out. Until then, make sure your products are live."
      />
    </PageWithAside>
  );
};
