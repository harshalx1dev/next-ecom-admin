import { Order, ResponseBody } from "@/lib/types";
import { fetchAxios } from "@/lib/utils";

interface GraphData {
  name: string;
  total: number;
}

export const getGraphRevenue = async (storeId: string) => {
  let paidOrders: Order[] = [];

  try {
    const { data } = await fetchAxios<ResponseBody<Order[]>>('get', `/api/${storeId}/orders?isPaid=true`);
    if (data.data?.length) paidOrders = data.data;
  } catch (error) {
    console.error('[ERROR] [GET_GRAPH_REVENUE]', error);
  }

  const monthlyRevenue: { [key: number]: number } = {};

  // Only the current year, so January 2025 and January 2026 are not merged into one bar
  const currentYear = new Date().getFullYear();

  for (const order of paidOrders) {
    const orderDate = new Date(order.createdAt);
    if (orderDate.getFullYear() !== currentYear) continue;

    const month = orderDate.getMonth();
    let revenueOfOrder = 0;

    for (const item of order.orderItems) {
      revenueOfOrder += Number(item.unitPrice ?? item.product!.price) * Number(item.quantity);
    }

    monthlyRevenue[month] = (monthlyRevenue[month] || 0) + revenueOfOrder;
  }

  const graphData: GraphData[] = [
    { name: "Jan", total: 0 },
    { name: "Feb", total: 0 },
    { name: "Mar", total: 0 },
    { name: "Apr", total: 0 },
    { name: "May", total: 0 },
    { name: "Jun", total: 0 },
    { name: "Jul", total: 0 },
    { name: "Aug", total: 0 },
    { name: "Sep", total: 0 },
    { name: "Oct", total: 0 },
    { name: "Nov", total: 0 },
    { name: "Dec", total: 0 },
  ];

  for (const month in monthlyRevenue) {
    if (graphData[parseInt(month)]) graphData[parseInt(month)].total = monthlyRevenue[parseInt(month)]
  }

  return graphData;
};
