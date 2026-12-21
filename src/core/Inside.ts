/**
 * Vào quán (cảnh trong nhà) đã gỡ khỏi game từ 0.101.80: ngoài phố chỉ còn mặt tiền quán, không còn nút "Vào quán".
 * Mã cảnh trong quán (SideRoom, ShopFloor, CounterScene...) giữ nguyên nhưng không ai vào được, để dùng lại khi có tranh mới.
 * Test các phase cũ (kiểm trong quán) bật lại bằng sessionStorage `gpv.test.inside` = "1"; dev bật bằng localStorage `gpv.inside` = "1".
 */
export function insideOn(): boolean {
  try { return sessionStorage.getItem("gpv.test.inside") === "1" || localStorage.getItem("gpv.inside") === "1"; } catch { return false; }
}
