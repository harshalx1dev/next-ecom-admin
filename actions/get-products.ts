import { Product, ResponseBody } from "@/lib/types";
import { fetchAxios } from "@/lib/utils";

// All products for a store. Same endpoint the Products page uses.
export const getProducts = async (storeId: string) => {
  let products: Product[] = [];

  try {
    const { data } = await fetchAxios<ResponseBody<Product[]>>('get', `/api/${storeId}/products`);
    if (data.data?.length) products = data.data;
  } catch (error) {
    console.error('[ERROR] [GET_PRODUCTS]', error);
  }

  return products;
};
