/** Sao chép sâu. structuredClone chỉ có từ iOS 15.4; máy iOS 15.0–15.3 (iPhone 6s / 7 / XS chưa cập nhật) dùng JSON (trạng thái game vốn đã là JSON). */
export function deepClone<T>(v: T): T {
  if (typeof structuredClone === "function") return structuredClone(v);
  return JSON.parse(JSON.stringify(v)) as T;
}
