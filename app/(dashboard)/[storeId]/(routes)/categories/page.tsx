import { CategoryClient } from "./_components/category-client";
import { CategoryColumn } from "./_components/columns";
import { format } from "date-fns";
import { Category, ResponseBody } from "@/lib/types";
import { fetchAxios } from "@/lib/utils";

const CategoriesPage = async ({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) => {
  const { storeId } = await params;

  let categories: Category[] = [];
    
  try {
    const { data } = await fetchAxios<ResponseBody<Category[]>>('get', `/api/${storeId}/categories`);
    if (data.data?.length) categories = data.data;
  } catch (error) {
    console.error('[ERROR] [CATEGORIES_PAGE]', error);
  }

  const formattedCategories: CategoryColumn[] = categories.map(
    ({ id, name, createdAt, billboard }) => ({ id, name, billboardLabel: billboard!.label, createdAt: format(createdAt, "MMM d, yyyy"), createdAtTime: new Date(createdAt).getTime() })
  );

  return (
    <div className="stagger space-y-6 pt-2">
        <CategoryClient categories={formattedCategories} />
      </div>
  );
};

export default CategoriesPage;
