import {
  GalleryHorizontalEnd,
  LayoutDashboard,
  type LucideIcon,
  Package,
  Palette,
  ReceiptText,
  Ruler,
  Settings,
  Shapes,
} from "lucide-react";

export interface NavItem {
  key: string;
  title: string;
  /** Path segment after the store id; empty for the overview. */
  segment: string;
  icon: LucideIcon;
  placement: "main" | "footer";
}

export const NAV_ITEMS: NavItem[] = [
  { key: "overview", title: "Overview", segment: "", icon: LayoutDashboard, placement: "main" },
  { key: "products", title: "Products", segment: "products", icon: Package, placement: "main" },
  { key: "orders", title: "Orders", segment: "orders", icon: ReceiptText, placement: "main" },
  { key: "categories", title: "Categories", segment: "categories", icon: Shapes, placement: "main" },
  { key: "billboards", title: "Billboards", segment: "billboards", icon: GalleryHorizontalEnd, placement: "main" },
  { key: "sizes", title: "Sizes", segment: "sizes", icon: Ruler, placement: "main" },
  { key: "colors", title: "Colors", segment: "colors", icon: Palette, placement: "main" },
  { key: "settings", title: "Settings", segment: "settings", icon: Settings, placement: "footer" },
];

export const navHref = (storeId: string, item: NavItem) =>
  item.segment ? `/${storeId}/${item.segment}` : `/${storeId}`;

export const isNavActive = (pathname: string, storeId: string, item: NavItem) => {
  const href = navHref(storeId, item);
  return item.segment ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href;
};
