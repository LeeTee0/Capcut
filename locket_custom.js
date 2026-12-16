/*
 * Locket MITM Feature Flag & Upload Inspector
 * Môi trường: Shadowrocket (iOS)
 */

const url = $request ? $request.url : "";
const isResponse = typeof $response !== "undefined" && $response !== null;

// Từ khóa mục tiêu để tự động quét cờ tính năng
const BOOL_KEYWORDS = [
  "filter", "effect", "ai", "gallery",
  "camera_roll", "cameraroll", "video", "beta"
];

const DURATION_KEYWORDS = [
  "duration", "max_video", "video_length", "max_seconds", "clip_length"
];

/**
 * Hàm đệ quy quét và chỉnh sửa các cờ tính năng trong JSON
 */
function patchFeatureFlags(node, path = "") {
  if (!node || typeof node !== "object") return;

  for (const key of Object.keys(node)) {
    const val = node[key];
    const lowerKey = key.toLowerCase();
    const currentPath = path ? `${path}.${key}` : key;

    // 1. Tự động bật các cờ Boolean khớp từ khóa
    if (typeof val === "boolean") {
      if (BOOL_KEYWORDS.some((kw) => lowerKey.includes(kw)) && val === false) {
        node[key] = true;
        console.log(`[PATCH BOOL] ${currentPath}: false -> true`);
      }
    }
    // 2. Tự động nâng giới hạn thời lượng video lên 30 giây (hoặc 30000ms)
    else if (typeof val === "number") {
      if (DURATION_KEYWORDS.some((kw) => lowerKey.includes(kw))) {
        if (val > 0 && val < 30) {
          node[key] = 30;
          console.log(`[PATCH NUM] ${currentPath}: ${val} -> 30`);
        } else if (val >= 1000 && val < 30000) {
          node[key] = 30000;
          console.log(`[PATCH MS] ${currentPath}: ${val} -> 30000`);
        }
      }
    }
    // 3. Xử lý trường hợp Firebase Remote Config trả về dạng chuỗi "false" hoặc số dạng chuỗi
    else if (typeof val === "string") {
      if (val === "false" && BOOL_KEYWORDS.some((kw) => lowerKey.includes(kw))) {
        node[key] = "true";
        console.log(`[PATCH STR-BOOL] ${currentPath}: "false" -> "true"`);
      }
    }
    // 4. Tiếp tục duyệt sâu vào object/mảng con
    else if (typeof val === "object") {
      patchFeatureFlags(val, currentPath);
    }
  }
}

// ============================================================
// LUỒNG 1: CAN THIỆP PHẢN HỒI CẤU HÌNH (HTTP RESPONSE)
// ============================================================
if (isResponse) {
  let body = $response.body;

  if (!body) {
    $done({});
  } else {
    try {
      let obj = JSON.parse(body);

      // Ghi log toàn bộ JSON gốc để kiểm tra tên biến thực tế
      console.log(`\n=== [LOCKET RESPONSE] ${url} ===`);
      console.log(JSON.stringify(obj, null, 2));

      // Chạy quét tự động
      patchFeatureFlags(obj);

      // ----------------------------------------------------------
      // [TÙY CHỈNH THỦ CÔNG SAU KHI ĐỌC LOG]
      // Nếu tên biến trên server khác dự đoán, bỏ dấu // và sửa lại tại đây:
      //
      // Ví dụ với API Locket:
      // if (obj.result && obj.result.data) {
      //   obj.result.data.ai_filter_enabled = true;
      //   obj.result.data.max_video_duration = 30;
      // }
      //
      // Ví dụ với Firebase Remote Config:
      // if (obj.entries) {
      //   obj.entries.camera_filters_enabled = "true";
      //   obj.entries.max_upload_seconds = "30";
      // }
      // ----------------------------------------------------------

      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`[LOCKET SCRIPT] Bỏ qua (không phải JSON): ${url}`);
    }

    $done({ body });
  }
}
// ============================================================
// LUỒNG 2: THEO DÕI GÓI TIN TẢI ẢNH / VIDEO LÊN (HTTP REQUEST)
// ============================================================
else {
  let reqBody = $request.body;

  if (reqBody) {
    try {
      let reqObj = JSON.parse(reqBody);
      console.log(`\n=== [LOCKET UPLOAD REQUEST] ${url} ===`);
      console.log(JSON.stringify(reqObj, null, 2));

      // Nếu muốn thử nghiệm gắn metadata bộ lọc khi gửi lên server, sửa tại đây:
      // reqObj.data.filter_id = "vintage_ai";

      reqBody = JSON.stringify(reqObj);
    } catch (err) {
      // Bỏ qua nếu body là dữ liệu nhị phân (ảnh/video raw)
    }
  }

  $done({ body: reqBody });
}
