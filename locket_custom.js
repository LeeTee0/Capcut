/*
 * Locket MITM - Inject AI Filters & Photobooth Frames
 */

// 1. THAY ĐƯỜNG DẪN THƯ MỤC CHỨA ẢNH ICON CỦA BẠN VÀO ĐÂY
const S = "https://your-cdn-domain.com/stickers/";
const U = "https://your-cdn-domain.com/dio/";

// 2. Hàm dựng cấu trúc Object cho Filter AI và Khung ảnh
function mkF(id, name, prompt, color1, color2, icon) {
  return {
    id: id,
    name: name,
    prompt: prompt,
    colors: [color1, color2],
    icon_url: icon,
    is_enabled: true
  };
}

function mkFrame(id, name, assetKey) {
  return {
    id: id,
    name: name,
    asset_key: assetKey,
    is_enabled: true
  };
}

// 3. Danh sách AI Filters
var aiF = [
  mkF("stk_rose_flower","Ngậm Hoa Hồng","Show the person with the same pose and background, but with a single rose in their mouth.","#E11D48","#FB7185",S+"stk_rose_flower.png"),
  mkF("stk_shrek_ogre","Tai Ogre Shrek","Turn the person into Shrek with rounded ears, keeping pose and hairstyle natural.","#84CC16","#65A30D",S+"stk_shrek_ogre.png"),
  mkF("stk_superhero_cape","Siêu Anh Hùng","Suit them up like a superhero in blue and red with a flowing cape, same pose.","#DC2626","#FBBF24",S+"stk_superhero_cape.png"),
  mkF("stk_spooky_ghost","Bóng Ma Nhỏ","Keep pose and background, insert a realistic ghost subtly in the background.","#38BDF8","#818CF8",S+"stk_spooky_ghost.png"),
  mkF("stk_pirate_hat","Mũ Cướp Biển","Dress them like a pirate from Pirates of the Caribbean, same pose and expression.","#0F172A","#E2E8F0",S+"stk_pirate_hat.png"),
  mkF("stk_volcano_lava","Núi Lửa Dung Nham","Replace the ground with molten lava and volcanic sparks, keep subject rooted.","#EA580C","#EF4444",S+"stk_volcano_lava.png"),
  mkF("stk_rain_storm","Mưa Bão Sấm Sét","Keep pose, dress as Wuthering Heights character, dramatic cinematic look.","#3B82F6","#6366F1",S+"stk_rain_storm.png"),
  mkF("stk_fortnite_llama","Llama Fortnite","Render the whole scene in Fortnite video game style, same pose.","#A855F7","#EC4899",S+"stk_fortnite_llama.png"),
  mkF("stk_watercolor_art","Tranh Màu Nước","Render the entire scene as a watercolor painting with flowing brush strokes.","#06B6D4","#F43F5E",S+"stk_watercolor_art.png"),
  mkF("stk_golden_hour","Nắng Hoàng Hôn","Make the scene look shot at peak golden hour with warm light and long shadows.","#F59E0B","#F97316",S+"stk_golden_hour.png"),
  mkF("stk_jungle_leaf","Rừng Nhiệt Đới","Overgrow the background with plants seamlessly, keep subject in place.","#16A34A","#15803D",S+"stk_jungle_leaf.png"),
  mkF("stk_cute_zombie","Zombie Chibi","Turn them into a zombie keeping pose and expression identical.","#10B981","#8B5CF6",S+"stk_cute_zombie.png"),
  mkF("stk_fireworks","Pháo Hoa Rực Rỡ","Fill the night sky with fireworks reflecting colorful light on the subject.","#EC4899","#8B5CF6",S+"stk_fireworks.png"),
  mkF("stk_new_year_2026","Năm Mới 2026","Decorative glasses that say Happy New Year 2026, same pose.","#F59E0B","#EF4444",S+"stk_new_year_2026.png"),
  mkF("stk_harry_potter","Phù Thủy Hogwarts","Show them as a Harry Potter character in a house robe, same framing.","#740001","#D3A625",S+"stk_harry_potter.png"),
  mkF("stk_minecraft","Minecraft 3D","Make everything look built from Minecraft blocks and people as block characters.","#22C55E","#0EA5E9",S+"stk_minecraft.png"),
  mkF("stk_fire_flame","Ngọn Lửa Rực Cháy","Add a cinematic flame effect in front of the face, staged performance look.","#F97316","#EAB308",S+"stk_fire_flame.png"),
  mkF("stk_giant_spider","Nhện Khổng Lồ","Place a realistic spider perched on their shoulder or head.","#334155","#EF4444",S+"stk_giant_spider.png"),
  mkF("stk_ocean_underwater","Thủy Cung Đại Dương","Make them and the surroundings look underwater, same pose.","#06B6D4","#3B82F6",S+"stk_ocean_underwater.png"),
  mkF("stk_ufo_alien","UFO & Alien","Add a subtle UFO in the sky or a hidden alien in the background.","#10B981","#8B5CF6",S+"stk_ufo_alien.png"),
  mkF("stk_dio_looksmaxing","Looks-Maxxing","Enhance facial features in a looksmaxxing style, keep identity.","#F59E0B","#FDE68A",U+"stk_dio_looksmaxing.png"),
  mkF("stk_dio_influencer","Influencer","Make them look like a polished social media influencer, same pose.","#EC4899","#F9A8D4",U+"stk_dio_influencer.png"),
  mkF("stk_dio_toothless","Toothless","Add a Toothless dragon companion beside them, same framing.","#0F172A","#64748B",U+"stk_dio_toothless.png"),
  mkF("stk_dio_braces","Braces","Give them braces, keep face and pose unchanged.","#38BDF8","#E0F2FE",U+"stk_dio_braces.png"),
  mkF("stk_dio_tatted","Tatted","Add realistic tattoos on arms and neck.","#111827","#6B7280",U+"stk_dio_tatted.png"),
  mkF("stk_dio_bearded","Beard","Add a natural looking beard, keep identity.","#78350F","#D6A36A",U+"stk_dio_bearded.png"),
  mkF("stk_dio_mohawk","Mohawk","Change hairstyle to a mohawk, keep face identical.","#EF4444","#FCA5A5",U+"stk_dio_mohawk.png"),
  mkF("stk_dio_bob","Bob Cut","Change hairstyle to a bob cut, keep face identical.","#1F2937","#9CA3AF",U+"stk_dio_bob.png"),
  mkF("stk_dio_bleached_hair","Blond & Bleached","Bleach and lighten the hair to blonde, keep everything else.","#FACC15","#FEF3C7",U+"stk_dio_bleached_hair.png"),
  mkF("stk_dio_princess","Princess","Dress them as a princess with a tiara, same pose.","#F472B6","#FDE68A",U+"stk_dio_princess.png"),
  mkF("stk_dio_cash","Ca$h Money","Surround them with cash and money rain, same pose.","#22C55E","#BBF7D0",U+"stk_dio_cash.png"),
  mkF("stk_dio_slimed","Slimed","Cover them in green slime splatter.","#84CC16","#D9F99D",U+"stk_dio_slimed.png"),
  mkF("stk_dio_happy_birthday","Happy Birthday","Add birthday party decorations and balloons, same pose.","#F97316","#FDE68A",U+"stk_dio_happy_birthday.png"),
  mkF("stk_dio_flower_crown","Flower Crown","Place a flower crown on their head.","#FB7185","#BBF7D0",U+"stk_dio_flower_crown.png"),
  mkF("stk_dio_cutesy","Cutesy","Make the photo cutesy and soft pastel, keep identity.","#F9A8D4","#FCE7F3",U+"stk_dio_cutesy.png"),
  mkF("stk_dio_sticker_face","Sticker Face","Turn their face into a cute sticker style cutout.","#FBBF24","#FDE68A",U+"stk_dio_sticker_face.png"),
  mkF("stk_dio_love_bug","Love Bug","Add floating hearts and love effects around them.","#F43F5E","#FECDD3",U+"stk_dio_love_bug.png"),
  mkF("stk_dio_cowboy","Cowboy & Cowgirl","Dress them as a cowboy or cowgirl with hat, same pose.","#B45309","#FDE68A",U+"stk_dio_cowboy.png"),
  mkF("stk_dio_giraffe","Giraffe","Add a giraffe beside them, same framing.","#D97706","#FDE68A",U+"stk_dio_giraffe.png"),
  mkF("stk_dio_wedding","Wedding","Dress them as a bride or groom, same pose.","#F8FAFC","#E2E8F0",U+"stk_dio_wedding.png"),
  mkF("stk_dio_clown","Clown","Turn them into a clown with makeup, same pose.","#EF4444","#FDE68A",U+"stk_dio_clown.png"),
  mkF("stk_dio_sweat_hearts","Sweet Hearts","Add cute hearts and sparkles around the subject.","#FB7185","#FCE7F3",U+"stk_dio_sweat_hearts.png"),
  mkF("stk_dio_frosty","Frosty","Make a snowy winter scene with frost effects.","#38BDF8","#E0F2FE",U+"stk_dio_frosty.png"),
  mkF("stk_dio_elf","Elf","Dress them as a Christmas elf.","#16A34A","#FACC15",U+"stk_dio_elf.png"),
  mkF("stk_dio_santa","Santa","Dress them as Santa with beard, same pose.","#DC2626","#F8FAFC",U+"stk_dio_santa.png"),
  mkF("stk_dio_easter_bunny","Easter Bunny","Dress them with bunny ears for Easter.","#F9A8D4","#E9D5FF",U+"stk_dio_easter_bunny.png"),
  mkF("stk_dio_easter_chick","Easter Chick","Add a cute Easter chick beside them.","#FACC15","#FDE68A",U+"stk_dio_easter_chick.png"),
  mkF("stk_dio_lucky_face","Lucky Face","Add lucky clover and green festive effects.","#22C55E","#BBF7D0",U+"stk_dio_lucky_face.png"),
  mkF("disco_lights","Disco","Cast multicolored disco light spots across the scene, keep subject unchanged.","#8B5CF6","#C4B5FD",U+"stk_dio_disco.png")
];

