// ============================================================
// HIỂN THỊ THÔNG BÁO GIỚI THIỆU KÈM ẢNH KHI MỞ LOCKET
// ============================================================
(function showIntroBanner() {
  // 1. Dán link ảnh trực tiếp (.jpg / .png) của bạn vào đây
  var IMG_URL = "https://cdn.phototourl.com/anon/2026-12-16-9e6c1b1b-bfbc-4355-9291-fc3bd40ffbb2.jpg";

  // 2. Chống spam: chỉ hiện lại sau mỗi 5 phút (300000 ms) để tránh nhảy liên tục
  var COOLDOWN = 5 * 60 * 1000;
  var now = Date.now();
  var lastShown = Number($persistentStore.read("locket_intro_last_shown") || "0");

  if (now - lastShown > COOLDOWN) {
    $persistentStore.write(String(now), "locket_intro_last_shown");

    $notification.post(
      "LEE QUANG THANG ✨",                           // Tiêu đề chính
      "Locket Custom 2027 • AI Filter & Photobooth",  // Tiêu đề phụ
      "Chào mừng trở lại! Bản mod cá nhân hóa bởi Thawngs", // Nội dung giới thiệu
      {
        "media-url": IMG_URL,
        "url": "https://github.com/leetee0" // (Tùy chọn) Link mở ra khi chạm vào thông báo
      }
    );
  }
})();
