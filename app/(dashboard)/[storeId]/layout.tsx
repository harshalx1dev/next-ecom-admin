import { AppShell } from "@/components/shell/app-shell";
import { ResponseBody, Store } from "@/lib/types";
import { fetchAxios } from "@/lib/utils";
import { redirect } from "next/navigation";

const DashboardLayout = async ({ children, params }: {
  children: React.ReactNode,
  params: Promise<{ storeId: string }>
}) => {
  const { storeId } = await params;

  let store;
  let availableStores: Store[] = [];

  try {
    const { data } = await fetchAxios<ResponseBody<Store>>('get', `/api/stores/${storeId}`);
    if (data.data) store = data.data;
  } catch (error) {
    console.error('[ERROR] [DASHBOARD_LAYOUT]', error);
  }

  if (!store) redirect('/');

  try {
    const { data } = await fetchAxios<ResponseBody<Store[]>>('get', '/api/stores');
    if (data.data?.length) availableStores = data.data;
  } catch (error) {
    console.error('[ERROR] [DASHBOARD_LAYOUT_STORES]', error);
  }

  return (
    <AppShell stores={availableStores} storeId={storeId}>
      {children}
    </AppShell>
  )
}

export default DashboardLayout;
