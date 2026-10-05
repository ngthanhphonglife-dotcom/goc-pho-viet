/** Các loại khách và sở thích (tách riêng để công cụ mô phỏng dùng được mà không cần phần đồ hoạ). */
export type CustomerType = "office" | "student" | "shipper" | "casual";
export const TYPES: Record<CustomerType, { name: string; looks: string[]; patience: number; speed: number; likes: Record<string, number> }> = {
  office: { name: "Khách văn phòng", looks: ["kh_vp1", "kh_vp2"], patience: 40, speed: 125, likes: { den: 3, sua: 3, tratac: 1, bacxiu: 2, tradao: 1 } },
  student: { name: "Học sinh", looks: ["kh_hs1", "kh_hs2"], patience: 55, speed: 105, likes: { den: 0.5, sua: 2, tratac: 4, bacxiu: 3, tradao: 4 } },
  shipper: { name: "Shipper", looks: ["kh_ship1", "kh_ship2"], patience: 30, speed: 150, likes: { den: 3, sua: 3, tratac: 1, bacxiu: 1, tradao: 1 } },
  casual: { name: "Khách ghé quán", looks: ["kh_dl1", "kh_dl2", "kh_dl3"], patience: 60, speed: 110, likes: { den: 2, sua: 2, tratac: 2, bacxiu: 2, tradao: 2 } },
};
