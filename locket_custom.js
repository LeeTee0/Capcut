// v3.4: Fix AI Filters + Photobooth + Mic + Custom Color/Emoji Caption + Banner Thumbnail
(function () {
  var o = {};

  // --- Chan 304 / cache / loc sach header de tranh cat cut body ---
  var status = ($response && $response.status === 304) ? 200 : ($response ? $response.status : 200);
  var srcH = ($response && $response.headers) ? $response.headers : {};
  var headers = {};
  var dropH = ["etag", "cache-control", "alt-svc", "content-length", "content-encoding", "expires", "pragma"];
  var hKeys = Object.keys(srcH);
  for (var hi = 0; hi < hKeys.length; hi++) {
    var hk = hKeys[hi];
    if (dropH.indexOf(hk.toLowerCase()) === -1) {
      headers[hk] = srcH[hk];
    }
  }
  headers["Cache-Control"] = "no-cache, no-store, max-age=0";

  try {
    o = JSON.parse(($response && $response.body) ? $response.body : "") || {};
  } catch (e) {
    o = {};
  }

  // --- Ep SDK fetch lai moi lan mo app ---
  o.state = "UPDATE";
  o.etag = "thawngs-" + Date.now();
  o.templateVersion = String(Date.now());
  o.minFetchInterval = "0s";

  o.entries = (o.entries && typeof o.entries === "object") ? o.entries : {};

  var S  = "https://locket-vip.mhiep20077.workers.dev/assets/stickers/";
  var FR = "https://locket-vip.mhiep20077.workers.dev/assets/frames/";
  var U  = "https://uplocket.io.vn/uploads/stickers/";

  var g = [
    "camera_roll","camera_roll_video","camera_roll_video_upload","camera_roll_longer_video",
    "photo_library_video","gallery_video","longer_video","extended_video_30s",
    "video","video_15s","video_30s","video_60s","video_upload",
    "custom_widget_frames","widget_frames","app_icon_picker","camera_theme",
    "locket_views","long_captions","unlimited_friends","priority_support",
    "profile_badge","gold_since_badge","remove_ads","streak_recovery","streaks",
    "groups","private_mode","viewer_mode","close_friends","profile_cover",
    "camera_filters","ai_filters","locket_ai_filters","holiday_filters","filters","filter",
    "photobooth","photobooth_frames","camera_filter_sheet","microphone","video_sound","flash","ultra_wide",
    "record_audio","video_audio","camera_audio","audio_recording","mic_button",
    "custom_captions","custom_caption","caption_color_picker","caption_emoji_picker"
  ];
  for (var i = 0; i < g.length; i++) o.entries[g[i] + "_enabled"] = "true";

  var flags = {
    is_gold:"true", has_gold:"true", is_gold_user:"true", user_is_gold:"true",
    gold_user:"true", gold_active:"true", all_filters_free:"true",
    unlocked_filters:"true", free_filters_enabled:"true",
    filter_selection_enabled:"true", camera_filter_sheet_selection_enabled:"true",
    camera_filters_enabled:"true", ai_filters_enabled:"true", locket_ai_filters_enabled:"true",
    holiday_filters_enabled:"true", photobooth_enabled:"true", photobooth_frames_enabled:"true",
    filter_paywall_enabled:"false", camera_filter_paywall_enabled:"false",
    filter_upsell_enabled:"false", require_gold_for_filters:"false",
    requires_gold_for_filters:"false", requires_gold_for_camera_filters:"false",
    requires_gold_for_camera_filter:"false", camera_filter_requires_gold:"false",
    camera_filters_require_gold:"false", ai_filter_requires_gold:"false",
    ai_filters_require_gold:"false", filter_requires_gold:"false",
    filters_require_gold:"false", camera_filter_gold_only:"false",
    camera_filters_gold_only:"false", filter_gold_only:"false", filters_gold_only:"false",
    ai_filter_gold_only:"false", ai_filters_gold_only:"false",
    // badge
    profile_badge_visible:"true", profile_badge_enabled:"true", profile_badge:"true",
    gold_badge:"true", gold_badge_enabled:"true", show_gold_badge:"true",
    gold_since_badge_enabled:"true", gold_since_badge_visible:"true",
    profile_badge_v2:"true", badge_enabled:"true", widget_badge_enabled:"true",
    // mic & audio
    microphone_enabled:"true", camera_microphone_enabled:"true",
    video_sound_enabled:"true", audio_enabled:"true", mic_enabled:"true",
    audio_session_deactivation_enabled:"true", capture_audio_enabled:"true",
    record_audio_enabled:"true", video_audio_enabled:"true", camera_audio_enabled:"true",
    enable_microphone:"true", enable_mic:"true", enable_video_audio:"true",
    show_mic_button:"true", mic_button_enabled:"true", camera_mic_button_enabled:"true",
    allow_microphone:"true", can_record_audio:"true", audio_recording_enabled:"true",
    sound_enabled:"true", mute_button_enabled:"true", video_mic_default_on:"true",
    // filter button
    camera_filter_button_enabled:"true", show_camera_filter_button:"true",
    camera_filter_sheet_enabled:"true", allows_custom_filters:"true",
    // custom caption + mau + icon
    captions_enabled:"true", overlay_navigator_enabled:"true",
    custom_caption_enabled:"true", custom_captions_enabled:"true",
    caption_color_picker_enabled:"true", caption_custom_color_enabled:"true",
    caption_emoji_picker_enabled:"true", caption_icon_picker_enabled:"true",
    free_text_caption_enabled:"true", editable_captions_enabled:"true",
    music_caption_enabled:"true", link_caption_link_enabled:"true",
    // chung
    cache_ttl_seconds:"0", client_cache_ttl_sec:"0",
    max_friends_count:"999999", friend_limit_mode:"disabled",
    country_code:"US", region_code:"US", is_us_user:"true",
    history_ads_mode:"off", sentry_sample_rate:"0",
    upload_main_image_quality:"1.0", upload_main_image_size:"1440"
  };
  for (var f in flags) o.entries[f] = flags[f];

  var dk = [
    "max_video_duration","video_max_duration","video_trim_max_duration","trim_max_duration",
    "camera_roll_max_duration","camera_roll_video_max_duration","camera_roll_duration",
    "gold_max_duration","goldMaxDuration","longer_video_duration"
  ];
  for (var d = 0; d < dk.length; d++) o.entries[dk[d]] = "60.0";

  o.entries.max_file_size = "104857600";
  o.entries.max_upload_bytes = "104857600";
  o.entries.video_quality_mbps = "0.6";
  o.entries.video_quality_mbps_num = "0.6";

  try {
    var fg = JSON.parse(o.entries.feature_gates || "{}");
    for (var k in fg) fg[k] = "enabled";
    for (var i2 = 0; i2 < g.length; i2++) fg[g[i2]] = "enabled";
    fg.longer_video_30s = "enabled";
    fg.can_record_60s_video = "enabled";
    fg.can_upload_30s_video = "enabled";
    fg.microphone = "enabled";
    fg.video_sound = "enabled";
    fg.record_audio = "enabled";
    fg.camera_audio = "enabled";
    fg.custom_caption = "enabled";
    fg.caption_color_picker = "enabled";
    o.entries.feature_gates = JSON.stringify(fg);
  } catch (e) {}

  // ---- Camera: bat full mic + nut filter ----
  var cam = {
    gold_max_duration: 60, max_duration: 60, ultra_wide: true, ultraWide: true,
    volume_button: true, volumeButton: true, flash_button: true, flashButton: true,
    microphone: true, mic: true, mic_button: true, micButton: true,
    show_mic_button: true, showMicButton: true, enable_mic: true, enableMic: true,
    audio: true, record_audio: true, recordAudio: true,
    video_sound: true, videoSound: true, mute_button: true, muteButton: true,
    telephoto: true, srgb: true, lanczos: true,
    quality_mbps: 0.6, qualityMbps: 0.6,
    showFilterButton: true, show_filter_button: true, filter_button: true,
    allowsCustomFilters: true, sheetEnabled: true, openSheetImmediately: false
  };
  o.entries.camera = JSON.stringify(cam);

  var camRoll = {
    gold_max_duration: 60, goldMaxDuration: 60, video_max_duration: 60,
    videoMaxDuration: 60, max_duration: 60, maxDuration: 60,
    trim_max_duration: 60, trimMaxDuration: 60,
    camera_roll_max_duration: 60, camera_roll_video_max_duration: 60,
    max_file_size: 104857600, max_upload_bytes: 104857600, max_size_bytes: 104857600,
    quality_mbps: 0.6, qualityMbps: 0.6, flash_button: true
  };
  o.entries.camera_roll = JSON.stringify(camRoll);

  // ---- Bo loc AI (49 filters nang cap prompt chi tiet) ----
  function mkF(id, name, prompt, c1, c2, url, cat) {
    var ic = { url: url, iconUrl: url, remoteImage: url, sfSymbol: "sparkles", symbol: "sparkles", emoji: "" };
    return {
      uid: id, id: id, name: name, category: cat || "AI",
      prompt: prompt, productUrl: null,
      colors: [c1, c2], captureButtonColors: [c1, c2],
      icon: ic, textColor: "#FFFFFF", style: "normal", overlay: true,
      overlayImageUrl: url, overlayImageURL: url, imageUrl: url, iconUrl: url,
      referenceImages: [], requires_gold: false, requiresGold: false,
      is_gold: false, isGold: false, unlocked: true, is_unlocked: true,
      isUnlocked: true, free: true, allowsTryFilter: true, allows_try_filter: true,
      tryButtonEnabled: true, try_button_enabled: true,
      type: "normal", filterType: "normal"
    };
  }

  function mkFrame(id, name, file) {
    var url = FR + file + ".png";
    var r = mkF(id, name, file, "#FFB6C1", "#FF69B4", url, "Photobooth");
    r.style = "cutout"; r.filterType = "cutout"; r.type = "frame";
    return r;
  }

  var aiF = [
    mkF("stk_rose_flower","Ngậm Hoa Hồng","Photorealistic edit: preserve the person's exact facial features, identity, pose, and background, holding a fresh deep-red rose stem gently in their mouth with realistic petals, natural shadows on the lips, and matching ambient lighting.","#E11D48","#FB7185",S+"stk_rose_flower.png"),
    mkF("stk_shrek_ogre","Tai Ogre Shrek","Photorealistic fantasy portrait: transform the person into a realistic Shrek-style ogre with textured olive-green skin and iconic trumpet-shaped ears, strictly preserving their exact facial structure, eyes, expression, hairstyle, and natural lighting.","#84CC16","#65A30D",S+"stk_shrek_ogre.png"),
    mkF("stk_superhero_cape","Siêu Anh Hùng","Cinematic photorealistic portrait: dress the person in a detailed blue-and-red modern superhero suit with subtle fabric texture and a flowing red cape, strictly preserving their exact face, identity, pose, and background with dramatic natural rim lighting.","#DC2626","#FBBF24",S+"stk_superhero_cape.png"),
    mkF("stk_spooky_ghost","Bóng Ma Nhỏ","Photorealistic edit: keep the person's exact face, pose, and lighting unchanged, subtly adding a translucent, eerie Victorian-style ghost figure partially blurred in the distant background with realistic atmospheric haze.","#38BDF8","#818CF8",S+"stk_spooky_ghost.png"),
    mkF("stk_pirate_hat","Mũ Cướp Biển","Cinematic photorealistic portrait: dress the person in a weathered Caribbean pirate captain outfit with a leather tricorn hat, textured coat, and subtle gold accessories, preserving their exact face, expression, and pose under warm moody lighting.","#0F172A","#E2E8F0",S+"stk_pirate_hat.png"),
    mkF("stk_volcano_lava","Núi Lửa Dung Nham","Cinematic photorealistic scene: keep the person's exact face, identity, and pose rooted in place while replacing the surrounding ground and background with glowing molten lava rivers, floating embers, and warm orange under-lighting reflecting naturally on their clothes and face.","#EA580C","#EF4444",S+"stk_volcano_lava.png"),
    mkF("stk_rain_storm","Mưa Bão Sấm Sét","Dramatic cinematic portrait: preserve the person's exact face and pose, dressed in a windswept dark vintage trench coat in a moody rainstorm with fine raindrops, wet hair strands, overcast teal-blue lighting, and distant soft lightning.","#3B82F6","#6366F1",S+"stk_rain_storm.png"),
    mkF("stk_fortnite_llama","Llama Fortnite","High-detail 3D stylized game render in modern Fortnite art style: vibrant cel-shaded lighting, crisp textures, and dynamic colors while keeping the person's recognizable facial likeness, hairstyle, and exact pose.","#A855F7","#EC4899",S+"stk_fortnite_llama.png"),
    mkF("stk_watercolor_art","Tranh Màu Nước","Fine-art watercolor painting on textured cold-press paper: soft wet-on-wet pigment bleeds, delicate ink contours, and luminous pastel washes while faithfully preserving the person's recognizable facial features and pose.","#06B6D4","#F43F5E",S+"stk_watercolor_art.png"),
    mkF("stk_golden_hour","Nắng Hoàng Hôn","Natural editorial photography: preserve the person's exact face, skin texture, and pose, bathed in authentic late-afternoon golden hour sunlight with warm amber flares, soft long shadows, and cinematic film grain.","#F59E0B","#F97316",S+"stk_golden_hour.png"),
    mkF("stk_jungle_leaf","Rừng Nhiệt Đới","Photorealistic nature portrait: preserve the person's exact face and pose while seamlessly overgrowing the background with lush tropical monstera leaves, hanging vines, and dappled sunlight filtering through the canopy.","#16A34A","#15803D",S+"stk_jungle_leaf.png"),
    mkF("stk_cute_zombie","Zombie Chibi","Cinematic special-effects makeup portrait: transform the person into a stylized realistic zombie with pale desaturated skin, dark under-eye shadows, and subtle SFX texture while strictly preserving their exact facial identity, pose, and expression.","#10B981","#8B5CF6",S+"stk_cute_zombie.png"),
    mkF("stk_fireworks","Pháo Hoa Rực Rỡ","Photorealistic night photography: keep the person's exact face and pose, filling the dark night sky behind them with vibrant bursting fireworks casting soft, realistic multicolored light reflections onto their face, hair, and clothing.","#EC4899","#8B5CF6",S+"stk_fireworks.png"),
    mkF("stk_new_year_2027","Năm Mới 2027","Photorealistic festive portrait: preserve the person's exact face, identity, and pose, wearing sleek metallic gold-and-red novelty glasses shaped like '2027' with realistic lens reflections, warm party bokeh lights, and natural skin texture.","#F59E0B","#EF4444",S+"stk_new_year_2026.png"),
    mkF("stk_harry_potter","Phù Thủy Hogwarts","Cinematic film still: dress the person in an authentic dark wool Hogwarts wizard robe with a striped house scarf and subtle wand, keeping their exact face, identity, and framing under warm candlelit castle ambiance.","#740001","#D3A625",S+"stk_harry_potter.png"),
    mkF("stk_minecraft","Minecraft 3D","High-quality 3D voxel render with ray-traced lighting: transform the entire scene and character into detailed Minecraft blocks while keeping the person's clothing colors, hairstyle silhouette, and exact pose recognizable.","#22C55E","#0EA5E9",S+"stk_minecraft.png"),
    mkF("stk_fire_flame","Ngọn Lửa Rực Cháy","Cinematic studio photography: preserve the person's exact face, identity, and pose, adding a realistic dynamic arc of glowing fire in the foreground with natural warm orange illumination reflecting across their face and eyes.","#F97316","#EAB308",S+"stk_fire_flame.png"),
    mkF("stk_giant_spider","Nhện Khổng Lồ","Photorealistic edit: preserve the person's exact face, pose, and background, placing a hyper-realistic detailed tarantula perched naturally on their shoulder with accurate contact shadows and matching lighting.","#334155","#EF4444",S+"stk_giant_spider.png"),
    mkF("stk_ocean_underwater","Thủy Cung Đại Dương","Photorealistic underwater photography: keep the person's exact face and pose submerged in crystal-clear turquoise ocean water with floating air bubbles, gentle caustic light ripples across their skin, and soft sunbeams from above.","#06B6D4","#3B82F6",S+"stk_ocean_underwater.png"),
    mkF("stk_ufo_alien","UFO & Alien","Photorealistic candid photo: keep the person's exact face, pose, and foreground unchanged, adding a subtle glowing metallic UFO hovering high in the distant sky with realistic atmospheric perspective and soft lens glow.","#10B981","#8B5CF6",S+"stk_ufo_alien.png"),
    mkF("stk_dio_looksmaxing","Looks-Maxxing","High-end Korean studio portrait: subtly enhance lighting, jawline definition, and crisp editorial contrast while strictly keeping the person's real facial identity, natural skin pores, and exact pose.","#F59E0B","#FDE68A",U+"stk_dio_looksmaxing.png"),
    mkF("stk_dio_influencer","Influencer","Polished lifestyle photography: give the photo clean editorial color grading, soft diffused ring-light glow, and crisp shallow depth of field while preserving the person's exact face, identity, and pose.","#EC4899","#F9A8D4",U+"stk_dio_influencer.png"),
    mkF("stk_dio_toothless","Toothless","Photorealistic fantasy composite: keep the person's exact face, pose, and framing, seamlessly placing a cute, detailed black Night Fury dragon with glossy scales and bright green eyes peeking beside them with matching lighting.","#0F172A","#64748B",U+"stk_dio_toothless.png"),
    mkF("stk_dio_braces","Braces","Photorealistic close-up edit: add realistic metallic orthodontic braces with subtle silver brackets onto the person's visible teeth, strictly preserving their exact face, lips, skin texture, and pose.","#38BDF8","#E0F2FE",U+"stk_dio_braces.png"),
    mkF("stk_dio_tatted","Tatted","Photorealistic edit: add fine-line black-and-grey ink tattoos naturally following the contours and lighting of the person's visible arms and neck, strictly preserving their exact face, identity, and pose.","#111827","#6B7280",U+"stk_dio_tatted.png"),
    mkF("stk_dio_bearded","Beard","Photorealistic grooming edit: add a natural, well-groomed realistic beard with fine individual hair strands matching the person's hair color and ambient lighting, preserving their exact facial identity and pose.","#78350F","#D6A36A",U+"stk_dio_bearded.png"),
    mkF("stk_dio_mohawk","Mohawk","Photorealistic hair edit: restyle the person's hair into a textured modern mohawk with realistic hair strands and natural lighting, strictly keeping their exact face, identity, and expression unchanged.","#EF4444","#FCA5A5",U+"stk_dio_mohawk.png"),
    mkF("stk_dio_bob","Bob Cut","Photorealistic hair edit: restyle the person's hair into a sleek, natural-looking chin-length bob cut with realistic movement and shine, strictly keeping their exact face, identity, and pose unchanged.","#1F2937","#9CA3AF",U+"stk_dio_bob.png"),
    mkF("stk_dio_bleached_hair","Blond & Bleached","Photorealistic hair color edit: naturally bleach and tone the person's hair to a stylish ash-blonde with realistic roots, highlights, and strand texture, keeping their exact face, eyebrows, and pose unchanged.","#FACC15","#FEF3C7",U+"stk_dio_bleached_hair.png"),
    mkF("stk_dio_princess","Princess","Cinematic fairytale portrait: dress the person in an elegant pastel satin royal gown with a delicate sparkling crystal tiara resting naturally on their hair, preserving their exact face, identity, and pose.","#F472B6","#FDE68A",U+"stk_dio_princess.png"),
    mkF("stk_dio_cash","Ca$h Money","Photorealistic editorial shot: keep the person's exact face and pose while surrounding them with crisp US dollar bills fluttering mid-air with natural motion blur, realistic shadows, and matching room lighting.","#22C55E","#BBF7D0",U+"stk_dio_cash.png"),
    mkF("stk_dio_slimed","Slimed","Photorealistic studio effect: splash glossy, translucent neon-green slime across the person's shoulders and hair with realistic specular highlights and drips, preserving their exact facial features and expression.","#84CC16","#D9F99D",U+"stk_dio_slimed.png"),
    mkF("stk_dio_happy_birthday","Happy Birthday","Warm candid party photography: preserve the person's exact face and pose, adding festive floating balloons, subtle falling confetti, and warm golden fairy lights in the background with natural bokeh.","#F97316","#FDE68A",U+"stk_dio_happy_birthday.png"),
    mkF("stk_dio_flower_crown","Flower Crown","Natural daylight portrait: place a delicate woven crown of fresh pastel roses, baby's breath, and small green leaves resting naturally on the person's head with soft shadows, keeping their exact face and pose.","#FB7185","#BBF7D0",U+"stk_dio_flower_crown.png"),
    mkF("stk_dio_cutesy","Cutesy","Soft Korean film photography: apply dreamy pastel color grading, gentle warm highlights, subtle soft-focus glow, and clean skin tones while strictly preserving the person's exact facial identity and pose.","#F9A8D4","#FCE7F3",U+"stk_dio_cutesy.png"),
    mkF("stk_dio_sticker_face","Sticker Face","Clean die-cut vinyl sticker aesthetic: outline the person with a crisp white sticker border and subtle drop shadow over a vibrant minimal pastel backdrop while keeping their exact face and expression sharp.","#FBBF24","#FDE68A",U+"stk_dio_sticker_face.png"),
    mkF("stk_dio_love_bug","Love Bug","Dreamy romantic portrait: preserve the person's exact face and pose, adding soft glowing translucent pink hearts and delicate light sparkles floating naturally in the foreground and background bokeh.","#F43F5E","#FECDD3",U+"stk_dio_love_bug.png"),
    mkF("stk_dio_cowboy","Cowboy & Cowgirl","Cinematic Western portrait: dress the person in a textured suede cowboy hat, denim jacket, and bandana with natural warm sunlight, strictly preserving their exact face, identity, and pose.","#B45309","#FDE68A",U+"stk_dio_cowboy.png"),
    mkF("stk_dio_giraffe","Giraffe","Photorealistic outdoor composite: preserve the person's exact face, pose, and framing, seamlessly placing a friendly realistic giraffe leaning its head curiously beside them with matching daylight and depth of field.","#D97706","#FDE68A",U+"stk_dio_giraffe.png"),
    mkF("stk_dio_wedding","Wedding","Editorial wedding photography: dress the person in an elegant tailored white wedding attire with soft floral bokeh and warm romantic natural light, strictly preserving their exact face, identity, and pose.","#F8FAFC","#E2E8F0",U+"stk_dio_wedding.png"),
    mkF("stk_dio_clown","Clown","Photorealistic theatrical makeup portrait: apply artistic, detailed clown face paint with natural skin texture showing through and a colorful ruffle collar, strictly preserving the person's exact facial structure and pose.","#EF4444","#FDE68A",U+"stk_dio_clown.png"),
    mkF("stk_dio_sweat_hearts","Sweet Hearts","Soft aesthetic portrait: preserve the person's exact face and pose, adding delicate shimmering heart-shaped bokeh and subtle pastel sparkles floating naturally around them in soft dreamy lighting.","#FB7185","#FCE7F3",U+"stk_dio_sweat_hearts.png"),
    mkF("stk_dio_frosty","Frosty","Photorealistic winter portrait: preserve the person's exact face and pose in a crisp snowy winter atmosphere with delicate falling snowflakes, subtle frost on their hair, and cool natural daylight.","#38BDF8","#E0F2FE",U+"stk_dio_frosty.png"),
    mkF("stk_dio_elf","Elf","Photorealistic holiday portrait: dress the person in a cozy emerald-green and red velvet Christmas elf outfit with a pointed hat and warm festive bokeh lights, keeping their exact face, identity, and pose.","#16A34A","#FACC15",U+"stk_dio_elf.png"),
    mkF("stk_dio_santa","Santa","Photorealistic holiday portrait: dress the person in a plush red velvet Santa suit with fluffy white fur trim and a classic Santa hat under warm cozy Christmas lights, keeping their exact face and pose.","#DC2626","#F8FAFC",U+"stk_dio_santa.png"),
    mkF("stk_dio_easter_bunny","Easter Bunny","Soft spring portrait: add a realistic fluffy pastel bunny-ear headband resting naturally on the person's head with soft spring daylight and gentle bokeh, keeping their exact face, identity, and pose.","#F9A8D4","#E9D5FF",U+"stk_dio_easter_bunny.png"),
    mkF("stk_dio_easter_chick","Easter Chick","Photorealistic spring edit: keep the person's exact face and pose, placing a tiny fluffy yellow baby chick perched naturally on their shoulder or hand with realistic soft shadows and matching lighting.","#FACC15","#FDE68A",U+"stk_dio_easter_chick.png"),
    mkF("stk_dio_lucky_face","Lucky Face","Fresh daylight portrait: preserve the person's exact face and pose, adding floating fresh green four-leaf clovers with soft depth of field and subtle emerald-gold light flares.","#22C55E","#BBF7D0",U+"stk_dio_lucky_face.png"),
    mkF("disco_lights","Disco","Photorealistic night-club photography: preserve the person's exact face, pose, and clothes while casting authentic multicolored disco-ball light spots and soft lens flares across their face and background.","#8B5CF6","#C4B5FD",U+"stk_dio_disco.png")
  ];

  // ---- Danh sach 21 Khung Photobooth ----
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

  var allF = aiF.concat(frames);
  var allIds = [];
  for (var ai = 0; ai < allF.length; ai++) allIds.push(allF[ai].uid);

  function grp(id, title, ids) {
    return {
      id: id, title: { en: title, vi: title }, filterIds: ids, filter_ids: ids,
      requires_gold: false, requiresGold: false, is_gold: false, isGold: false,
      unlocked: true, is_unlocked: true, isUnlocked: true, free: true
    };
  }

  var groups = [
    grp("grp_ai","AI Họa Hình & Art Toy",["stk_rose_flower","stk_watercolor_art","stk_fortnite_llama","stk_minecraft","stk_harry_potter","stk_new_year_2027","disco_lights"]),
    grp("grp_studio","AI Studio & Thẩm Mỹ Hàn",["stk_dio_looksmaxing","stk_dio_influencer","stk_dio_braces","stk_dio_tatted","stk_dio_bearded","stk_dio_bob","stk_dio_bleached_hair","stk_dio_mohawk"]),
    grp("grp_costume","AI Trang Phục",["stk_superhero_cape","stk_pirate_hat","stk_dio_princess","stk_dio_cowboy","stk_dio_wedding","stk_dio_clown","stk_dio_santa","stk_dio_elf"]),
    grp("grp_scene","AI Bối Cảnh",["stk_volcano_lava","stk_rain_storm","stk_jungle_leaf","stk_ocean_underwater","stk_golden_hour","stk_frosty","stk_fireworks"]),
    grp("grp_fun","AI Vui Nhộn",["stk_shrek_ogre","stk_cute_zombie","stk_giant_spider","stk_ufo_alien","stk_spooky_ghost","stk_dio_slimed","stk_dio_giraffe","stk_dio_cash"]),
    grp("grp_phb","Khung & Photobooth", allIds.slice(aiF.length))
  ];

  var cfc = {
    showFilterButton: true, show_filter_button: true,
    allowsCustomFilters: true, allows_custom_filters: true,
    referenceImageAttachmentEnabled: true, reference_image_attachment_enabled: true,
    sheetEnabled: true, sheet_enabled: true, openSheetImmediately: false,
    pickerFilters: allIds, picker_filters: allIds,
    filterGroups: groups, filter_groups: groups,
    sheetFilters: groups, sheet_filters: groups,
    remoteFilters: allF, remote_filters: allF, filters: allF
  };
  o.entries.camera_filter_config = JSON.stringify(cfc);
  o.entries.celebrity_filter_config = JSON.stringify({
    celebrityUid: "locket_admin_custom", cameraFilterConfig: cfc
  });

  // ---- Chu thich tuy chinh (go chu + doi mau + chon icon) + 2027 ----
  function cap(id, text, c1, c2, emoji) {
    return {
      overlay_id: "caption:" + id, source: "remote",
      caption: {
        background: { colors: [c1, c2] },
        icon: { data: emoji || "", type: "emoji" },
        max_lines: 1, text: text, text_color: "#FFFFFF", type: "static_content"
      }
    };
  }

  function customCap(id, placeholder, c1, c2, emoji) {
    return {
      overlay_id: "caption:" + id, source: "remote",
      caption: {
        background: { colors: [c1, c2] },
        icon: { data: emoji || "✏️", type: "emoji" },
        max_lines: 2,
        placeholder: placeholder,
        text: "",
        text_color: "#FFFFFF",
        type: "custom_text",
        editable: true,
        allows_custom_color: true,
        allows_custom_emoji: true
      }
    };
  }

  function sec(id, title, items) {
    return { id: id, section: title, title: { en: title, vi: title }, items: items };
  }

  // Dua custom & color_palette len dau de luon hien nut tu go chu + bang mau + icon
  var capTypes = [
    "custom","color_palette","standard","poll","review","music","location","weather",
    "time","streak","star_sign","party_time","locket_count","good_morning","goodnight",
    "ootd","miss_you","thawngs_1","thawngs_2","thawngs_3","thawngs_4","thawngs_5","thawngs_6",
    "thawngs_2027","hello_2027","tet_2027"
  ];
  o.entries.overlay_dynamic_captions = JSON.stringify(capTypes);

  o.entries.custom_caption_config = JSON.stringify({
    enabled: true,
    allow_custom_text: true,
    allow_emoji_picker: true,
    allow_color_picker: true,
    max_length: 60,
    preset_gradients: [
      ["#111827", "#374151"],
      ["#DC2626", "#F59E0B"],
      ["#1E1B4B", "#7C3AED"],
      ["#065F46", "#10B981"],
      ["#BE123C", "#FB7185"],
      ["#1D4ED8", "#38BDF8"],
      ["#EA580C", "#FACC15"],
      ["#FF8FAB", "#FFE5EC"]
    ]
  });

  var overlayItems = [
    sec("custom_studio","Tự Chỉnh Chữ, Màu & Icon", [
      customCap("custom_free_dark","Gõ chữ + chọn icon...", "#111827", "#374151", "✨"),
      customCap("custom_free_sunset","Nhập caption tự do...", "#DC2626", "#F59E0B", "🔥"),
      customCap("custom_free_neon","Viết gì đó thật chill...", "#1E1B4B", "#7C3AED", "💜"),
      customCap("custom_free_pink","Gõ chữ + đổi màu nền...", "#BE123C", "#FB7185", "💖"),
      customCap("custom_free_ocean","Caption của riêng bạn...", "#0F172A", "#0EA5E9", "🌊")
    ]),
    sec("thawngs","Thawngs", [
      cap("thawngs_1","Thawngs", "#111827", "#374151", "🖤"),
      cap("thawngs_2","by Thawngs", "#0F172A", "#1E40AF", "💙"),
      cap("thawngs_3","I'm Lee Quang Thang", "#4C1D95", "#7C3AED", "✨"),
      cap("thawngs_4","xem Thawngs nè", "#BE123C", "#FB7185", "👀"),
      cap("thawngs_5","Thawngs chụp đó", "#065F46", "#10B981", "📸"),
      cap("thawngs_6","chill cùng Thawngs", "#1E293B", "#0EA5E9", "🌊"),
      cap("thawngs_2027","Thawngs 2027", "#0F172A", "#F59E0B", "🔥")
    ]),
    sec("new_year_2027","Chào 2027", [
      cap("hello_2027","Hello 2027!", "#DC2626", "#F59E0B", "🎆"),
      cap("countdown_2027","Countdown 2027", "#1E1B4B", "#7C3AED", "🥂"),
      cap("manifest_2027","Manifest 2027 giàu to", "#065F46", "#F59E0B", "💰"),
      cap("tet_2027","Tết 2027 tới rồi", "#B91C1C", "#FBBF24", "🧧"),
      cap("dinh_mui_2027","Đinh Mùi bứt phá", "#991B1B", "#F97316", "🐐"),
      cap("new_me_2027","2027 phiên bản mới", "#312E81", "#38BDF8", "✨"),
      cap("li_xi_2027","Xin nhẹ phong bao lì xì", "#DC2626", "#EF4444", "🧧"),
      cap("van_su_2027","2027 vạn sự như ý", "#BE185D", "#F472B6", "🌸"),
      cap("thoat_e_2027","2027 thoát ế thành công", "#E11D48", "#FB7185", "💘"),
      cap("khong_deadline_2027","2027 né hết deadline", "#0F766E", "#2DD4BF", "🕊️")
    ]),
    sec("gen_z","Gen Z Bắt Trend", [
      cap("dinh_noc","Đỉnh nóc kịch trần", "#EA580C", "#FACC15", "🔥"),
      cap("vo_tri","Khoảnh khắc vô tri", "#475569", "#94A3B8", "🫠"),
      cap("kiep_nan_82","Kiếp nạn thứ 82", "#7F1D1D", "#EF4444", "🌪️"),
      cap("chua_lanh","Đi chữa lành", "#047857", "#34D399", "🌿"),
      cap("mai_keo","Mãi keo mãi mận", "#9D174D", "#F472B6", "💅"),
      cap("flex_nhe","Flex nhẹ thôi nha", "#1D4ED8", "#38BDF8", "💎"),
      cap("toi_cong_chuyen","Tới công chuyện luôn", "#B91C1C", "#F97316", "🚨"),
      cap("het_nuoc_cham","Ngon hết nước chấm", "#0F766E", "#2DD4BF", "👌"),
      cap("chay_pho","Lên đồ cháy phố", "#18181B", "#F59E0B", "⚡"),
      cap("over_hop","Over hợp luôn á", "#6D28D9", "#EC4899", "✨"),
      cap("kho_chiu","Khó chịu vô cùng", "#334155", "#EF4444", "😤"),
      cap("cuu_be","Cứu bé với trời ơi", "#DC2626", "#FB7185", "🆘"),
      cap("toang_that_roi","Toang thật rồi", "#F44336", "#B71C1C", "🐉"),
      cap("hong_drama","Hóng drama", "#8A2387", "#F27121", "🍿"),
      cap("cuoi_vcl","Cười vcl m oi", "#F7971E", "#FFEE58", "😂"),
      cap("vl_m_oi","vl m ơi?", "#1F1C2C", "#C9D6FF", "😳"),
      cap("check_var","Check VAR liền", "#11998E", "#38EF7D", "📺"),
      cap("oach_xa_lach","oách xà lách", "#11998E", "#38EF7D", "🥬"),
      cap("het_cuu","Này là hết cứu", "#607D8B", "#455A64", "❌"),
      cap("dien_anh","Quá là điện ảnh", "#26A69A", "#00897B", "🎬"),
      cap("deadline","Deadline dí tụt quần", "#ED213A", "#93291E", "🔥"),
      cap("tien_dau_ma_tieu","Tiền đâu mà tiêu", "#11998E", "#38EF7D", "💸")
    ]),
    sec("decorative","Decorative", [
      cap("ngu_ngon","Ngủ ngon", "#312E81", "#6366F1", "🌙"),
      cap("quay_thoi","Quẩy thôi!", "#A7F3D0", "#FDE68A", "🪩"),
      cap("ootd","OOTD", "#FFFFFF", "#DBDBDB", "🕶"),
      cap("nho_qua_troi","Nhớ quá trờiii", "#DC2626", "#F87171", "🥰"),
      cap("good_morning","Good morning", "#EF7402", "#EABF0F", "☀️"),
      cap("goodnight","Goodnight", "#370C6F", "#575CD4", "🌙"),
      cap("miss_you","Miss you", "#EC0C00", "#FF493F", "🥰"),
      cap("party_time","Party Time!", "#5EFFF5", "#FCFF57", "🪩"),
      cap("coffee_time","Coffee Time!", "#4E342E", "#8D6E63", "☕"),
      cap("locket_time","Locket Time!", "#ECEFF1", "#B3E5FC", "📷"),
      cap("cinema_time","Cinema Time!", "#1A237E", "#455A64", "🎬"),
      cap("mixue_time","Mixue Time!", "#FFF9C4", "#F8BBD0", "🍦")
    ]),
    sec("tinh_yeu","Tình yêu", [
      cap("com_tro","Phát cơm tró nhẹ", "#E11D48", "#FDA4AF", "🍚"),
      cap("me_chu_e","Mê chữ ê kéo dài", "#DB2777", "#F9A8D4", "😍"),
      cap("dinh_cua_chop","Người yêu đỉnh của chóp", "#BE123C", "#FB7185", "💖"),
      cap("em_nho_anhh","em nhớ anhh", "#FF6B81", "#FFB3C6", "🥺"),
      cap("i_love_you","i love you", "#FF8FAB", "#FFE5EC", "💗"),
      cap("cho_hun_mieng","cho hun miếng coi", "#F3AFC7", "#F4C9BB", "😘"),
      cap("muon_duoc_om","Muốn được ôm", "#FF9A9E", "#FECFEF", "🫂"),
      cap("be_be_can_do","em bé cần được dỗ", "#FF8FAB", "#FFE5EC", "🎀"),
      cap("iu_thi_noi","iu thì nói, đừng có ngại", "#FFD166", "#FFF3D0", "🤭"),
      cap("anh_thuong_em","anh có thương em thiệt hong", "#A0C4FF", "#DFF3FF", "🥹"),
      cap("crush_nhin","crush nhìn em một cái là xong", "#CDB4DB", "#F3E5F5", "🫠"),
      cap("dating_time","Dating Time!", "#E91E63", "#F44336", "💕"),
      cap("wedding_time","Đám cưới nè!", "#FFE4E1", "#E73C7E", "💍")
    ]),
    sec("tam_trang","Tâm trạng", [
      cap("het_pin","Hết pin cần sạc gấp", "#334155", "#64748B", "🪫"),
      cap("an_cu","Tạm ẩn cư vài hôm", "#1E293B", "#475569", "😶‍🌫️"),
      cap("luoi_xinh","Lười nhưng vẫn xinh", "#7C3AED", "#C4B5FD", "🦥"),
      cap("on_that","Bất ổn thật sự", "#636363", "#A2AB58", "🫠"),
      cap("khong_cam_xuc","Không cảm xúc", "#434343", "#000000", "🗿"),
      cap("tram_cam_nhe","Trầm cảm nhẹ", "#1F1C2C", "#928DAB", "🫠"),
      cap("overthinking","Overthinking vai chưởng", "#2C3E50", "#4CA1AF", "🤯"),
      cap("ngay_moi","Ngày mới vui vẻ", "#4CAF50", "#2E7D32", "☀️"),
      cap("an_com_chua","Ăn cơm chưa?", "#FF9800", "#F57C00", "🍽"),
      cap("di_choi_khong","Đi chơi không?", "#E91E63", "#C2185B", "✈️")
    ])
  ];
  o.entries.overlay_items = JSON.stringify(overlayItems);
  o.entries.overlays_v2_config = JSON.stringify({
    suggestions_enabled: true,
    custom_text_enabled: true,
    custom_color_enabled: true,
    custom_emoji_enabled: true
  });

  o.entries.journal_settings = JSON.stringify({
    debug_menu_enabled: false, focus_animation: true, compact_header: true,
    friends_button: true, reverse_scroll_direction: false,
    streak_visualization: true, streak_visualization_style: "gradient",
    streak_header_minimum_count: 0, streak_visualization_minimum_count: 1,
    overlay_indicators: { location: true, music: true, static_content: true, weather: true }
  });

  // ---- Thong bao gioi thieu kem anh khi mo Locket ----
  try {
    // Dung anh truc tiep tu worker de tai < 0.3s, iOS khong bi timeout thumbnail
    var IMG_URL = S + "stk_new_year_2026.png";
    var COOLDOWN = 10 * 1000; // 10 giay de ban test ngay, on dinh thi doi thanh 5 * 60 * 1000
    var now = Date.now();
    var lastShown = Number($persistentStore.read("locket_intro_last_shown") || "0");

    if (now - lastShown > COOLDOWN) {
      $persistentStore.write(String(now), "locket_intro_last_shown");
      $notification.post(
        "LEE QUANG THANG ✨",
        "Locket Custom 2027 • AI Filter & Photobooth",
        "Đã kích hoạt 49 AI Filter, 21 Khung & Caption Tự Chỉnh!",
        {
          "media-url": IMG_URL,
          "url": "https://github.com/leetee0"
        }
      );
    }
  } catch (e) {}

  $done({ status: status, headers: headers, body: JSON.stringify(o) });
})();
