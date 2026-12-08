# Phase 76 bước 3: prompt vẽ nhân vật và lực lượng cho phố nhìn chéo (Gemini, tiếng Anh)

Dán **STYLE** (cùng khối STYLE trong `PHASE_75_PROMPTS.md`) vào đầu mỗi prompt. Mỗi bảng một lần gửi, ảnh 16:9, cùng một cuộc trò chuyện với các bảng phố trước để đồng bộ. Khi gửi bảng người đi đường, đính kèm một bảng đã có (ví dụ `c_worker`) làm mẫu tỉ lệ.

## G. Nhân vật cố định của phố (mỗi người một bảng: đi từ trước 6 khung, đi từ sau 6 khung)
```
[STYLE] Reference: match the character proportions and outline style of the attached sheet. One character per sheet, 2 rows x 6 frames: row 1 = walking cycle seen from the FRONT (lower-right facing), row 2 = the same walking cycle seen from the BACK. Characters (one sheet each): (1) "Chu Tu", a middle-aged motorbike mechanic with a stubble, a faded blue work shirt with grease stains, a rag in his back pocket, flip-flops, (2) "Co Ba", a friendly grocery shop owner in her 50s, short permed hair, floral blouse, an apron, carrying a small woven basket, (3) a ward police officer in Vietnamese olive-green uniform with cap and a whistle, (4) a traffic police officer in a yellow-green reflective vest, white helmet and gloves, (5) a doctor from the ward health station in a white coat with a stethoscope, (6) a market-management inspector in a grey uniform shirt carrying a clipboard.
```

## H. Xe lực lượng và xe ôm (mỗi xe 4 hướng)
```
[STYLE] A sheet of vehicles with riders, each shown in 4 directions in one row (facing lower-right, facing upper-left, facing lower-left, facing upper-right), 4 rows: police motorbike with an olive-green uniformed officer and a small blue light on the back, traffic police motorbike with a yellow-green vest officer, xe om motorbike taxi driver (retro helmet, jacket) with a passenger on the back seat, small ambulance van (white with a red cross, blank plate). Same scale as the earlier vehicle sheet.
```

## I. Mặt tiền quán cà phê (làm thay bản đồ hoạ mã hiện tại, 2 bản)
Một công trình hai tầng thấp, mặt tiền hướng xuống phải, bề rộng chân công trình bằng khoảng 7 ô nền, có cửa kính chính giữa, hai cửa sổ lớn, mái hiên sọc đỏ trắng, bảng tên trống (để game tự viết chữ), mái bằng có gờ.
```
[STYLE] Two versions of the same corner cafe building, side by side, same size and viewpoint: (1) OPEN: warm lit glass door in the middle of the facade, two large windows with potted plants, a red and white striped awning over the door and windows, a blank dark-green signboard above the door, flat roof with a low parapet; (2) CLOSED FOR RENT: same building but a grey roll-down metal shutter over the door and windows, no awning, a blank cream signboard, slightly dusty. The building footprint is about 7 x 7 isometric tiles; visible faces are the facade (lower-right) and the plain side wall (lower-left) with two windows.
```

## Trạng thái
G đã dùng (0.91.0, Phase 79). H và I đã dùng (0.92.0, Phase 80): `tools/art/street_src/vehicles2.png`, `facade.png`.

## Sau khi có hình
Gửi bảng nào xong thì tôi cắt và ghép: G (nhân vật cố định, thay Chú Tư / Cô Ba / công an / bác sĩ trên phố 2D), rồi H (xe lực lượng), I (mặt tiền).
