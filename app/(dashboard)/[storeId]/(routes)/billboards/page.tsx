import { BillboardClient } from "./_components/billboard-client";
import { BillboardColumn } from "./_components/columns";
import { format } from "date-fns";
import { Billboard, ResponseBody } from "@/lib/types";
import { fetchAxios } from "@/lib/utils";

const BillboardsPage = async ({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) => {
  const { storeId } = await params;

  let billboards: Billboard[] = [];

  try {
    const { data } = await fetchAxios<ResponseBody<Billboard[]>>('get', `/api/${storeId}/billboards`);
    if (data.data?.length) billboards = data.data;
  } catch (error) {
    console.error('[ERROR] [BILLBOARDS_PAGE]', error);
  }

  const formattedBillboards: BillboardColumn[] = billboards.map(
    ({ id, label, createdAt }) => ({ id, label, createdAt: format(createdAt, "MMM d, yyyy"), createdAtTime: new Date(createdAt).getTime() })
  );

  return (
    <div className="stagger space-y-6 pt-2">
        <BillboardClient billboards={formattedBillboards} />
      </div>
  );
};

export default BillboardsPage;
