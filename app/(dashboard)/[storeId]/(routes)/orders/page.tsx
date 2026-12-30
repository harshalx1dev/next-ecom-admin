import { OrderClient } from "./_components/order-client";
import { OrderColumn } from "./_components/columns";
import { format } from "date-fns";
import { fetchAxios, priceFormatter } from "@/lib/utils";
import { Order, ResponseBody } from "@/lib/types";

const OrdersPage = async ({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) => {
  const { storeId } = await params;

  let orders: Order[] = [];
  
  try {
    const { data } = await fetchAxios<ResponseBody<Order[]>>('get', `/api/${storeId}/orders`);
    if (data.data?.length) orders = data.data;
  } catch (error) {
    console.error('[ERROR] [ORDERS_PAGE]', error);
  }

  const formattedOrders: OrderColumn[] = orders.map(
    ({ id, phone, address, isPaid, orderItems, createdAt }) => ({
      id,
      phone, 
      address,
      isPaid,
      products: orderItems
        .map(({ product, variant }) =>
          variant ? `${product!.name} (${variant.size.name}, ${variant.color.name})` : product!.name
        )
        .join(', '),
      totalPrice: priceFormatter.format(orderItems.reduce((total, item) => total + Number(item.unitPrice ?? item.product!.price) * Number(item.quantity), 0)),
      total: orderItems.reduce((total, item) => total + Number(item.unitPrice ?? item.product!.price) * Number(item.quantity), 0),
      createdAt: format(createdAt, "MMM d, yyyy"),
      createdAtTime: new Date(createdAt).getTime(),
    })
  );

  return (
    <div className="stagger space-y-6 pt-2">
        <OrderClient orders={formattedOrders} />
      </div>
  );
};

export default OrdersPage;
