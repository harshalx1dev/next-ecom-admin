import { ResponseBody } from "@/lib/types";
import { fetchAxios } from "@/lib/utils";

const lists = ["billboards", "categories", "sizes", "colors"] as const;

/**
 * Which parts of the catalog a store has besides products.
 * Null when a list could not be read: an unreachable API must not look like an empty store.
 */
export const getSetupProgress = async (storeId: string) => {
  try {
    const [billboard, category, size, color] = await Promise.all(
      lists.map(async (list) => {
        const { data } = await fetchAxios<ResponseBody<unknown[]>>('get', `/api/${storeId}/${list}`);
        return !!data.data?.length;
      })
    );
    return { billboard, category, size, color };
  } catch (error) {
    console.error('[ERROR] [GET_SETUP_PROGRESS]', error);
    return null;
  }
};
