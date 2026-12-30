/** 0.101.103: xe cà phê đứng sát đường hơn trước bấy nhiêu đơn vị (khớp tools/art/street_layout103.py). Mọi thứ gắn theo xe cộng thêm số này. */
export const CART_DY = 150;
/** Lòng đường và vỉa hè bên này (toạ độ phố): người chơi chỉ qua đường ở vạch kẻ. */
export const ROAD = { y0: 1786, y1: 2396, nearY1: 2730 };
/**
 * Bốn chỗ khách đứng lại uống bên trái xe (thay bàn ghế): từng cặp quay mặt vào nhau.
 * 0.101.107: cặp xa xe được dùng trước, hai cặp cách nhau và lùi khỏi lối đi trước xe (y 1768), trước đây cả bốn dồn sát đầu xe nên khách ra vào bị kẹt.
 */
export const STAND_SPOTS: { x: number; y: number; dir: 1 | -1 }[] = [{ x: 1024, y: 1650, dir: -1 }, { x: 894, y: 1658, dir: 1 }, { x: 1426, y: 1606, dir: -1 }, { x: 1296, y: 1614, dir: 1 }];
/**
 * 0.101.107: đi một chiều quanh xe. Lối trước bánh xe (y 1738–1772) chỉ vừa một người nên dành cho khách cầm ly đi về bên trái;
 * khách tới từ bên trái đi vòng phía sau xe (dải trống trước cửa tiệm) rồi nhập vào hàng chờ bên phải.
 */
export const AROUND = { /** rẽ lên dải sau từ đây, trước khi tới chỗ khách đứng uống */ up: 760, left: 1490, right: 2010, /** 0.110.1: 1536 → 1432: hẳn sau lưng người bán (mái vải xếp lớp ở 1530), trước đây khách bước ngay trong lòng xe */ back: 1432, front: 1768 };
