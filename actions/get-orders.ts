import { Order, ResponseBody } from "@/lib/types";
import { fetchAxios } from "@/lib/utils";

// All orders for a store, newest first. Same endpoint the Orders page uses.
export const getOrders = async (storeId: string) => {
  let orders: Order[] = [];

  try {
    const { data } = await fetchAxios<ResponseBody<Order[]>>('get', `/api/${storeId}/orders`);
    if (data.data?.length) orders = data.data;
  } catch (error) {
    console.error('[ERROR] [GET_ORDERS]', error);
  }

  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};
