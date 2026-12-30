import { ProductClient } from "./_components/product-client";
import { ProductColumn } from "./_components/columns";
import { format } from "date-fns";
import { fetchAxios, priceFormatter } from "@/lib/utils";
import { Product, ResponseBody } from "@/lib/types";

const ProductsPage = async ({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) => {
  const { storeId } = await params;

  let products: Product[] = [];
  
  try {
    // Signed in as the owner, so archived products come too. The public list leaves them out.
    const { data } = await fetchAxios<ResponseBody<Product[]>>('get', `/api/${storeId}/products?includeArchived=true`);
    if (data.data?.length) products = data.data;
  } catch (error) {
    console.error('[ERROR] [PRODUCTS_PAGE]', error);
  }

  const formattedProducts: ProductColumn[] = products.map(
    ({ id, name, isFeatured, isArchived, price, category, size, color, variants, createdAt }) => ({
      id,
      name,
      isFeatured,
      isArchived,
      price: priceFormatter.format(Number(price)),
      category: category!.name,
      size: size!.name,
      color: color!.value,
      totalStock: variants?.length
        ? variants.reduce((sum, v) => sum + v.stock, 0)
        : null,
      lowStock: !!variants?.some((v) => v.stock >= 1 && v.stock <= 3),
      createdAt: format(createdAt, "MMM d, yyyy"),
      priceValue: Number(price),
      createdAtTime: new Date(createdAt).getTime(),
    })
  );

  return (
    <div className="stagger space-y-6 pt-2">
        <ProductClient products={formattedProducts} />
      </div>
  );
};

export default ProductsPage;
