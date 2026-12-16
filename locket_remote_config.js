// ============================================================
// HIỂN THỊ THÔNG BÁO GIỚI THIỆU KÈM ẢNH KHI MỞ LOCKET
// ============================================================
(function showIntroBanner() {
  // 1. Dán link ảnh trực tiếp (.jpg / .png) của bạn vào đây
  var IMG_URL = "https://LINK_ANH_TRUC_TIEP_CUA_BAN.jpg";

  // 2. Chống spam: chỉ hiện lại sau mỗi 5 phút (300000 ms) để tránh nhảy liên tục
  var COOLDOWN = 5 * 60 * 1000;
  var now = Date.now();
  var lastShown = Number($persistentStore.read("locket_intro_last_shown") || "0");

  if (now - lastShown > COOLDOWN) {
    $persistentStore.write(String(now), "locket_intro_last_shown");

    $notification.post(
      "LEE QUANG THANG ✨",                           // Tiêu đề chính
      "Locket Custom 2027 • AI Filter & Photobooth",  // Tiêu đề phụ
      "Chào mừng trở lại! Bản mod cá nhân hóa bởi Thawngs — Hải Phòng.", // Nội dung giới thiệu
      {
        "media-url": IMG_URL,
        "url": "https://github.com/" // (Tùy chọn) Link mở ra khi chạm vào thông báo
      }
    );
  }
})();