// 4. Danh sách Khung ảnh (Frames)
var frames = [
  mkFrame("pb_strawberry","Photobooth Berry Days","pb_strawberry"),
  mkFrame("pb_vintage","Photobooth Happy Snap","pb_vintage"),
  mkFrame("pb_galaxy","Photobooth Sky Diary","pb_galaxy"),
  mkFrame("photobooth_4cut","Photobooth 4 ô","photobooth_4cut"),
  mkFrame("photobooth_cute","Photobooth Cute","photobooth_cute"),
  mkFrame("pb_holo_4cut","Photobooth Y2K Holo","pb_holo_4cut"),
  mkFrame("pb_scrapbook_ripped_4cut","Photobooth Scrapbook","pb_scrapbook_ripped_4cut"),
  mkFrame("pb_ripped_paper_4cut","Photobooth Ripped Paper","pb_ripped_paper_4cut"),
  mkFrame("pb_denim_ripped_2x2","Photobooth Denim","pb_denim_ripped_2x2"),
  mkFrame("photoboot","Photobooth Cổ Điển","photoboot"),
  mkFrame("cmt_locket","Locket Việt Nam","cmt_locket"),
  mkFrame("khung_hello_kitty_h_ng_pastel","Khung Hello Kitty Hồng","khung_hello_kitty_h_ng_pastel"),
  mkFrame("khung_nh_n_pastel_vi_n_ren","Nơ Pastel Viền Ren","khung_nh_n_pastel_vi_n_ren"),
  mkFrame("khung_nh_hoa_pastel_vi_n_xanh_m_nh","Hoa Xinh Pastel","khung_nh_hoa_pastel_vi_n_xanh_m_nh"),
  mkFrame("khung_vu_ng_ng_i_sao_h_ng_pastel","Ngôi Sao Hồng","khung_vu_ng_ng_i_sao_h_ng_pastel"),
  mkFrame("khung_nh_pastel_vi_n_s_h_i_c_u","Sò Hải Cẩu Pastel","khung_nh_pastel_vi_n_s_h_i_c_u"),
  mkFrame("khung_nh_shin_chan_vi_n_m_nh","Shin-Chan Viền Mảnh","khung_nh_shin_chan_vi_n_m_nh"),
  mkFrame("sinh_nh_t_hello_kitty_ho_i_c","Sinh Nhật Hello Kitty","sinh_nh_t_hello_kitty_ho_i_c"),
  mkFrame("pb_single_y2k_silver_holo","Khung Y2K Silver Holo","pb_single_y2k_silver_holo"),
  mkFrame("pb_single_denim_ripped","Khung Denim Cá Tính","pb_single_denim_ripped"),
  mkFrame("pb_single_film_nostalgia","Khung Film Hoài Cổ","pb_single_film_nostalgia")
];

// 5. Can thiệp dữ liệu phản hồi (MITM Response)
let body = $response.body;
if (body) {
  try {
    let obj = JSON.parse(body);

    // Gắn danh sách filter và frame vào dữ liệu trả về
    // (Chỉnh lại tên trường `ai_filters` / `frames` cho khớp với API đích bạn đang bắt)
    if (obj.result && obj.result.data) {
      obj.result.data.ai_filters = aiF;
      obj.result.data.frames = frames;
    } else {
      obj.ai_filters = aiF;
      obj.frames = frames;
    }

    body = JSON.stringify(obj);
  } catch (e) {
    console.log("Lỗi parse JSON: " + e);
  }
}

$done({ body });
