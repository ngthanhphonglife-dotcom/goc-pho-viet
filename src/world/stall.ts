/** 0.101.103: xe cà phê đứng sát đường hơn trước bấy nhiêu đơn vị (khớp tools/art/street_layout103.py). Mọi thứ gắn theo xe cộng thêm số này. */
export const CART_DY = 150;
/** Lòng đường và vỉa hè bên này (toạ độ phố): người chơi chỉ qua đường ở vạch kẻ. */
export const ROAD = { y0: 1786, y1: 2396, nearY1: 2730 };
/** Bốn chỗ khách đứng lại uống bên trái xe (thay bàn ghế): từng cặp quay mặt vào nhau. */
export const STAND_SPOTS: { x: number; y: number; dir: 1 | -1 }[] = [{ x: 1414, y: 1640, dir: -1 }, { x: 1268, y: 1650, dir: 1 }, { x: 1474, y: 1744, dir: -1 }, { x: 1326, y: 1752, dir: 1 }];
