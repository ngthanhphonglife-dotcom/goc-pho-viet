// Sinh bởi tools/art/stall_pack.py — icon món / nguyên liệu / dụng cụ đã có ảnh chibi PNG (còn lại dùng .svg cũ).
const PNG = new Set<string>(["drink_bacxiu", "drink_cacao", "drink_camep", "drink_che", "drink_com", "drink_den", "drink_muttac", "drink_rieng_cf", "drink_rieng_sua", "drink_rieng_tra", "drink_sua", "drink_suachua", "drink_tradao", "drink_trasua", "drink_tratac", "food_banhmi", "food_banhngot", "food_banhmichao", "food_banhmithapcam", "food_banhmitrung", "food_xoi", "ing_beans", "ing_bread", "ing_cha", "ing_coconut", "ing_condensed", "ing_cup", "ing_dochua", "ing_egg", "ing_ice", "ing_kumquat", "ing_milk", "ing_orange", "ing_pate", "ing_peach", "ing_redbean", "ing_sugar", "ing_tea", "ing_topping", "ing_xoi", "ing_yogurt", "tool_basket", "tool_board", "tool_coffee", "tool_crushed", "tool_crusher", "tool_cups", "tool_ekettle", "tool_espresso", "tool_fried", "tool_grinder", "tool_grounds", "tool_ice", "tool_kettle", "tool_knife", "tool_loaf", "tool_oven", "tool_pan", "tool_paper", "tool_pf", "tool_phin", "tool_phin_top", "tool_sauce", "tool_sealer", "tool_shaker", "tool_spoon", "tool_tamper", "tool_teapot", "tool_tray", "up_canopy", "up_machine", "up_menu", "up_seats"]);
export const ITEMS_DIR = import.meta.env.BASE_URL + "art/items/";
export function itemSrc(icon: string): string { return ITEMS_DIR + icon + (PNG.has(icon) ? ".png" : ".svg"); }
/** Chuyển đường dẫn icon .svg cũ sang .png nếu có ảnh mới. */
export function upgradeIconSrc(src: string): string {
  const m = /\/art\/items\/([a-z0-9_]+)\.svg$/.exec(src);
  return m && PNG.has(m[1]) ? src.replace(/\.svg$/, ".png") : src;
}
