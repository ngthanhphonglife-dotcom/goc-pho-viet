// Tạo bởi tools/art/portrait_pack.py — các id có chân dung ảnh AI (.png); còn lại dùng .svg cũ.
export const PORTRAIT_PNG = new Set<string>(["anhphong", "banxoi", "bena", "chunam", "chutu", "cn1", "cn2", "coba", "congan", "cosau", "csgt", "dichin", "dienluc", "doanhnhan", "dongnat", "hoang", "hanh", "kh_dl1", "kh_dl2", "kh_dl3", "kh_hs1", "kh_hs2", "kh_ship1", "kh_ship2", "kh_vp1", "kh_vp2", "khang", "lan", "mai", "minh", "nam", "ongbay", "pccc", "player", "player_f", "qltt", "sv1", "tam", "sv2", "tratu", "xeom", "yte", "chutam", "comuoi", "conam"]);
export const STORY_PNG = new Set<string>(["batam", "boss", "hai", "hanh", "khachla", "khoa", "mate", "me", "totruong"]);
/** Đường dẫn chân dung của một nhân vật / kiểu khách (đã có ảnh AI thì .png, chưa thì .svg). */
export const portraitFile = (id: string): string => `portrait_${id}${PORTRAIT_PNG.has(id) ? ".png" : ".svg"}`;
/** "chars/portrait_x" (tên trong sự kiện / vai trò, không đuôi) → đường dẫn đủ đuôi; "story/p_x" → .png nếu có trong STORY_PNG, chưa thì .svg. */
export const whoFile = (who: string): string => { const m = /^chars\/portrait_(\w+)$/.exec(who); if (m) return `chars/${portraitFile(m[1])}`; const s = /^story\/p_(\w+)$/.exec(who); return s && STORY_PNG.has(s[1]) ? `${who}.png` : `${who}.svg`; };
